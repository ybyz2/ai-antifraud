import { PhoneOff } from 'lucide-react';
import styles from './VoiceCallOverlay.module.css';

interface VoiceCallOverlayProps {
  open: boolean;
  name: string;
  avatar?: string;
  statusText: string;
  connected: boolean;
  subtitle?: string;
  onHangup: () => void;
}

export function VoiceCallOverlay({
  open,
  name,
  avatar,
  statusText,
  connected,
  subtitle,
  onHangup,
}: VoiceCallOverlayProps) {
  if (!open) return null;

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label={`正在与 ${name} 通话`}>
      <div className={styles.top}>
        <div className={styles.avatarWrap} data-connected={connected ? 'true' : 'false'}>
          {avatar ? (
            <img src={avatar} alt={name} className={styles.avatar} />
          ) : (
            <div className={styles.avatarFallback}>{name.slice(0, 1)}</div>
          )}
        </div>
        <div className={styles.name}>{name}</div>
        <div className={styles.status}>{connected ? '通话中 · 实时语音' : statusText}</div>
      </div>

      {subtitle && <div className={styles.subtitle}>{subtitle}</div>}

      <div className={styles.bottom}>
        <button type="button" className={styles.hangupBtn} onClick={onHangup}>
          <PhoneOff size={22} />
        </button>
        <span className={styles.hangupLabel}>{connected ? '挂断并继续' : '取消'}</span>
      </div>
    </div>
  );
}
