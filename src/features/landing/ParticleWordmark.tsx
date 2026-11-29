import { useEffect, useRef } from 'react';
import styles from './ParticleWordmark.module.css';

interface Particle {
  tx: number;
  ty: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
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

      const fontSize = Math.max(54, Math.min(width * 0.21, height * 0.48, 148));
      octx.clearRect(0, 0, off.width, off.height);
      octx.font = `700 ${fontSize}px "Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", "PingFang SC", "Microsoft YaHei", serif`;
      octx.textAlign = 'left';
      octx.textBaseline = 'middle';

      const text = 'AI 幻局';
      const measured = octx.measureText(text).width;
      const startX = measured > width - 16 ? 4 : 6;
      const centerY = height * 0.5;

      const grad = octx.createLinearGradient(startX, 0, startX + measured, 0);
      grad.addColorStop(0, '#F0ECE3');
      grad.addColorStop(0.72, '#E5DFD2');
      grad.addColorStop(1, '#D3CBBB');
      octx.fillStyle = grad;
      octx.fillText(text, startX, centerY);

      const img = octx.getImageData(0, 0, off.width, off.height).data;
      const step = width < 520 ? 3 : 4;
      const next: Particle[] = [];

      for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
          const idx = (y * off.width + x) * 4;
          const alpha = img[idx + 3];
          if (alpha > 96) {
            const r = img[idx];
            const g = img[idx + 1];
            const b = img[idx + 2];
            next.push({
              tx: x,
              ty: y,
              x: reduceMotion ? x : x + (Math.random() - 0.5) * 120,
              y: reduceMotion ? y : y + (Math.random() - 0.5) * 80,
              vx: 0,
              vy: 0,
              color: `rgba(${r},${g},${b},${(alpha / 255).toFixed(2)})`,
              size: width < 520 ? 1.7 : 2.0,
            });
          }
        }
      }
      particles = next;
    };

    const drawFrame = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      if (!reduceMotion && Math.random() < 0.008 && now > glitchUntil) {
        glitchUntil = now + 110;
      }
      const isGlitching = !reduceMotion && now < glitchUntil;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (!reduceMotion) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (pointer.active && distSq < 8400 && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const force = ((92 - dist) / 92) * 3.6;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }

          p.vx += (p.tx - p.x) * 0.08;
          p.vy += (p.ty - p.y) * 0.08;
          p.vx *= 0.82;
          p.vy *= 0.82;
          p.x += p.vx;
          p.y += p.vy;
        }

        const glitchOffset =
          isGlitching && i % 17 === 0 ? (Math.random() - 0.5) * 14 : 0;
        ctx.fillStyle = isGlitching && i % 29 === 0 ? '#DC3B2A' : p.color;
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

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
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
