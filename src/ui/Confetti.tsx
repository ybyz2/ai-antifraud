import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { prefersReducedMotion } from './hooks';

export interface ConfettiHandle {
  burst: (x?: number, y?: number, count?: number) => void;
}

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  w: number;
  h: number;
  color: string;
  life: number;
}

const COLORS = ['#d8b986', '#ff5233', '#efeae1', '#7fe0b0', '#f3b75e', '#ffb4a6'];

/** 可变的绘制状态：放在普通对象里，避免每帧触发渲染 */
type Refs = {
  canvas: HTMLCanvasElement | null;
  pieces: Piece[];
  raf: number;
};

function runLoop(refs: Refs) {
  const canvas = refs.canvas;
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) {
    refs.raf = 0;
    return;
  }
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  ctx.clearRect(0, 0, w, h);
  refs.pieces = refs.pieces.filter((p) => p.life > 0 && p.y < h + 40);
  for (const p of refs.pieces) {
    p.vy += 0.16;
    p.vx *= 0.99;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    p.life -= 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.min(1, p.life / 40);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 1.7)));
    ctx.restore();
  }
  refs.raf = refs.pieces.length > 0 ? requestAnimationFrame(() => runLoop(refs)) : 0;
}

function doBurst(refs: Refs, x?: number, y?: number, count = 90) {
  if (prefersReducedMotion()) return;
  const canvas = refs.canvas;
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.floor(canvas.clientWidth * dpr)) {
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
    canvas.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const ox = x ?? canvas.clientWidth / 2;
  const oy = y ?? canvas.clientHeight * 0.3;
  for (let i = 0; i < count; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const sp = 4 + Math.random() * 9;
    refs.pieces.push({
      x: ox,
      y: oy,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 6,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      life: 140 + Math.random() * 80,
    });
  }
  if (refs.pieces.length > 600) refs.pieces = refs.pieces.slice(-600);
  if (!refs.raf) refs.raf = requestAnimationFrame(() => runLoop(refs));
}

/** 轻量 Canvas 彩纸：只在有粒子时运行动画循环，空闲时零开销 */
export const Confetti = forwardRef<ConfettiHandle, { auto?: boolean }>(function Confetti({ auto = false }, ref) {
  const [refs] = useState<Refs>(() => ({ canvas: null, pieces: [], raf: 0 }));

  useImperativeHandle(ref, () => ({ burst: (x, y, count) => doBurst(refs, x, y, count) }), [refs]);

  useEffect(() => {
    let t = 0;
    if (auto) t = window.setTimeout(() => doBurst(refs, undefined, undefined, 140), 700);
    return () => {
      window.clearTimeout(t);
      cancelAnimationFrame(refs.raf);
      refs.raf = 0;
    };
  }, [auto, refs]);

  return (
    <canvas
      ref={(el) => {
        refs.canvas = el;
      }}
      aria-hidden="true"
      style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 50 }}
    />
  );
});
