import { useEffect, useRef } from 'react';
import { registerTap, type TapState } from '../../core/fun/sequence';
import { fun } from '../../core/fun/store';
import { fx, unlockAudio } from '../../core/audio/sfx';
import { haptic } from '../../core/fun/feedback';
import styles from './ParticleWordmark.module.css';

interface Particle {
  tx: number;
  ty: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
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

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let rafId = 0;
    const pointer = { x: -9999, y: -9999, active: false };
    let glitchUntil = 0;

    const buildParticles = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (width < 10 || height < 10) return;

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement('canvas');
      off.width = Math.max(1, Math.floor(width));
      off.height = Math.max(1, Math.floor(height));
      const octx = off.getContext('2d');
      if (!octx) return;

      const fontSize = Math.max(58, Math.min(width * 0.225, height * 0.56, 152));
      octx.clearRect(0, 0, off.width, off.height);
      octx.font = `700 ${fontSize}px "Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", Georgia, serif`;
      octx.textAlign = 'left';
      octx.textBaseline = 'middle';

      const text = 'AI 幻局';
      const measured = octx.measureText(text).width;
      const startX = measured > width - 12 ? 2 : 4;
      const centerY = height * 0.52;

      const grad = octx.createLinearGradient(startX, 0, startX + measured, 0);
      grad.addColorStop(0, '#FAF5EA');
      grad.addColorStop(0.55, '#EFE5D1');
      grad.addColorStop(1, '#D8B986');
      octx.fillStyle = grad;
      octx.fillText(text, startX, centerY);

      const img = octx.getImageData(0, 0, off.width, off.height).data;
      const step = width < 480 ? 3 : 3.5;
      const next: Particle[] = [];

      for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
          const ix = Math.floor(x);
          const iy = Math.floor(y);
          const idx = (iy * off.width + ix) * 4;
          const alpha = img[idx + 3];
          if (alpha > 88) {
            const r = img[idx];
            const g = img[idx + 1];
            const b = img[idx + 2];
            next.push({
              tx: x,
              ty: y,
              x: reduceMotion ? x : x + (Math.random() - 0.5) * 90,
              y: reduceMotion ? y : y + (Math.random() - 0.5) * 56,
              vx: 0,
              vy: 0,
              color: `rgba(${r},${g},${b},${Math.min(1, (alpha / 255) * 1.05).toFixed(2)})`,
              accent: Math.random() < 0.08,
              size: width < 480 ? 1.8 : 2.15,
              phase: Math.random() * Math.PI * 2,
            });
          }
        }
      }
      particles = next;
    };

    const drawFrame = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      if (!reduceMotion && Math.random() < 0.0085 && now > glitchUntil) {
        glitchUntil = now + 135;
      }
      const isGlitching = !reduceMotion && now < glitchUntil;
      const t = now * 0.0018;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        let nearPointer = false;

        if (!reduceMotion) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (pointer.active && distSq < 11000 && distSq > 1) {
            nearPointer = true;
            const dist = Math.sqrt(distSq);
            const force = ((105 - dist) / 105) * 4.4;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }

          const driftX = Math.sin(t + p.phase) * 0.08;
          const driftY = Math.cos(t * 0.9 + p.phase) * 0.08;
          p.vx += (p.tx + driftX - p.x) * 0.135;
          p.vy += (p.ty + driftY - p.y) * 0.135;
          p.vx *= 0.78;
          p.vy *= 0.78;
          p.x += p.vx;
          p.y += p.vy;
        }

        const glitchOffset =
          isGlitching && i % 13 === 0 ? (Math.random() - 0.5) * 18 : 0;

        if ((isGlitching && i % 23 === 0) || (nearPointer && p.accent)) {
          ctx.fillStyle = '#E03C28';
        } else {
          ctx.fillStyle = p.color;
        }

        ctx.fillRect(p.x + glitchOffset, p.y, p.size, p.size);
      }

      if (!reduceMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const init = () => {
      buildParticles();
      if (reduceMotion) {
        drawFrame(0);
      } else {
        window.cancelAnimationFrame(rafId);
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    init();
    if (document.fonts?.ready) {
      void document.fonts.ready.then(init);
    }

    const ro = new ResizeObserver(init);
    ro.observe(canvas);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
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
      if (reduceMotion) return;
      unlockAudio();
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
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
      if (storm) {
        taps = { count: 0, last: -Infinity };
        fx.glitch();
        haptic([20, 30, 40]);
        fun.unlock('wordmark');
      } else {
        fx.tick();
      }
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointerdown', onPointerDown);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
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
