import { useEffect, useState } from 'react';
import clsx from 'clsx';
import styles from './VisualEffects.module.css';

export function GlitchText({
  text,
  tone = 'scam',
  className,
}: {
  text: string;
  tone?: 'scam' | 'truth';
  className?: string;
}) {
  return (
    <span
      className={clsx(styles.glitch, styles[tone], className)}
      data-text={text}
    >
      {text}
    </span>
  );
}

export function Typewriter({
  text,
  speedMs = 45,
  onDone,
  onTick,
  className,
}: {
  text: string;
  speedMs?: number;
  onDone?: () => void;
  onTick?: () => void;
  className?: string;
}) {
  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [count, setCount] = useState(() => (reduceMotion ? text.length : 0));

  useEffect(() => {
    if (reduceMotion) {
      const doneTimer = window.setTimeout(() => onDone?.(), 0);
      return () => window.clearTimeout(doneTimer);
    }

    let idx = 0;
    const timer = window.setInterval(() => {
      idx += 1;
      setCount(idx);
      onTick?.();
      if (idx >= text.length) {
        window.clearInterval(timer);
        onDone?.();
      }
    }, speedMs);

    return () => window.clearInterval(timer);
  }, [text, speedMs, reduceMotion, onDone, onTick]);

  const visibleCount = reduceMotion ? text.length : count;

  return (
    <span className={clsx(styles.typewriter, className)}>
      {text.slice(0, visibleCount)}
      {visibleCount < text.length && <span className={styles.caret} aria-hidden="true" />}
    </span>
  );
}

export function ProgressDots({
  total,
  completedIds,
  currentId,
  orderedIds,
}: {
  total: number;
  completedIds: Set<string>;
  currentId?: string;
  orderedIds: string[];
}) {
  return (
    <div className={styles.dots} aria-label={`关卡进度 ${completedIds.size}/${total}`}>
      {Array.from({ length: total }).map((_, idx) => {
        const id = orderedIds[idx];
        const done = Boolean(id && completedIds.has(id));
        const active = Boolean(id && id === currentId);
        return (
          <span
            key={id ?? idx}
            className={clsx(
              styles.dot,
              done && styles.dotDone,
              active && styles.dotActive
            )}
          />
        );
      })}
    </div>
  );
}
