import { useEffect, useId, useState, type ReactNode } from 'react';
import { Mic, MicOff, Phone, PhoneOff, SwitchCamera, User, WifiLow } from 'lucide-react';
import clsx from 'clsx';
import styles from './VideoCall.module.css';

export interface VideoCallActionChip {
  id: string;
  label: string;
}

interface VideoCallProps {
  phase: 'incoming' | 'active';
  callerName: string;
  callerAvatar: string;
  incomingLabel?: string;
  videoSrc?: string;
  fallbackPortraitSrc?: string;
  subtitle?: string;
  networkStatus?: string;
  glitchActive?: boolean;
  actionChips?: VideoCallActionChip[];
  onAccept?: () => void;
  onDecline?: () => void;
  onHangup?: () => void;
  onActionChip?: (chip: VideoCallActionChip) => void;
  faceOverlay?: ReactNode;
}

export function VideoCall({
  phase,
  callerName,
  callerAvatar,
  incomingLabel = '邀请你视频通话…',
  videoSrc,
  fallbackPortraitSrc,
  subtitle,
  networkStatus = '对方网络信号较弱',
  glitchActive = false,
  actionChips = [],
  onAccept,
  onDecline,
  onHangup,
  onActionChip,
  faceOverlay,
}: VideoCallProps) {
  const filterId = useId().replace(/:/g, '');
  const [videoFailed, setVideoFailed] = useState(false);
  const [mutedMic, setMutedMic] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (phase !== 'active') return;
    const start = Date.now();
    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }, 500);
    return () => {
      window.clearInterval(timer);
      setElapsed(0);
    };
  }, [phase]);

  const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const secs = String(elapsed % 60).padStart(2, '0');

  if (phase === 'incoming') {
    return (
      <div className={styles.incomingScreen}>
        <img
          src={fallbackPortraitSrc || callerAvatar}
          alt=""
          aria-hidden="true"
          className={styles.incomingBg}
        />
        <div className={styles.incomingMask} />

        <div className={styles.incomingTop}>
          <img className={styles.incomingAvatar} src={callerAvatar} alt={callerName} />
          <div className={styles.incomingName}>{callerName}</div>
          <div className={styles.incomingLabel}>{incomingLabel}</div>
        </div>

        <div className={styles.incomingBtns}>
          <div className={styles.roundAction}>
            <button
              type="button"
              className={styles.declineBtn}
              aria-label="拒绝视频通话"
              onClick={onDecline}
            >
              <PhoneOff size={24} aria-hidden="true" />
            </button>
            <span>挂断</span>
          </div>
          <div className={styles.roundAction}>
            <button
              type="button"
              className={styles.acceptBtn}
              aria-label="接听视频通话"
              onClick={onAccept}
            >
              <Phone size={24} aria-hidden="true" />
            </button>
            <span>接听</span>
          </div>
        </div>
      </div>
    );
  }

  const useFallback = !videoSrc || videoFailed;

  return (
    <div className={styles.activeScreen}>
      <svg width="0" height="0" className={styles.svgDefs} aria-hidden="true">
        <defs>
          <filter id={filterId}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.02 0.18"
              numOctaves="2"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={glitchActive ? 22 : 0}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div
        className={clsx(styles.remoteFeed, glitchActive && styles.glitchFeed)}
        style={glitchActive ? { filter: `url(#${filterId})` } : undefined}
      >
        {!useFallback ? (
          <video
            className={styles.remoteMedia}
            src={videoSrc}
            poster={fallbackPortraitSrc}
            autoPlay
            loop
            muted
            playsInline
            onError={() => setVideoFailed(true)}
          />
        ) : (
          <img
            className={clsx(styles.remoteMedia, styles.kenBurns)}
            src={fallbackPortraitSrc || callerAvatar}
            alt={callerName}
          />
        )}
        {glitchActive && <div className={styles.rgbSplit} aria-hidden="true" />}
      </div>

      {faceOverlay && <div className={styles.faceOverlaySlot}>{faceOverlay}</div>}

      <div className={styles.topOverlay}>
        <div className={styles.callBadge}>
          <span className={styles.liveDot} aria-hidden="true" />
          <span className={styles.timer}>{mins}:{secs}</span>
        </div>

        <div className={styles.selfPip} aria-label="己方前置画面占位">
          <User size={28} aria-hidden="true" />
          <span>本人</span>
        </div>
      </div>

      {networkStatus && (
        <div className={styles.netBanner}>
          <WifiLow size={13} aria-hidden="true" />
          <span>{networkStatus}</span>
        </div>
      )}

      <div className={styles.bottomOverlay}>
        {subtitle && <div className={styles.subtitlePill}>{subtitle}</div>}

        {actionChips.length > 0 && (
          <div className={styles.chipRow}>
            {actionChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                className={styles.verifyChip}
                onClick={() => onActionChip?.(chip)}
              >
                {chip.label}
              </button>
            ))}
          </div>
        )}

        <div className={styles.ctrlRow}>
          <button
            type="button"
            className={styles.ctrlBtn}
            aria-label={mutedMic ? '取消静音' : '静音'}
            aria-pressed={mutedMic}
            onClick={() => setMutedMic((v) => !v)}
          >
            {mutedMic ? <MicOff size={20} aria-hidden="true" /> : <Mic size={20} aria-hidden="true" />}
          </button>

          <button
            type="button"
            className={styles.hangupBtn}
            aria-label="挂断视频通话"
            onClick={onHangup}
          >
            <PhoneOff size={24} aria-hidden="true" />
          </button>

          <button
            type="button"
            className={styles.ctrlBtn}
            aria-label="切换摄像头"
          >
            <SwitchCamera size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
