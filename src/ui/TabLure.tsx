import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { fun } from '../core/fun/store';
import styles from './TabLure.module.css';

const LURE_TITLE = '(1) 王老师：@所有人 今晚22:00前缴费';
const LURE_ICON =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='#07c160'/><path d='M20 26c0-7 6-12 14-12s14 5 14 12-6 12-14 12c-2 0-3 0-5-1l-6 3 1-5c-3-2-4-5-4-9z' fill='#fff'/><circle cx='52' cy='12' r='11' fill='#ff3b30'/><text x='52' y='17' font-size='14' font-family='Arial' font-weight='700' text-anchor='middle' fill='#fff'>1</text></svg>`
  );

/**
 * 小巧思：when you switch tabs away from the site, the tab disguises itself as
 * a group-chat payment notice. When you come back, we tell you it was bait.
 */
function readSessionFlag(key: string): boolean {
  try {
    return Boolean(sessionStorage.getItem(key));
  } catch {
    return false;
  }
}

function writeSessionFlag(key: string): void {
  try {
    sessionStorage.setItem(key, '1');
  } catch {
    /* 隐私模式下可能不可用 */
  }
}

export function TabLure() {
  const { pathname } = useLocation();
  const [toast, setToast] = useState(false);
  const lured = useRef(false);
  const pathRef = useRef(pathname);

  useEffect(() => {
    pathRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const iconEl = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    const originalIcon = iconEl?.href ?? '';
    let originalTitle = document.title;
    let timer = 0;

    const onVis = () => {
      const inLevel = pathRef.current.startsWith('/play');
      if (document.hidden) {
        if (inLevel || readSessionFlag('ai-huanju:lured')) return;
        timer = window.setTimeout(() => {
          originalTitle = document.title;
          document.title = LURE_TITLE;
          if (iconEl) {
            iconEl.type = 'image/svg+xml';
            iconEl.href = LURE_ICON;
          }
          lured.current = true;
        }, 900);
      } else {
        window.clearTimeout(timer);
        if (lured.current) {
          lured.current = false;
          document.title = originalTitle;
          if (iconEl) iconEl.href = originalIcon;
          writeSessionFlag('ai-huanju:lured');
          setToast(true);
          fun.unlock('tab-lure');
        }
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(false), 7000);
    return () => window.clearTimeout(id);
  }, [toast]);

  if (!toast) return null;

  return (
    <div className={styles.toast} role="status" aria-live="polite">
      <span className={styles.badge} aria-hidden="true">
        1
      </span>
      <div className={styles.body}>
        <strong>刚才标签页上那条“缴费通知”</strong>
        <span>是我们放的诱饵。你看到了吗？</span>
      </div>
      <button type="button" className={styles.close} onClick={() => setToast(false)} aria-label="关闭">
        ×
      </button>
      <span className={styles.timer} aria-hidden="true" />
    </div>
  );
}
