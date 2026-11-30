import type { ReactNode } from 'react';
import { BatteryFull, Minus, Shield, ShieldAlert, Square, Volume2, Wifi, X } from 'lucide-react';
import styles from './DesktopOS.module.css';

export interface DesktopShortcut {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: number;
  onOpen: () => void;
}

export interface DesktopWindowConfig {
  id: string;
  title: string;
  icon: ReactNode;
  open: boolean;
  widthPct?: number;
  heightPct?: number;
  offsetX?: number;
  offsetY?: number;
  onClose: () => void;
  content: ReactNode;
}

export interface DesktopNotification {
  id: string;
  appName: string;
  title: string;
  body: string;
  tone?: 'normal' | 'warn' | 'danger';
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
}

interface DesktopOSProps {
  wallpaper?: string;
  clock?: string;
  defenderProtected?: boolean;
  onClickDefender?: () => void;
  shortcuts: DesktopShortcut[];
  windows: DesktopWindowConfig[];
  activeWindowId: string | null;
  onFocusWindow: (id: string) => void;
  notifications?: DesktopNotification[];
  screenShareBorder?: boolean;
  screenShareBar?: ReactNode;
  bottomRightSlot?: ReactNode;
  overlay?: ReactNode;
}

export function DesktopOS({
  wallpaper,
  clock = '21:28',
  defenderProtected = true,
  onClickDefender,
  shortcuts,
  windows,
  activeWindowId,
  onFocusWindow,
  notifications = [],
  screenShareBorder = false,
  screenShareBar,
  bottomRightSlot,
  overlay,
}: DesktopOSProps) {
  const openWindows = windows.filter((w) => w.open);

  return (
    <div
      className={styles.desktop}
      data-sharing={screenShareBorder ? 'true' : undefined}
      style={
        wallpaper
          ? { backgroundImage: `url(./${wallpaper.replace(/^\/+/, '')})` }
          : undefined
      }
    >
      {screenShareBar && <div className={styles.shareBar}>{screenShareBar}</div>}

      {/* Desktop Shortcuts */}
      <div className={styles.shortcutRail}>
        {shortcuts.map((sc) => (
          <button
            key={sc.id}
            type="button"
            className={styles.shortcut}
            onClick={sc.onOpen}
          >
            <span className={styles.shortcutIcon}>
              {sc.icon}
              {sc.badge ? <span className={styles.badge}>{sc.badge}</span> : null}
            </span>
            <span className={styles.shortcutLabel}>{sc.label}</span>
          </button>
        ))}
      </div>

      {/* Windows Layer */}
      <div className={styles.windowLayer}>
        {openWindows.map((win, idx) => {
          const isActive = win.id === activeWindowId;
          return (
            <section
              key={win.id}
              className={styles.window}
              data-active={isActive ? 'true' : 'false'}
              style={{
                width: `${win.widthPct ?? 88}%`,
                height: `${win.heightPct ?? 90}%`,
                left: `${win.offsetX ?? 7 + idx * 2.5}%`,
                top: `${win.offsetY ?? 3.5 + idx * 2}%`,
                zIndex: isActive ? 20 : 10 + idx,
              }}
              onPointerDown={() => {
                if (!isActive) onFocusWindow(win.id);
              }}
              aria-label={win.title}
            >
              <header className={styles.titleBar}>
                <div className={styles.titleLeft}>
                  <span className={styles.titleIcon}>{win.icon}</span>
                  <span className={styles.titleText}>{win.title}</span>
                </div>
                <div className={styles.winControls}>
                  <button
                    type="button"
                    className={styles.winBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      win.onClose();
                    }}
                    aria-label={`最小化 ${win.title}`}
                  >
                    <Minus size={13} />
                  </button>
                  <span className={styles.winBtnStatic} aria-hidden="true">
                    <Square size={10} />
                  </span>
                  <button
                    type="button"
                    className={`${styles.winBtn} ${styles.winBtnClose}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      win.onClose();
                    }}
                    aria-label={`关闭 ${win.title}`}
                  >
                    <X size={13} />
                  </button>
                </div>
              </header>
              <div className={styles.winBody}>{win.content}</div>
            </section>
          );
        })}
      </div>

      {/* System Notifications */}
      {notifications.length > 0 && (
        <div className={styles.toastStack} aria-live="polite">
          {notifications.map((n) => (
            <div key={n.id} className={styles.toast} data-tone={n.tone ?? 'normal'}>
              <div className={styles.toastHead}>
                <span className={styles.toastApp}>{n.appName}</span>
                {n.onDismiss && (
                  <button
                    type="button"
                    className={styles.toastClose}
                    onClick={n.onDismiss}
                    aria-label="关闭通知"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
              <div className={styles.toastTitle}>{n.title}</div>
              <div className={styles.toastBody}>{n.body}</div>
              {n.actionLabel && n.onAction && (
                <button
                  type="button"
                  className={styles.toastAction}
                  onClick={n.onAction}
                >
                  {n.actionLabel}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {bottomRightSlot && <div className={styles.bottomRightSlot}>{bottomRightSlot}</div>}

      {/* Authentic Windows 11 Frosted Taskbar */}
      <footer className={styles.taskbar}>
        <div className={styles.taskbarLeft} aria-hidden="true" />
        <div className={styles.taskbarApps}>
          <span className={styles.winStartIcon} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          {windows.map((w) => {
            const active = w.open && w.id === activeWindowId;
            return (
              <button
                key={w.id}
                type="button"
                className={styles.taskBtn}
                data-open={w.open ? 'true' : 'false'}
                data-active={active ? 'true' : 'false'}
                onClick={() => onFocusWindow(w.id)}
              >
                {w.icon}
                <span>{w.title.split('—')[0].trim()}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.taskbarTray}>
          {onClickDefender && (
            <button
              type="button"
              className={styles.defenderTrayBtn}
              data-protected={defenderProtected ? 'true' : 'false'}
              onClick={onClickDefender}
              title={
                defenderProtected
                  ? 'Windows 安全中心 · 实时保护已开启'
                  : 'Windows 安全中心 · 实时保护已关闭！'
              }
            >
              {defenderProtected ? <Shield size={14} /> : <ShieldAlert size={14} />}
            </button>
          )}
          <span className={styles.trayIcons} aria-hidden="true">
            <Wifi size={13} />
            <Volume2 size={13} />
            <BatteryFull size={15} />
          </span>
          <div className={styles.winClock}>
            <span>{clock}</span>
            <small>2026/11/30</small>
          </div>
        </div>
      </footer>

      {overlay}
    </div>
  );
}
