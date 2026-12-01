import { useEffect, useState } from 'react';
import { Mic, MicOff, PhoneOff, Volume2, VolumeX } from 'lucide-react';
import { fx } from '../../core/audio/sfx';
import { haptic } from '../../core/fun/feedback';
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

function CallTimer() {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const m = Math.floor(elapsed / 60);
  const s = elapsed % 60;
  return <>{`${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`}</>;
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
    <VoiceCallBody
      name={name}
      avatar={avatar}
      statusText={statusText}
      connected={connected}
      subtitle={subtitle}
      onHangup={onHangup}
    />
  );
}

function VoiceCallBody({
  name,
  avatar,
  statusText,
  connected,
  subtitle,
  onHangup,
}: Omit<VoiceCallOverlayProps, 'open'>) {
  const [micOff, setMicOff] = useState(false);
  const [speaker, setSpeaker] = useState(true);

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
        <div className={styles.status}>{connected ? <CallTimer /> : statusText}</div>
      </div>

      {subtitle && <div className={styles.subtitle}>{subtitle}</div>}

      <div className={styles.toggles}>
        <button
          type="button"
          data-on={micOff ? 'true' : 'false'}
          onClick={() => {
            fx.tick();
            haptic(8);
            setMicOff((v) => !v);
          }}
        >
          {micOff ? <MicOff size={20} /> : <Mic size={20} />}
          <small>{micOff ? '已静音' : '麦克风'}</small>
        </button>
        <button
          type="button"
          data-on={speaker ? 'true' : 'false'}
          onClick={() => {
            fx.tick();
            haptic(8);
            setSpeaker((v) => !v);
          }}
        >
          {speaker ? <Volume2 size={20} /> : <VolumeX size={20} />}
          <small>{speaker ? '免提' : '听筒'}</small>
        </button>
      </div>

      <div className={styles.bottom}>
        <button type="button" className={styles.hangupBtn} onClick={onHangup}>
          <PhoneOff size={22} />
        </button>
        <span className={styles.hangupLabel}>{connected ? '挂断' : '取消'}</span>
      </div>
    </div>
  );
}
