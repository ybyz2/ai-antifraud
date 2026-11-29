import type { ClueDef } from '../levels/types';
import styles from './ClueToast.module.css';

interface ClueToastProps {
  clue: ClueDef | null;
}

export function ClueToast({ clue }: ClueToastProps) {
  if (!clue) return null;

  return (
    <aside className={styles.toast} role="status" aria-live="polite">
      <div className={styles.title}>{clue.title}</div>
      <div className={styles.detail}>{clue.detail}</div>
    </aside>
  );
}
