import { useEffect, useState, type ReactNode, type MouseEvent as ReactMouseEvent } from 'react';
import { BatteryFull, FileText, Minus, Square, Trash2, Volume2, VolumeX, Wifi, X } from 'lucide-react';
import { useProgressStore } from '../../core/progress/store';
import { syncAudioMuteState } from '../../core/audio/audioManager';
import { fx, unlockAudio } from '../../core/audio/sfx';
import { fun } from '../../core/fun/store';
import { haptic } from '../../core/fun/feedback';
import { useTapEgg } from '../../ui/useTapEgg';
import { MiniAppWindow, StartMenu, type MiniAppId } from './DesktopExtras';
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
  shortcuts: DesktopShortcut[];
  windows: DesktopWindowConfig[];
  activeWindowId: string | null;
  onFocusWindow: (id: string) => void;
  notifications?: DesktopNotification[];
  screenShareBorder?: boolean;
  screenShareBar?: ReactNode;
  overlay?: ReactNode;
}

export function DesktopOS({
  wallpaper,
  clock = '21:28',
  shortcuts,
  windows,
  activeWindowId,
  onFocusWindow,
  notifications = [],
  screenShareBorder = false,
  screenShareBar,
  overlay,
}: DesktopOSProps) {
  const openWindows = windows.filter((w) => w.open);
  const muted = useProgressStore((s) => s.muted);
  const toggleMuted = useProgressStore((s) => s.toggleMuted);

  const [startOpen, setStartOpen] = useState(false);
  const [miniApps, setMiniApps] = useState<MiniAppId[]>([]);
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number } | null>(null);
  const [blankDocs, setBlankDocs] = useState(0);
  const [wiggle, setWiggle] = useState(0);
  const [hue, setHue] = useState(0);
  const [powerFlash, setPowerFlash] = useState(false);

  useEffect(() => {
    if (!startOpen && !ctxMenu) return;
    const close = () => {
      setStartOpen(false);
      setCtxMenu(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('pointerdown', close);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', close);
      window.removeEventListener('keydown', onKey);
    };
  }, [startOpen, ctxMenu]);

  const openMini = (app: MiniAppId) => {
    unlockAudio();
    fx.pop();
    setStartOpen(false);
    setCtxMenu(null);
    if (app === 'notepad') fun.unlock('notepad');
    if (app === 'recycle') fun.unlock('recycle');
    setMiniApps((prev) => [...prev.filter((a) => a !== app), app].slice(-3));
  };

  const closeMini = (app: MiniAppId) => {
    fx.tick();
    setMiniApps((prev) => prev.filter((a) => a !== app));
  };

  const wallTap = useTapEgg({
    threshold: 7,
    tick: false,
    onTrigger: () => {
      fx.glitch();
      fun.whisper('壁纸不会骗你，但弹窗会。');
    },
  });

  const onDesktopContext = (e: ReactMouseEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    if (t.closest('section, footer, button, input, textarea')) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    fx.tick();
    setStartOpen(false);
    setCtxMenu({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      className={styles.desktop}
      data-sharing={screenShareBorder ? 'true' : undefined}
      onContextMenu={onDesktopContext}
      onClick={(e) => {
        if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.desk === 'bg') wallTap();
      }}
    >
      <div
        className={styles.wallpaperLayer}
        data-desk="bg"
        aria-hidden="true"
        style={{
          ...(wallpaper ? { backgroundImage: `url(./${wallpaper.replace(/^\/+/, '')})` } : {}),
          ...(hue ? { filter: `hue-rotate(${hue}deg) saturate(1.2)` } : {}),
        }}
      />
      {screenShareBar && <div className={styles.shareBar}>{screenShareBar}</div>}

      <div className={styles.shortcutRail} key={`rail-${wiggle}`} data-wiggle={wiggle > 0 ? 'true' : 'false'}>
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
        <span className={styles.railDivider} aria-hidden="true" />
        <button type="button" className={styles.shortcut} onClick={() => openMini('recycle')}>
          <span className={styles.shortcutIcon}>
            <Trash2 size={18} />
          </span>
          <span className={styles.shortcutLabel}>回收站</span>
        </button>
        <button type="button" className={styles.shortcut} onClick={() => openMini('notepad')}>
          <span className={styles.shortcutIcon}>
            <FileText size={18} />
          </span>
          <span className={styles.shortcutLabel}>反诈备忘录.txt</span>
        </button>
        {Array.from({ length: blankDocs }).map((_, i) => (
          <button key={i} type="button" className={styles.shortcut} onClick={() => openMini('blank')}>
            <span className={styles.shortcutIcon}>
              <FileText size={18} />
            </span>
            <span className={styles.shortcutLabel}>新建文本文档{i ? ` (${i + 1})` : ''}.txt</span>
          </button>
        ))}
      </div>

      <div className={styles.windowLayer} data-desk="bg">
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

      {miniApps.length > 0 && (
        <div className={styles.miniLayer}>
          {miniApps.map((app, i) => (
            <div key={app} className={styles.miniSlot} style={{ zIndex: 30 + i, ['--i' as string]: i }}>
              <MiniAppWindow app={app} onClose={() => closeMini(app)} />
            </div>
          ))}
        </div>
      )}

      {startOpen && (
        <StartMenu
          onOpen={openMini}
          onPower={() => {
            setStartOpen(false);
            setPowerFlash(true);
            fx.glitch();
            haptic(30);
            window.setTimeout(() => setPowerFlash(false), 900);
            fun.whisper('关机也没用，骗子不下班。还是把这局打完吧。');
          }}
        />
      )}

      {ctxMenu && (
        <div
          className={styles.ctxMenu}
          style={{ left: ctxMenu.x, top: ctxMenu.y }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => {
              setCtxMenu(null);
              setWiggle((w) => w + 1);
              fx.whoosh();
            }}
          >
            刷新
          </button>
          <button
            type="button"
            onClick={() => {
              setCtxMenu(null);
              fx.pop();
              setBlankDocs((n) => Math.min(3, n + 1));
              if (blankDocs >= 2) fun.whisper('桌面已经够乱了。');
            }}
          >
            新建文本文档
          </button>
          <button
            type="button"
            onClick={() => {
              setCtxMenu(null);
              fx.tick();
              setHue((h) => (h + 70) % 360);
            }}
          >
            个性化
          </button>
          <button type="button" onClick={() => openMini('settings')}>
            显示设置
          </button>
        </div>
      )}

      {powerFlash && <div className={styles.powerFlash} data-strobe aria-hidden="true" />}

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

      <footer className={styles.taskbar}>
        <div className={styles.taskbarLeft} aria-hidden="true" />
        <div className={styles.taskbarApps}>
          <button
            type="button"
            className={styles.winStartIcon}
            data-open={startOpen ? 'true' : 'false'}
            aria-label="开始"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => {
              unlockAudio();
              fx.tick();
              setCtxMenu(null);
              setStartOpen((v) => {
                if (!v) fun.unlock('start-menu');
                return !v;
              });
            }}
          >
            <i />
            <i />
            <i />
            <i />
          </button>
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
          <span className={styles.trayIcons}>
            <button type="button" aria-label="网络" onClick={() => openMini('wifi')}>
              <Wifi size={13} />
            </button>
            <button
              type="button"
              aria-label={muted ? '打开声音' : '静音'}
              onClick={() => {
                unlockAudio();
                toggleMuted();
                syncAudioMuteState(!muted);
                if (muted) window.setTimeout(() => fx.tick(), 30);
              }}
            >
              {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
            <button
              type="button"
              aria-label="电池"
              onClick={() => {
                fx.tick();
                fun.whisper('电量 64%，警惕性请保持 100%。');
              }}
            >
              <BatteryFull size={15} />
            </button>
          </span>
          <button type="button" className={styles.winClock} onClick={() => openMini('calendar')} aria-label="日历">
            <span>{clock}</span>
            <small>2026/11/30</small>
          </button>
        </div>
      </footer>

      {overlay}
    </div>
  );
}
