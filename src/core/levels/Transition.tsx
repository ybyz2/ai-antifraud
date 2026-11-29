import { useEffect } from 'react';
import { Typewriter } from '../../ui/VisualEffects';
import { sfx } from '../audio/sfx';
import styles from './LevelStages.module.css';

interface TransitionProps {
  text: string;
  onDone: () => void;
}

export function Transition({ text, onDone }: TransitionProps) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, Math.max(2600, text.length * 65 + 900));
    return () => window.clearTimeout(timer);
  }, [text, onDone]);

  return (
    <div
      className={styles.transitionScreen}
      role="button"
      tabIndex={0}
      aria-label="点击跳过转场"
      onClick={onDone}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          e.preventDefault();
          onDone();
        }
      }}
    >
      <div className={styles.transitionInner}>
        <p className={styles.transitionLine}>
          <Typewriter text={text} speedMs={42} onTick={() => sfx.typing()} />
        </p>
        <span className={styles.skipHint}>点击任意处跳过</span>
      </div>
    </div>
  );
}
