import { Search } from 'lucide-react';
import type { ClueDef } from '../levels/types';
import styles from './ClueToast.module.css';

interface ClueToastProps {
  clue: ClueDef | null;
}

export function ClueToast({ clue }: ClueToastProps) {
  if (!clue) return null;

  return (
    <aside className={styles.toast} role="status" aria-live="polite">
      <div className={styles.icon}>
        <Search size={15} aria-hidden="true" />
      </div>
      <div className={styles.body}>
        <div className={styles.title}>发现破绽 · {clue.title}</div>
        <div className={styles.detail}>{clue.detail}</div>
      </div>
    </aside>
  );
}
