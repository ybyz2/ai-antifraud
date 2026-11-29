import { useEffect, useState } from 'react';
import { PhoneOff, Volume2 } from 'lucide-react';
import styles from './ChatApp.module.css';

interface VoiceCallOverlayProps {
  open: boolean;
  name: string;
  avatar: string;
  statusText: string;
  subtitle?: string;
  connected?: boolean;
  onHangup: () => void;
}

export function VoiceCallOverlay({
  open,
  name,
  avatar,
  statusText,
  subtitle,
  connected = false,
  onHangup,
}: VoiceCallOverlayProps) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!open || !connected) {
      return;
    }
    const start = Date.now();
    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }, 500);
    return () => {
      window.clearInterval(timer);
      setElapsed(0);
    };
  }, [open, connected]);

  if (!open) return null;

  const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const secs = String(elapsed % 60).padStart(2, '0');

  return (
    <div className={styles.voiceOverlay} role="region" aria-label={`正在与${name}语音通话`}>
      <div className={styles.voiceOverlayTop}>
        <div className={styles.callAvatarRing} data-connected={connected ? 'true' : undefined}>
          <img className={styles.callAvatar} src={avatar} alt={name} />
        </div>
        <div className={styles.callName}>{name}</div>
        <div className={styles.callStatus}>
          {connected ? `${mins}:${secs}` : statusText}
        </div>
      </div>

      {subtitle && (
        <div className={styles.callSubtitleBox}>
          <Volume2 size={14} className={styles.callSubtitleIcon} aria-hidden="true" />
          <p className={styles.callSubtitleText}>{subtitle}</p>
        </div>
      )}

      <div className={styles.callControls}>
        <button
          type="button"
          className={styles.hangupBtn}
          aria-label="挂断语音通话"
          onClick={onHangup}
        >
          <PhoneOff size={24} aria-hidden="true" />
        </button>
        <span className={styles.hangupLabel}>挂断</span>
      </div>
    </div>
  );
}
