import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { PhoneCall, ShieldAlert, Volume2, VolumeX } from 'lucide-react';
import { useProgressStore } from '../../core/progress/store';
import { fx, unlockAudio } from '../../core/audio/sfx';
import { fun } from '../../core/fun/store';
import { haptic } from '../../core/fun/feedback';
import { ANTI_FRAUD_TIPS } from '../../core/fun/tips';
import { useTimers } from '../../core/hooks/useTimers';
import { useTapEgg } from '../../ui/useTapEgg';
import styles from './PhoneFrame.module.css';

/** iOS 状态栏字形：信号格、Wi-Fi、电池 */
function IosSignal() {
  return (
    <svg width="17" height="11" viewBox="0 0 17 11" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 4.5} y={7.5 - i * 2.4} width="3" height={3.5 + i * 2.4} rx="0.8" fill="currentColor" />
      ))}
    </svg>
  );
}

function IosWifi() {
  return (
    <svg width="15" height="11" viewBox="0 0 15 11" aria-hidden="true">
      <path d="M7.5 2.2c2.1 0 4 .8 5.5 2.2l1-1A9.3 9.3 0 0 0 7.5.8 9.3 9.3 0 0 0 1 3.4l1 1a7.9 7.9 0 0 1 5.5-2.2Z" fill="currentColor" />
      <path d="M7.5 5.1c1.3 0 2.5.5 3.4 1.3l1-1a6.3 6.3 0 0 0-8.8 0l1 1a4.9 4.9 0 0 1 3.4-1.3Z" fill="currentColor" />
      <path d="M7.5 8c.5 0 1 .2 1.3.5L7.5 10 6.2 8.5c.3-.3.8-.5 1.3-.5Z" fill="currentColor" />
    </svg>
  );
}

function IosBattery({ level = 0.23 }: { level?: number }) {
  return (
    <svg width="26" height="12" viewBox="0 0 26 12" aria-hidden="true">
      <rect x="0.5" y="0.5" width="22" height="11" rx="3.2" fill="none" stroke="currentColor" strokeOpacity="0.4" />
      <rect x="2" y="2" width={19 * level} height="8" rx="1.8" fill="currentColor" />
      <path d="M24 4v4c.8-.3 1.3-1.1 1.3-2S24.8 4.3 24 4Z" fill="currentColor" fillOpacity="0.45" />
    </svg>
  );
}

interface PhoneFrameProps {
  time?: string;
  /** light：浅色页面；dark：深色页面；overlay：透明叠在全屏画面上（视频通话） */
  statusBarTheme?: 'light' | 'dark' | 'overlay' | 'white';
  children: ReactNode;
}

const DESIGN_W = 390;
const DESIGN_H = 820;

function estimateInitialScale(): number {
  if (typeof window === 'undefined' || window.innerWidth <= 640) return 1;
  const estAvailW = Math.max(280, Math.min(500, window.innerWidth - 72) - 20);
  const estAvailH = Math.max(480, window.innerHeight - 118);
  const next = Math.min(1, estAvailW / (DESIGN_W + 24), estAvailH / (DESIGN_H + 24));
  return Math.max(0.62, Number(next.toFixed(3)));
}

