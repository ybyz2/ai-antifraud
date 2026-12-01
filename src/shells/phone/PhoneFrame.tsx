import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Wifi, Signal, BatteryFull } from 'lucide-react';
import styles from './PhoneFrame.module.css';

interface PhoneFrameProps {
  time?: string;
  statusBarTheme?: 'light' | 'dark';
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
    if (wrapRef.current) ro.observe(wrapRef.current);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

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
        <div className={styles.screen}>
          <div className={styles.statusBar} data-theme={statusBarTheme}>
            <span className={styles.statusTime}>{time}</span>
            <span className={styles.island} aria-hidden="true" />
            <span className={styles.statusIcons} aria-hidden="true">
              <Signal size={12} />
              <Wifi size={12} />
              <BatteryFull size={15} />
            </span>
          </div>
          <div className={styles.content}>{children}</div>
          <div className={styles.homeIndicatorWrap} data-theme={statusBarTheme} aria-hidden="true">
            <span className={styles.homeIndicator} />
          </div>
        </div>
      </div>
    </div>
  );
}
