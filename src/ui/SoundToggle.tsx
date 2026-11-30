import clsx from 'clsx';
import { useProgressStore } from '../core/progress/store';
import { syncAudioMuteState } from '../core/audio/audioManager';
import { sfx, unlockAudio } from '../core/audio/sfx';
import styles from './SoundToggle.module.css';

/** Equaliser-bar sound switch. Bars dance when on, lie flat when muted. */
export function SoundToggle({ className, withLabel = false }: { className?: string; withLabel?: boolean }) {
  const muted = useProgressStore((s) => s.muted);
  const toggleMuted = useProgressStore((s) => s.toggleMuted);

  const onClick = () => {
    unlockAudio();
    const next = !muted;
    toggleMuted();
    syncAudioMuteState(next);
    if (!next) window.setTimeout(() => sfx.pop(), 30);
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
