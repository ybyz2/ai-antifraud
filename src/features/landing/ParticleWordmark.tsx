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
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement('canvas');
      off.width = Math.max(1, Math.floor(width));
      off.height = Math.max(1, Math.floor(height));
      const octx = off.getContext('2d');
      if (!octx) return;

      const fontSize = Math.max(46, Math.min(width * 0.16, 138));
      octx.clearRect(0, 0, off.width, off.height);
      octx.font = `800 ${fontSize}px "PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei", sans-serif`;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      const grad = octx.createLinearGradient(
        width * 0.28,
        height * 0.35,
        width * 0.72,
        height * 0.65
      );
      grad.addColorStop(0, '#3DF5C8');
      grad.addColorStop(1, '#7B6CFF');
      octx.fillStyle = grad;
      octx.fillText('AI 幻局', width / 2, height * 0.44);

      const img = octx.getImageData(0, 0, off.width, off.height).data;
      const step = width < 600 ? 4 : 5;
      const next: Particle[] = [];

      for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
          const idx = (y * off.width + x) * 4;
          const alpha = img[idx + 3];
          if (alpha > 110) {
            const r = img[idx];
            const g = img[idx + 1];
            const b = img[idx + 2];
            next.push({
              tx: x,
              ty: y,
              x: reduceMotion ? x : x + (Math.random() - 0.5) * 140,
              y: reduceMotion ? y : y + (Math.random() - 0.5) * 90,
              vx: 0,
              vy: 0,
              color: `rgba(${r},${g},${b},${(alpha / 255).toFixed(2)})`,
              size: width < 600 ? 1.8 : 2.2,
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
          if (pointer.active && distSq < 8800 && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const force = ((94 - dist) / 94) * 3.8;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }

          p.vx += (p.tx - p.x) * 0.075;
          p.vy += (p.ty - p.y) * 0.075;
          p.vx *= 0.82;
          p.vy *= 0.82;
          p.x += p.vx;
          p.y += p.vy;
        }

        const glitchOffset =
          isGlitching && i % 19 === 0 ? (Math.random() - 0.5) * 14 : 0;
        ctx.fillStyle = isGlitching && i % 37 === 0 ? '#FF4D5E' : p.color;
        ctx.fillRect(p.x + glitchOffset, p.y, p.size, p.size);
      }

      if (!reduceMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    buildParticles();
    if (reduceMotion) {
      drawFrame(0);
    } else {
      rafId = window.requestAnimationFrame(drawFrame);
    }

    const onResize = () => {
      buildParticles();
      if (reduceMotion) drawFrame(0);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', onResize);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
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
