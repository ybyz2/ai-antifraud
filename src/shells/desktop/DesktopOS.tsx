import { useState, type ReactNode } from 'react';
import { Minus, X, Monitor } from 'lucide-react';
import clsx from 'clsx';
import styles from './DesktopOS.module.css';

export interface DesktopWindowConfig {
  id: string;
  title: string;
  icon?: ReactNode;
  open: boolean;
  defaultPos?: { x: number; y: number };
  widthPct?: number;
  heightPct?: number;
  content: ReactNode;
  onClose?: () => void;
}

export interface DesktopShortcut {
  id: string;
  label: string;
  icon: ReactNode;
  onOpen: () => void;
}

export interface DesktopNotification {
  id: string;
  appName: string;
  title: string;
  body: string;
  tone?: 'default' | 'warn' | 'danger';
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
}

interface DesktopOSProps {
  wallpaper?: string;
  clock?: string;
  shortcuts?: DesktopShortcut[];
  windows: DesktopWindowConfig[];
  activeWindowId: string | null;
  onFocusWindow: (id: string) => void;
  notifications?: DesktopNotification[];
  downloadPrompt?: ReactNode;
  overlay?: ReactNode;
  screenShareBorder?: boolean;
  screenShareBar?: ReactNode;
}

export function DesktopOS({
  wallpaper,
  clock = '21:14',
  shortcuts = [],
  windows,
  activeWindowId,
  onFocusWindow,
  notifications = [],
  downloadPrompt,
  overlay,
  screenShareBorder = false,
  screenShareBar,
}: DesktopOSProps) {
  const [offsets, setOffsets] = useState<Record<string, { x: number; y: number }>>({});

  const startDrag = (id: string, e: React.PointerEvent<HTMLDivElement>) => {
    if (window.innerWidth < 760) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    onFocusWindow(id);
    const startX = e.clientX;
    const startY = e.clientY;
    const base = offsets[id] ?? { x: 0, y: 0 };

    const onMove = (ev: PointerEvent) => {
      setOffsets((prev) => ({
        ...prev,
        [id]: {
          x: base.x + (ev.clientX - startX),
          y: base.y + (ev.clientY - startY),
        },
      }));
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const openWindows = windows.filter((w) => w.open);

  return (
    <div
      className={clsx(styles.desktop, screenShareBorder && styles.shareBorder)}
      style={
        wallpaper
          ? { backgroundImage: `url(${wallpaper})` }
          : undefined
      }
    >
      {screenShareBar && <div className={styles.shareBar}>{screenShareBar}</div>}

      <div className={styles.workspace}>
        {shortcuts.length > 0 && (
          <div className={styles.shortcutGrid}>
            {shortcuts.map((sc) => (
              <button
                key={sc.id}
                type="button"
                className={styles.shortcutBtn}
                onClick={sc.onOpen}
              >
                <span className={styles.shortcutIcon}>{sc.icon}</span>
                <span className={styles.shortcutLabel}>{sc.label}</span>
              </button>
            ))}
          </div>
        )}

        {openWindows.map((win, idx) => {
          const isActive =
            activeWindowId ? activeWindowId === win.id : idx === openWindows.length - 1;
          const delta = offsets[win.id] ?? { x: 0, y: 0 };
          const leftPct = win.defaultPos?.x ?? 5 + idx * 3;
          const topPct = win.defaultPos?.y ?? 4 + idx * 3;
          const widthPct = win.widthPct ?? 86;
          const heightPct = win.heightPct ?? 88;

          return (
            <section
              key={win.id}
              className={clsx(styles.window, isActive && styles.windowActive)}
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
                width: `${widthPct}%`,
                height: `${heightPct}%`,
                transform: `translate(${delta.x}px, ${delta.y}px)`,
                zIndex: isActive ? 30 : 10 + idx,
              }}
              aria-label={win.title}
              onPointerDown={() => onFocusWindow(win.id)}
            >
              <div
                className={styles.titleBar}
                onPointerDown={(e) => startDrag(win.id, e)}
              >
                <div className={styles.titleLeft}>
                  {win.icon && <span className={styles.winIcon}>{win.icon}</span>}
                  <span className={styles.winTitle}>{win.title}</span>
                </div>
                <div className={styles.winControls}>
                  {win.onClose && (
                    <>
                      <button
                        type="button"
                        className={styles.winCtrlBtn}
                        aria-label={`最小化 ${win.title}`}
                        onClick={win.onClose}
                      >
                        <Minus size={14} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className={clsx(styles.winCtrlBtn, styles.winCloseBtn)}
                        aria-label={`关闭 ${win.title}`}
                        onClick={win.onClose}
                      >
                        <X size={14} aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              </div>
              <div className={styles.windowBody}>{win.content}</div>
            </section>
          );
        })}

        {downloadPrompt && <div className={styles.downloadDock}>{downloadPrompt}</div>}

        {notifications.length > 0 && (
          <div className={styles.notifyStack} aria-live="polite">
            {notifications.map((n) => (
              <div key={n.id} className={styles.notifyCard} data-tone={n.tone || 'default'}>
                <div className={styles.notifyHead}>
                  <span className={styles.notifyApp}>{n.appName}</span>
                  {n.onDismiss && (
                    <button
                      type="button"
                      className={styles.notifyClose}
                      aria-label="关闭通知"
                      onClick={n.onDismiss}
                    >
                      <X size={13} aria-hidden="true" />
                    </button>
                  )}
                </div>
                <div className={styles.notifyTitle}>{n.title}</div>
                <div className={styles.notifyBody}>{n.body}</div>
                {n.actionLabel && n.onAction && (
                  <button
                    type="button"
                    className={styles.notifyAction}
                    onClick={n.onAction}
                  >
                    {n.actionLabel}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {overlay}
      </div>

      <footer className={styles.taskbar}>
        <div className={styles.taskLeft}>
          <span className={styles.startBtn} aria-hidden="true">
            <Monitor size={15} />
          </span>
          <div className={styles.taskTabs}>
            {windows.map((w) => (
              <button
                key={w.id}
                type="button"
                className={clsx(
                  styles.taskTab,
                  w.open && activeWindowId === w.id && styles.taskTabActive
                )}
                onClick={() => onFocusWindow(w.id)}
              >
                {w.icon && <span className={styles.taskTabIcon}>{w.icon}</span>}
                <span className={styles.taskTabText}>{w.title}</span>
              </button>
            ))}
          </div>
        </div>
        <div className={styles.taskClock}>{clock}</div>
      </footer>
    </div>
  );
}
