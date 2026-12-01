import { useEffect, useState } from 'react';
import { prefersReducedMotion } from './hooks';

const GLYPHS = '幻局骗诈真假识破AI01#%&*@$▓▒░';

/** 解码式文字：随机字符逐步收敛为目标文本 */
export function ScrambleText({ text, duration = 1100, delay = 0, className }: { text: string; duration?: number; delay?: number; className?: string }) {
  const reduced = prefersReducedMotion();
  const [out, setOut] = useState(reduced ? text : '');

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    let start = 0;
    const chars = Array.from(text);
    const tick = (now: number) => {
      if (!start) start = now;
      const t = Math.max(0, now - start - delay) / duration;
      const settled = Math.floor(Math.min(1, t) * chars.length);
      setOut(
        chars
          .map((ch, i) => (i < settled || ch === ' ' ? ch : t <= 0 ? '' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join('')
      );
      if (t < 1) raf = requestAnimationFrame(tick);
      else setOut(text);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, duration, delay, reduced]);

  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{reduced ? text : out}</span>
    </span>
  );
}
