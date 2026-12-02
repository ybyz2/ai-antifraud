import { useEffect, useRef } from 'react';
import { registerTap, type TapState } from '../../core/fun/sequence';
import { fun } from '../../core/fun/store';
import { fx, unlockAudio } from '../../core/audio/sfx';
import { haptic } from '../../core/fun/feedback';
import styles from './ParticleWordmark.module.css';

// 5 档渐变色板 + 1 档故障高亮色：将每帧 fillStyle 切换次数从 ~1500 次降至 ≤6 次
const PALETTE = ['#FAF5EA', '#F4EDE0', '#EFE5D1', '#E4D0AE', '#D8B986'] as const;
const ACCENT_COLOR = '#E03C28';

interface Particle {
  tx: number;
  ty: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  colorIdx: number;
  accent: boolean;
  size: number;
  phase: number;
}

export function ParticleWordmark() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let lastBuildKey = '';
    let fontVersion = 0;
    let particles: Particle[] = [];
    let rafId = 0;
    let inViewport = true;
    let cachedRect: DOMRect | null = null;
    const pointer = { x: -9999, y: -9999, active: false };
    let glitchUntil = 0;

    // 复用分桶数组，避免每帧分配临时对象
    const buckets: Array<Array<{ x: number; y: number; s: number }>> = PALETTE.map(() => []);
    const accentBucket: Array<{ x: number; y: number; s: number }> = [];

    const buildParticles = (force = false) => {
      const nextW = canvas.clientWidth;
      const nextH = canvas.clientHeight;
      if (nextW < 10 || nextH < 10) return;

      const buildKey = `${nextW}x${nextH}@${fontVersion}`;
      if (!force && buildKey === lastBuildKey) return;
      lastBuildKey = buildKey;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = nextW;
      height = nextH;
      cachedRect = null;

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement('canvas');
      off.width = Math.max(1, Math.floor(width));
      off.height = Math.max(1, Math.floor(height));
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx) return;

      const text = 'AI 幻局';
      const fontFamily = '"Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", Georgia, serif';
      let fontSize = Math.max(64, Math.min(width * 0.278, height * 0.72, 178));
      octx.clearRect(0, 0, off.width, off.height);
      octx.font = `700 ${fontSize}px ${fontFamily}`;
      let measured = octx.measureText(text).width;
      if (measured > width - 10) {
        fontSize = Math.max(48, fontSize * ((width - 10) / measured));
        octx.font = `700 ${fontSize}px ${fontFamily}`;
        measured = octx.measureText(text).width;
      }
      octx.textAlign = 'left';
      octx.textBaseline = 'middle';

      const startX = measured > width - 12 ? 2 : 4;
      const centerY = height * 0.52;
      octx.fillStyle = '#FFFFFF';
      octx.fillText(text, startX, centerY);

      const img = octx.getImageData(0, 0, off.width, off.height).data;
      const step = width < 480 ? 3 : 3.5;
      const next: Particle[] = [];
      const span = Math.max(1, measured);
      const scatter = particles.length === 0;

      for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
          const ix = Math.floor(x);
          const iy = Math.floor(y);
          const alpha = img[(iy * off.width + ix) * 4 + 3];
          if (alpha > 88) {
            const ratio = Math.max(0, Math.min(0.999, (x - startX) / span));
            const colorIdx = Math.floor(ratio * PALETTE.length);
            next.push({
              tx: x,
              ty: y,
              x: scatter ? x + (Math.random() - 0.5) * 90 : x,
              y: scatter ? y + (Math.random() - 0.5) * 56 : y,
              vx: 0,
              vy: 0,
              colorIdx,
              accent: Math.random() < 0.08,
              size: width < 480 ? 1.85 : 2.3,
              phase: Math.random() * Math.PI * 2,
            });
          }
        }
      }
      particles = next;
    };

    const drawFrame = (now: number) => {
      if (!inViewport || document.hidden) {
        rafId = 0;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      if (Math.random() < 0.0085 && now > glitchUntil) {
        glitchUntil = now + 135;
      }
      const isGlitching = now < glitchUntil;
      const t = now * 0.0018;

      for (let b = 0; b < buckets.length; b += 1) buckets[b].length = 0;
      accentBucket.length = 0;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        let nearPointer = false;

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 11000 && distSq > 1) {
            nearPointer = true;
            const dist = Math.sqrt(distSq);
            const force = ((105 - dist) / 105) * 4.4;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        const driftX = Math.sin(t + p.phase) * 0.08;
        const driftY = Math.cos(t * 0.9 + p.phase) * 0.08;
        p.vx += (p.tx + driftX - p.x) * 0.135;
        p.vy += (p.ty + driftY - p.y) * 0.135;
        p.vx *= 0.78;
        p.vy *= 0.78;
        p.x += p.vx;
        p.y += p.vy;

        const glitchOffset = isGlitching && i % 13 === 0 ? (Math.random() - 0.5) * 18 : 0;
        const drawX = p.x + glitchOffset;

        if ((isGlitching && i % 23 === 0) || (nearPointer && p.accent)) {
          accentBucket.push({ x: drawX, y: p.y, s: p.size });
        } else {
          buckets[p.colorIdx].push({ x: drawX, y: p.y, s: p.size });
        }
      }

      for (let b = 0; b < buckets.length; b += 1) {
        const list = buckets[b];
        if (list.length === 0) continue;
        ctx.fillStyle = PALETTE[b];
        for (let i = 0; i < list.length; i += 1) {
          const pt = list[i];
          ctx.fillRect(pt.x, pt.y, pt.s, pt.s);
        }
      }
      if (accentBucket.length > 0) {
        ctx.fillStyle = ACCENT_COLOR;
        for (let i = 0; i < accentBucket.length; i += 1) {
          const pt = accentBucket[i];
          ctx.fillRect(pt.x, pt.y, pt.s, pt.s);
        }
      }

      rafId = window.requestAnimationFrame(drawFrame);
    };

    const ensureLoop = () => {
      if (!rafId && inViewport && !document.hidden) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const rebuildAndRun = () => {
      buildParticles();
      ensureLoop();
    };

    rebuildAndRun();

    const onFontUpdate = () => {
      fontVersion += 1;
      rebuildAndRun();
    };
    if (document.fonts?.ready) {
      void document.fonts.ready.then(onFontUpdate);
    }
    document.fonts?.addEventListener?.('loadingdone', onFontUpdate);

    const ro = new ResizeObserver(() => {
      cachedRect = null;
      rebuildAndRun();
    });
    ro.observe(canvas);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inViewport = entries.some((e) => e.isIntersecting);
              if (inViewport) ensureLoop();
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(canvas);

    const onVis = () => {
      if (!document.hidden) ensureLoop();
    };
    const invalidateRect = () => {
      cachedRect = null;
    };

    const getRect = () => {
      if (!cachedRect) cachedRect = canvas.getBoundingClientRect();
      return cachedRect;
    };

    const onPointerEnter = () => {
      cachedRect = canvas.getBoundingClientRect();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = getRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    // 点击冲击波：粒子被炸开后重新聚合；连点 5 次触发粒子风暴彩蛋
    let taps: TapState = { count: 0, last: -Infinity };
    const onPointerDown = (e: PointerEvent) => {
      unlockAudio();
      cachedRect = canvas.getBoundingClientRect();
      const cx = e.clientX - cachedRect.left;
      const cy = e.clientY - cachedRect.top;
      taps = registerTap(taps, performance.now(), 700);
      const storm = taps.count >= 5;
      for (const p of particles) {
        const dx = p.x - cx;
        const dy = p.y - cy;
        const dist = Math.max(8, Math.sqrt(dx * dx + dy * dy));
        const power = storm ? 60 + Math.random() * 40 : Math.max(0, 1 - dist / 260) * 26;
        p.vx += (dx / dist) * power + (storm ? (Math.random() - 0.5) * 30 : 0);
        p.vy += (dy / dist) * power + (storm ? (Math.random() - 0.5) * 30 : 0);
      }
      glitchUntil = performance.now() + (storm ? 600 : 160);
      ensureLoop();
      if (storm) {
        taps = { count: 0, last: -Infinity };
        fx.glitch();
        haptic([20, 30, 40]);
        fun.unlock('wordmark');
      } else {
        fx.tick();
      }
    };

    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('scroll', invalidateRect, { passive: true });
    canvas.addEventListener('pointerenter', onPointerEnter, { passive: true });
    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });
    canvas.addEventListener('pointerdown', onPointerDown);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io?.disconnect();
      document.fonts?.removeEventListener?.('loadingdone', onFontUpdate);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('scroll', invalidateRect);
      canvas.removeEventListener('pointerenter', onPointerEnter);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      aria-label="AI 幻局"
      role="img"
    />
  );
}
