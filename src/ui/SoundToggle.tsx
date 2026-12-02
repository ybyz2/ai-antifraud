import clsx from 'clsx';
import { useProgressStore } from '../core/progress/store';
import { sfx, unlockAudio } from '../core/audio/sfx';
import { useTimers } from '../core/hooks/useTimers';
import styles from './SoundToggle.module.css';

/** Equaliser-bar sound switch. Bars dance when on, lie flat when muted. */
export function SoundToggle({ className, withLabel = false }: { className?: string; withLabel?: boolean }) {
  const muted = useProgressStore((s) => s.muted);
  const toggleMuted = useProgressStore((s) => s.toggleMuted);
  const { schedule } = useTimers();

  const onClick = () => {
    unlockAudio();
    const next = !muted;
    toggleMuted();
    if (!next) schedule(() => sfx.pop(), 30, 'unmute-pop');
  };

  return (
    <button
      type="button"
      className={clsx(styles.toggle, className)}
      data-on={muted ? 'false' : 'true'}
      aria-pressed={!muted}
      aria-label={muted ? '打开声音' : '关闭声音'}
      title={muted ? '打开声音 (M)' : '关闭声音 (M)'}
      onClick={onClick}
    >
      <span className={styles.bars} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      {withLabel && <span className={styles.label}>{muted ? '静音' : '声音'}</span>}
    </button>
  );
}
