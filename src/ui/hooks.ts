import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';

/** Eased number counter */
export function useCountUp(target: number, { duration = 1400, delay = 0 } = {}): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const t = Math.min(1, Math.max(0, (now - start - delay) / duration));
      const eased = 1 - Math.pow(1 - t, 4);
      setValue(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, delay]);
  return value;
}

/** Element drifts toward the pointer while hovered — a tiny bit of mass. */
export function useMagnetic<T extends HTMLElement>(strength = 0.28): RefObject<T | null> {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia?.('(pointer: fine)')?.matches) return;
    let raf = 0;
    const pos = { x: 0, y: 0, tx: 0, ty: 0 };
    const loop = () => {
      pos.x += (pos.tx - pos.x) * 0.18;
      pos.y += (pos.ty - pos.y) * 0.18;
      el.style.transform = `translate3d(${pos.x.toFixed(2)}px, ${pos.y.toFixed(2)}px, 0)`;
      if (Math.abs(pos.tx - pos.x) > 0.05 || Math.abs(pos.ty - pos.y) > 0.05) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = 0;
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pos.tx = (e.clientX - (r.left + r.width / 2)) * strength;
      pos.ty = (e.clientY - (r.top + r.height / 2)) * strength;
      kick();
    };
    const onLeave = () => {
      pos.tx = 0;
      pos.ty = 0;
      kick();
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [strength]);
  return ref;
}

/** Live HH:MM:SS clock string */
export function useClock(): string {
  const fmt = () => {
    const d = new Date();
    return [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':');
  };
  const [now, setNow] = useState(fmt);
  useEffect(() => {
    const id = window.setInterval(() => setNow(fmt()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

export interface TypewriterState {
  shown: string;
  rest: string;
  count: number;
  done: boolean;
  finish: () => void;
}

/**
 * 打字机状态：同时返回已显现字符数、已显现与隐藏占位段，以及一键补全函数。
 * 分行由调用方按预置行数组固定，不依赖浏览器实时换行。
 */
export function useTypewriterState(text: string, { speed = 42, delay = 0 } = {}): TypewriterState {
  const chars = useMemo(() => Array.from(text), [text]);
  const [state, setState] = useState<{ text: string; count: number }>(() => ({ text, count: 0 }));
  const timersRef = useRef({ start: 0, interval: 0 });

  const count = state.text === text ? Math.min(state.count, chars.length) : 0;
  const done = count >= chars.length;

  const finish = useCallback(() => {
    window.clearTimeout(timersRef.current.start);
    window.clearInterval(timersRef.current.interval);
    setState({ text, count: chars.length });
  }, [text, chars.length]);

  useEffect(() => {
    let i = 0;
    const timers = timersRef.current;
    const start = window.setTimeout(() => {
      timers.interval = window.setInterval(() => {
        i += 1;
        setState((prev) => {
          const cur = prev.text === text ? prev.count : 0;
          if (cur >= chars.length) {
            window.clearInterval(timers.interval);
            return prev;
          }
          return { text, count: Math.min(chars.length, Math.max(cur, i)) };
        });
        if (i >= chars.length) window.clearInterval(timers.interval);
      }, speed);
    }, delay);
    timers.start = start;
    return () => {
      window.clearTimeout(start);
      window.clearInterval(timers.interval);
    };
  }, [text, chars.length, speed, delay]);

  return {
    shown: chars.slice(0, count).join(''),
    rest: chars.slice(count).join(''),
    count,
    done,
    finish,
  };
}

/** 打字机效果：逐字显示文本。 */
export function useTypewriter(text: string, opts: { speed?: number; delay?: number } = {}): string {
  return useTypewriterState(text, opts).shown;
}

/** 卡片 3D 倾斜：把指针位置写入 --rx/--ry/--mx/--my */
export function tiltHandlers(strength = 8) {
  return {
    onPointerMove(e: React.PointerEvent<HTMLElement>) {
      if (e.pointerType !== 'mouse') return;
      const el = e.currentTarget;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.style.setProperty('--rx', `${((0.5 - py) * strength).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${((px - 0.5) * strength).toFixed(2)}deg`);
      el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    },
    onPointerLeave(e: React.PointerEvent<HTMLElement>) {
      const el = e.currentTarget;
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    },
  };
}
