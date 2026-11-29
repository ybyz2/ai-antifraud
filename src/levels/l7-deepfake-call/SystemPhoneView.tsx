import { useEffect, useRef, useState } from 'react';
import {
  Grid3x3,
  Mic,
  MicOff,
  PhoneOff,
  RotateCcw,
  ShieldCheck,
  UserRound,
  Volume2,
} from 'lucide-react';
import clsx from 'clsx';
import type { LevelApi } from '../../core/levels/types';
import {
  AUDIO_REAL_DAD,
  DAD_AVATAR,
  DAD_PROFILE,
  SUBTITLE_REAL_DAD,
} from './script';
import styles from './Level.module.css';

interface SystemPhoneViewProps {
  api: LevelApi;
  onCancelRinging: () => void;
  onConfirmSafe: () => void;
}

export function SystemPhoneView({
  api,
  onCancelRinging,
  onConfirmSafe,
}: SystemPhoneViewProps) {
  const [connected, setConnected] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [mutedMic, setMutedMic] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [voiceEnded, setVoiceEnded] = useState(false);

  const apiRef = useRef(api);
  useEffect(() => {
    apiRef.current = api;
  }, [api]);

  useEffect(() => {
    const currentApi = apiRef.current;
    currentApi.sfx.ringtoneStart();

    const connectTimer = window.setTimeout(() => {
      apiRef.current.sfx.ringtoneStop();
      setConnected(true);
      apiRef.current.audio.playVoice(AUDIO_REAL_DAD, {
        onEnded: () => setVoiceEnded(true),
      });
    }, 1350);

    return () => {
      window.clearTimeout(connectTimer);
      apiRef.current.sfx.ringtoneStop();
      apiRef.current.audio.stopVoice();
    };
  }, []);

  useEffect(() => {
    if (!connected) return;
    const start = Date.now();
    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }, 500);
    return () => {
      window.clearInterval(timer);
    };
  }, [connected]);

  const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const secs = String(elapsed % 60).padStart(2, '0');

  const handleReplayVoice = () => {
    setVoiceEnded(false);
    api.audio.playVoice(AUDIO_REAL_DAD, {
      onEnded: () => setVoiceEnded(true),
    });
  };

  const handleConfirm = () => {
    api.sfx.ringtoneStop();
    api.audio.stopVoice();
    onConfirmSafe();
  };

  const handleCancel = () => {
    api.sfx.ringtoneStop();
    api.audio.stopVoice();
    onCancelRinging();
  };

  return (
    <div
      className={styles.sysPhoneScreen}
      role="region"
      aria-label={`系统电话：正在呼叫${DAD_PROFILE.name}`}
    >
      <div className={styles.sysPhoneAmbient} aria-hidden="true" />

      <div className={styles.sysTopBar}>
        <span className={styles.sysSourceBadge}>
          <ShieldCheck size={13} aria-hidden="true" />
          <span>系统电话 · {DAD_PROFILE.phoneSource}</span>
        </span>
        <span className={styles.sysCarrier}>{DAD_PROFILE.carrier}</span>
      </div>

      <div className={styles.sysCallerBlock}>
        <div
          className={clsx(
            styles.sysAvatarRing,
            connected ? styles.sysAvatarConnected : styles.sysAvatarRinging
          )}
        >
          <img
            src={DAD_AVATAR}
            alt={DAD_PROFILE.name}
            className={styles.sysAvatar}
          />
        </div>
        <h2 className={styles.sysCallerName}>{DAD_PROFILE.name}</h2>
        <div className={styles.sysCallerNumber}>
          {DAD_PROFILE.phoneMasked}（{DAD_PROFILE.phoneSource}）
        </div>
        <div className={styles.sysCallStatus}>
          {connected ? (
            <>
              <span className={styles.sysLiveDot} aria-hidden="true" />
              <span className={styles.sysTimer}>
                已接通 {mins}:{secs}
              </span>
            </>
          ) : (
            <span>正在呼叫原手机号…</span>
          )}
        </div>
      </div>

      <div className={styles.sysSubtitleArea}>
        {connected ? (
          <div className={styles.sysSubtitleCard}>
            <div className={styles.sysSubtitleHead}>
              <span className={styles.sysSubtitleBadge}>
                <Volume2 size={13} aria-hidden="true" />
                <span>原号码本人语音 · 实时字幕</span>
              </span>
              {voiceEnded && (
                <button
                  type="button"
                  className={styles.sysReplayBtn}
                  onClick={handleReplayVoice}
                >
                  <RotateCcw size={12} aria-hidden="true" />
                  <span>重听</span>
                </button>
              )}
            </div>
            <p className={styles.sysSubtitleText}>“{SUBTITLE_REAL_DAD}”</p>
          </div>
        ) : (
          <div className={styles.sysDialingHint}>
            正在通过运营商线路直拨通讯录保存的父亲原号码…
          </div>
        )}
      </div>

      <div className={styles.sysKeypadGrid}>
        <button
          type="button"
          className={clsx(styles.sysUtilBtn, mutedMic && styles.sysUtilBtnActive)}
          aria-pressed={mutedMic}
          onClick={() => setMutedMic((v) => !v)}
        >
          <span className={styles.sysUtilIcon}>
            {mutedMic ? (
              <MicOff size={18} aria-hidden="true" />
            ) : (
              <Mic size={18} aria-hidden="true" />
            )}
          </span>
          <span>静音</span>
        </button>

        <button
          type="button"
          className={styles.sysUtilBtn}
          aria-label="拨号键盘"
        >
          <span className={styles.sysUtilIcon}>
            <Grid3x3 size={18} aria-hidden="true" />
          </span>
          <span>拨号键盘</span>
        </button>

        <button
          type="button"
          className={clsx(styles.sysUtilBtn, speakerOn && styles.sysUtilBtnActive)}
          aria-pressed={speakerOn}
          onClick={() => setSpeakerOn((v) => !v)}
        >
          <span className={styles.sysUtilIcon}>
            <Volume2 size={18} aria-hidden="true" />
          </span>
          <span>免提</span>
        </button>

        <button
          type="button"
          className={styles.sysUtilBtn}
          aria-label="通讯录联系人"
        >
          <span className={styles.sysUtilIcon}>
            <UserRound size={18} aria-hidden="true" />
          </span>
          <span>通讯录</span>
        </button>
      </div>

      <div className={styles.sysFooter}>
        {connected ? (
          <button
            type="button"
            className={styles.sysConfirmSafeBtn}
            onClick={handleConfirm}
          >
            <PhoneOff size={19} aria-hidden="true" />
            <span>挂断并确认安全</span>
          </button>
        ) : (
          <div className={styles.sysCancelWrap}>
            <button
              type="button"
              className={styles.sysCancelBtn}
              aria-label="取消呼叫"
              onClick={handleCancel}
            >
              <PhoneOff size={24} aria-hidden="true" />
            </button>
            <span className={styles.sysCancelLabel}>取消呼叫</span>
          </div>
        )}
      </div>
    </div>
  );
}