export function PhoneFrame({
  time = '21:06',
  statusBarTheme = 'light',
  children,
}: PhoneFrameProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 640
  );
  const [scale, setScale] = useState<number>(estimateInitialScale);
  const [islandTip, setIslandTip] = useState<string | null>(null);
  const [volumeHud, setVolumeHud] = useState(false);
  const [sos, setSos] = useState(false);
  const [locked, setLocked] = useState(false);
  const muted = useProgressStore((s) => s.muted);
  const { schedule } = useTimers();
  const setMutedTo = (next: boolean) => {
    unlockAudio();
    if (useProgressStore.getState().muted !== next) {
      useProgressStore.getState().toggleMuted();
    }
    if (!next) schedule(() => fx.tick(), 30, 'phone-unmute-tick');
    haptic(8);
    setVolumeHud(true);
  };

  useLayoutEffect(() => {
    const update = () => {
      const mobile = window.innerWidth <= 640;
      setIsMobile(mobile);
      if (mobile) {
        setScale(1);
        return;
      }
      const el = wrapRef.current;
      if (!el) return;
      const availW = Math.max(280, el.clientWidth - 20);
      const availH = Math.max(480, el.clientHeight - 20);
      const next = Math.min(1, availW / (DESIGN_W + 24), availH / (DESIGN_H + 24));
      setScale(Math.max(0.62, Number(next.toFixed(3))));
    };

    update();
    const ro = new ResizeObserver(update);
    if (!isMobile && wrapRef.current) ro.observe(wrapRef.current);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [isMobile]);

  useEffect(() => {
    if (!islandTip) return;
    const id = window.setTimeout(() => setIslandTip(null), 3200);
    return () => window.clearTimeout(id);
  }, [islandTip]);

  useEffect(() => {
    if (!volumeHud) return;
    const id = window.setTimeout(() => setVolumeHud(false), 1200);
    return () => window.clearTimeout(id);
  }, [volumeHud]);

  const powerTap = useTapEgg({
    threshold: 5,
    windowMs: 700,
    onTap: (count) => {
      haptic(10);
      if (count === 1) {
        setLocked(true);
        schedule(() => setLocked(false), 380, 'phone-lock-flash');
      }
    },
    onTrigger: () => {
      fx.siren();
      haptic([60, 40, 60, 40, 60]);
      setSos(true);
      fun.unlock('sos');
    },
  });

  const islandTap = useTapEgg({
    threshold: 3,
    onTap: () => {
      haptic(6);
      setIslandTip(ANTI_FRAUD_TIPS[Math.floor(Math.random() * ANTI_FRAUD_TIPS.length)]);
    },
    onTrigger: () => fun.whisper('灵动岛被你戳得有点晕。'),
  });

  if (isMobile) {
    return (
      <div className={styles.mobileFull}>
        <div className={styles.screen}>{children}</div>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className={styles.wrap}>
      <div
        className={styles.bezel}
        style={{
          width: DESIGN_W + 20,
          height: DESIGN_H + 20,
          transform: `scale(${scale})`,
        }}
      >
        <button type="button" className={`${styles.sideBtn} ${styles.sideAction}`} aria-label="静音拨片" onClick={() => setMutedTo(!muted)} />
        <button type="button" className={`${styles.sideBtn} ${styles.sideVolUp}`} aria-label="音量加" onClick={() => setMutedTo(false)} />
        <button type="button" className={`${styles.sideBtn} ${styles.sideVolDown}`} aria-label="音量减" onClick={() => setMutedTo(true)} />
        <button type="button" className={`${styles.sideBtn} ${styles.sidePower}`} aria-label="电源键" onClick={powerTap} />

        <div className={styles.screen}>
          <div className={styles.statusBar} data-theme={statusBarTheme}>
            <button
              type="button"
              className={styles.statusTime}
              onClick={() => {
                fx.tick();
                fun.whisper(`${time}，2026 年 11 月 30 日。骗子最爱挑你放松的时候出手。`);
              }}
            >
              {time}
            </button>
            <button
              type="button"
              className={styles.island}
              data-open={islandTip ? 'true' : 'false'}
              aria-label="灵动岛"
              onClick={islandTap}
            >
              {islandTip && (
                <span className={styles.islandTip}>
                  <ShieldAlert size={13} />
                  <span>{islandTip}</span>
                </span>
              )}
            </button>
            <button
              type="button"
              className={styles.statusIcons}
              aria-label="状态"
              onClick={() => {
                fx.tick();
                fun.whisper('信号满格，电量 23%。警惕性请保持 100%。');
              }}
            >
              <IosSignal />
              <IosWifi />
              <IosBattery />
            </button>
          </div>
          <div className={styles.content}>{children}</div>
          <button
            type="button"
            className={styles.homeIndicatorWrap}
            data-theme={statusBarTheme}
            aria-label="主屏幕指示条"
            onClick={() => {
              fx.tick();
              fun.whisper('上滑回不到主屏幕。眼前这一局，得你自己破。');
            }}
          >
            <span className={styles.homeIndicator} />
          </button>

          {volumeHud && (
            <div className={styles.volumeHud} aria-hidden="true">
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              <span className={styles.volumeBar}>
                <i style={{ width: muted ? '0%' : '72%' }} />
              </span>
            </div>
          )}

          {locked && <div className={styles.lockFlash} data-strobe aria-hidden="true" />}

          {sos && (
            <div className={styles.sosLayer} role="dialog" aria-label="紧急联络">
              <ShieldAlert size={34} />
              <strong>紧急联络</strong>
              <p>遇到诈骗，立即报警。不确定是不是诈骗，可以先咨询反诈专线。</p>
              <div className={styles.sosBtns}>
                <span>
                  <PhoneCall size={14} /> 110 报警
                </span>
                <span>
                  <PhoneCall size={14} /> 96110 反诈专线
                </span>
              </div>
              <button type="button" onClick={() => setSos(false)}>
                我知道了
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
