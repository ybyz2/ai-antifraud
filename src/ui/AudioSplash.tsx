import { useCallback, useEffect, useRef, useState } from 'react';
import { Headphones } from 'lucide-react';
import { unlockAudio } from '../core/audio/sfx';
import { useTimers } from '../core/hooks/useTimers';
import { ScrambleText } from './ScrambleText';
import styles from './AudioSplash.module.css';

const HOLD_MS = 3200;
const FADE_MS = 760;
const SEEN_KEY = 'ai-huanju:splash-seen';

function hasSeenSplash(): boolean {
  try {
    return typeof sessionStorage !== 'undefined' && Boolean(sessionStorage.getItem(SEEN_KEY));
  } catch {
    return false;
  }
}

export function AudioSplash() {
  // 同一会话内只在首次进入时展示，刷新页面不再反复等待 3 秒
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'gone'>(() =>
    hasSeenSplash() ? 'gone' : 'visible'
  );
  const dismissedRef = useRef(phase === 'gone');
  const { schedule } = useTimers();

  const dismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* 隐私模式下可能不可用 */
    }
    setPhase('exiting');
    schedule(() => setPhase('gone'), FADE_MS, 'splash-fade');
  }, [schedule]);

  useEffect(() => {
    const holdId = window.setTimeout(dismiss, HOLD_MS);
    return () => window.clearTimeout(holdId);
  }, [dismiss]);

  useEffect(() => {
    if (phase !== 'visible') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        unlockAudio();
        dismiss();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [phase, dismiss]);

  if (phase === 'gone') return null;

  return (
    <div
      className={styles.overlay}
      data-exiting={phase === 'exiting' ? 'true' : 'false'}
      role="status"
      aria-live="polite"
      onClick={() => {
        unlockAudio();
        dismiss();
      }}
    >
      <div className={styles.glow} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.tl}`} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.tr}`} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.bl}`} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.br}`} aria-hidden="true" />

      <div className={styles.card}>
        <div className={styles.titleBlock}>
          <ScrambleText text="AI 幻局" className={styles.bigTitle} duration={1000} delay={150} />
          <ScrambleText text="AI ILLUSION" className={styles.enTitle} duration={900} delay={420} />
        </div>
        <div className={styles.emblem} aria-hidden="true">
          <span className={styles.ringOuter} />
          <span className={styles.ringInner} />
          <span className={styles.iconCore}>
            <Headphones size={22} strokeWidth={1.6} />
          </span>
        </div>

        <div className={styles.wave} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>

        <p className={styles.title}>打开声音，体验更佳</p>
        <p className={styles.sub}>佩戴耳机或开启扬声器，沉浸体验语音与通话细节</p>

        <div className={styles.bar} aria-hidden="true">
          <i />
        </div>
      </div>

      <span className={styles.skipHint}>轻触任意处进入</span>
    </div>
  );
}
