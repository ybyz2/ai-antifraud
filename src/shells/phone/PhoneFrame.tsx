import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Wifi, BatteryFull } from 'lucide-react';
import clsx from 'clsx';
import styles from './PhoneFrame.module.css';

interface PhoneFrameProps {
  time?: string;
  carrier?: string;
  statusBarTheme?: 'light' | 'dark';
  children: ReactNode;
  className?: string;
}

const DESIGN_WIDTH = 390;
const DESIGN_HEIGHT = 844;
const BEZEL_PADDING_X = 28;
const BEZEL_PADDING_Y = 28;

export function PhoneFrame({
  time = '21:06',
  carrier = '5G',
  statusBarTheme = 'light',
  children,
  className,
}: PhoneFrameProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [layout, setLayout] = useState<{ mobile: boolean; scale: number }>({
    mobile: false,
    scale: 1,
  });

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const update = () => {
      const vw = window.innerWidth;
      if (vw < 600) {
        setLayout({ mobile: true, scale: 1 });
        return;
      }
      const rect = el.getBoundingClientRect();
      const maxH = Math.min(rect.height || window.innerHeight - 52, window.innerHeight - 54);
      const availW = Math.max(200, rect.width - BEZEL_PADDING_X);
      const availH = Math.max(300, maxH - BEZEL_PADDING_Y);
      const scale = Math.min(1, availW / DESIGN_WIDTH, availH / DESIGN_HEIGHT);
      setLayout({ mobile: false, scale });
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('resize', update);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  const statusBar = (
    <div
      className={clsx(
        styles.statusBar,
        statusBarTheme === 'dark' ? styles.statusDark : styles.statusLight
      )}
    >
      <span className={styles.time}>{time}</span>
      {!layout.mobile && <span className={styles.island} aria-hidden="true" />}
      <span className={styles.statusIcons} aria-hidden="true">
        <span className={styles.carrier}>{carrier}</span>
        <Wifi size={13} strokeWidth={2.2} />
        <BatteryFull size={15} strokeWidth={2} />
      </span>
    </div>
  );

  if (layout.mobile) {
    return (
      <div ref={hostRef} className={clsx(styles.hostMobile, className)}>
        <div
          className={clsx(
            styles.screenMobile,
            statusBarTheme === 'dark' ? styles.themeDark : styles.themeLight
          )}
        >
          {statusBar}
          <div className={styles.content}>{children}</div>
        </div>
      </div>
    );
  }

  return (
    <div ref={hostRef} className={clsx(styles.hostDesktop, className)}>
      <div
        className={styles.scaleWrap}
        style={{
          width: `${DESIGN_WIDTH * layout.scale}px`,
          height: `${DESIGN_HEIGHT * layout.scale}px`,
        }}
      >
        <div
          className={styles.bezel}
          style={{
            width: `${DESIGN_WIDTH}px`,
            height: `${DESIGN_HEIGHT}px`,
            transform: `scale(${layout.scale})`,
          }}
        >
          <div
            className={clsx(
              styles.screen,
              statusBarTheme === 'dark' ? styles.themeDark : styles.themeLight
            )}
          >
            {statusBar}
            <div className={styles.content}>{children}</div>
            <div className={styles.homeBarWrap} aria-hidden="true">
              <span
                className={clsx(
                  styles.homeBar,
                  statusBarTheme === 'dark' ? styles.homeBarDark : styles.homeBarLight
                )}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
