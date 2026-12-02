import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronRight,
  FilePlus2,
  LayoutGrid,
  Monitor,
  MoreHorizontal,
  Palette,
  RotateCw,
} from 'lucide-react';
import { useProgressStore } from '../../core/progress/store';
import { fx, unlockAudio } from '../../core/audio/sfx';
import { fun } from '../../core/fun/store';
import { haptic } from '../../core/fun/feedback';
import { useTimers } from '../../core/hooks/useTimers';
import { resolveAssetUrl } from '../../core/utils/assets';
import { useTapEgg } from '../../ui/useTapEgg';
import { MiniAppIcon, MiniAppWindow, StartMenu } from './DesktopExtras';
import {
  INITIAL_RECYCLE_FILES,
  MINI_APP_TITLES,
  type MiniAppId,
  type RecycleFileItem,
} from './miniApps';
import {
  EdgeIcon,
  FluentSearch,
  GlyphBattery,
  GlyphBell,
  GlyphChevronUp,
  GlyphClose,
  GlyphMaximize,
  GlyphMinimize,
  GlyphVolume,
  GlyphWifi,
  NotepadIcon,
  RecycleIcon,
  TaskViewIcon,
  WeatherCloudy,
  WinLogo,
} from '../icons/AppIcons';
import styles from './DesktopOS.module.css';

export interface DesktopShortcut {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: number;
  windowId?: string;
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
  /** 应用自绘标题栏（如 Edge 的标签栏），窗口控制按钮通过 WindowControls 放进去 */
  frameless?: boolean;
  /** 标题栏底色：mica 为默认浅灰，dark 用于会议等深色应用 */
  theme?: 'mica' | 'dark' | 'white';
  onClose: () => void;
  content: ReactNode;
}

export interface DesktopNotification {
  id: string;
  appName: string;
  appIcon?: ReactNode;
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
  date?: string;
  shortcuts: DesktopShortcut[];
  windows: DesktopWindowConfig[];
  activeWindowId: string | null;
  onFocusWindow: (id: string) => void;
  /** 关卡内用户删除并移入回收站的额外文件 */
  extraRecycleFiles?: RecycleFileItem[];
  notifications?: DesktopNotification[];
  screenShareBorder?: boolean;
  screenShareBar?: ReactNode;
  overlay?: ReactNode;
}

interface WinCtx {
  title: string;
  active: boolean;
  dark: boolean;
  onMinimize: () => void;
  onClose: () => void;
}

const WindowCtx = createContext<WinCtx | null>(null);

/** Windows 11 标题栏右侧的最小化 / 最大化 / 关闭按钮（46×32，关闭悬停 #C42B1C） */
export function WindowControls({ className }: { className?: string }) {
  const ctx = useContext(WindowCtx);
  if (!ctx) return null;
  return (
    <div className={`${styles.winControls} ${className ?? ''}`} data-dark={ctx.dark ? 'true' : 'false'}>
      <button
        type="button"
        className={styles.winBtn}
        onClick={(e) => {
          e.stopPropagation();
          ctx.onMinimize();
        }}
        aria-label={`最小化 ${ctx.title}`}
      >
        <GlyphMinimize />
      </button>
      <span className={styles.winBtn} aria-hidden="true">
        <GlyphMaximize />
      </span>
      <button
        type="button"
        className={`${styles.winBtn} ${styles.winBtnClose}`}
        onClick={(e) => {
          e.stopPropagation();
          ctx.onClose();
        }}
        aria-label={`关闭 ${ctx.title}`}
      >
        <GlyphClose />
      </button>
    </div>
  );
}

function TaskIcon({
  label,
  open,
  active,
  onClick,
  children,
  badge,
  anchor,
}: {
  label: string;
  open?: boolean;
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
  badge?: number;
  anchor?: boolean;
}) {
  return (
    <button
      type="button"
      data-popup-anchor={anchor ? 'true' : undefined}
      className={styles.taskBtn}
      data-open={open ? 'true' : 'false'}
      data-active={active ? 'true' : 'false'}
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      <span className={styles.taskGlyph}>{children}</span>
      {badge ? <span className={styles.taskBadge}>{badge}</span> : null}
      <i className={styles.taskPip} aria-hidden="true" />
    </button>
  );
}

export function DesktopOS({
  wallpaper,
  clock = '21:28',
  date = '2026/11/30',
  shortcuts,
  windows,
  activeWindowId,
  onFocusWindow,
  extraRecycleFiles,
  notifications = [],
  screenShareBorder = false,
  screenShareBar,
  overlay,
}: DesktopOSProps) {
  const muted = useProgressStore((s) => s.muted);
  const toggleMuted = useProgressStore((s) => s.toggleMuted);
  const { schedule } = useTimers();

  const [startOpen, setStartOpen] = useState(false);
  const [minimized, setMinimized] = useState<Record<string, boolean>>({});
  const [miniState, setMiniState] = useState<{ open: MiniAppId[]; order: MiniAppId[] }>({
    open: [],
    order: [],
  });
  const miniApps = miniState.open;
  const miniOrder = miniState.order;
  const [removedRecycleIds, setRemovedRecycleIds] = useState<string[]>([]);
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number } | null>(null);
  const [blankDocs, setBlankDocs] = useState(0);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [wiggle, setWiggle] = useState(0);
  const [hue, setHue] = useState(0);
  const [powerFlash, setPowerFlash] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);

  const prevActiveWinRef = useRef<string | null>(activeWindowId);

  // 持久化的回收站内容：单条删除或清空后，关闭再打开仍保持已删状态
  const recycleFiles = useMemo(() => {
    const removed = new Set(removedRecycleIds);
    const merged = [...(extraRecycleFiles ?? []), ...INITIAL_RECYCLE_FILES];
    return merged.filter((f) => !removed.has(f.id));
  }, [extraRecycleFiles, removedRecycleIds]);

  const recycleFull = recycleFiles.length > 0;

  // 当外部切换焦点到某个已最小化的窗口（如点击下载通知“在文件夹中显示”），自动取消最小化
  useEffect(() => {
    if (activeWindowId && activeWindowId !== prevActiveWinRef.current) {
      setMinimized((prev) => (prev[activeWindowId] ? { ...prev, [activeWindowId]: false } : prev));
    }
    prevActiveWinRef.current = activeWindowId;
  }, [activeWindowId]);

  const openWindows = windows.filter((w) => w.open && !minimized[w.id]);

  useEffect(() => {
    if (!startOpen && !ctxMenu && !quickOpen) return;
    const close = () => {
      setStartOpen(false);
      setCtxMenu(null);
      setQuickOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement | null)?.closest('[data-popup-anchor]')) return;
      close();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [startOpen, ctxMenu, quickOpen]);

  const focusWindow = (id: string) => {
    setMinimized((m) => (m[id] ? { ...m, [id]: false } : m));
    onFocusWindow(id);
  };

  const openMini = (app: MiniAppId) => {
    unlockAudio();
    fx.pop();
    setStartOpen(false);
    setCtxMenu(null);
    setQuickOpen(false);
    if (app === 'notepad') fun.unlock('notepad');
    if (app === 'recycle') fun.unlock('recycle');
    setMiniState((prev) => {
      const has = prev.open.includes(app);
      let nextOpen = has ? prev.open : [...prev.open, app];
      let evicted: MiniAppId | null = null;
      if (nextOpen.length > 3) {
        evicted = nextOpen[0] ?? null;
        nextOpen = nextOpen.slice(1);
      }
      const nextOrder = [...prev.order.filter((a) => a !== app && a !== evicted), app];
      return { open: nextOpen, order: nextOrder };
    });
  };

  const focusMini = (app: MiniAppId) => {
    setMiniState((prev) => {
      if (prev.order.at(-1) === app) return prev;
      return {
        open: prev.open,
        order: [...prev.order.filter((a) => a !== app), app],
      };
    });
  };

  const closeMini = (app: MiniAppId) => {
    fx.tick();
    setMiniState((prev) => ({
      open: prev.open.filter((a) => a !== app),
      order: prev.order.filter((a) => a !== app),
    }));
  };

  const toggleMiniFromTaskbar = (app: MiniAppId) => {
    if (miniApps.includes(app) && miniOrder.at(-1) === app) {
      closeMini(app);
    } else {
      openMini(app);
    }
  };

  const handleDeleteRecycleFile = (id: string) => {
    setRemovedRecycleIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleEmptyRecycle = () => {
    const ids = recycleFiles.map((f) => f.id);
    if (ids.length === 0) return;
    setRemovedRecycleIds((prev) => Array.from(new Set([...prev, ...ids])));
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
    const menuW = 228;
    const menuH = 264;
    const taskbarH = 48;
    const x = Math.max(8, Math.min(e.clientX - rect.left, Math.max(8, rect.width - menuW)));
    const y = Math.max(8, Math.min(e.clientY - rect.top, Math.max(8, rect.height - taskbarH - menuH)));
    fx.tick();
    setStartOpen(false);
    setQuickOpen(false);
    setCtxMenu({ x, y });
  };

  const handleLaunchPinned = (id: 'edge' | 'explorer' | 'wechat' | 'store'): boolean => {
    const target =
      id === 'edge'
        ? windows.find((w) => w.id === 'browser' || w.id === 'edge')
        : id === 'explorer'
          ? windows.find((w) => w.id === 'explorer')
          : undefined;
    if (!target) return false;
    setStartOpen(false);
    fx.pop();
    focusWindow(target.id);
    return true;
  };

  const desktopIcons: Array<{ id: string; label: string; icon: ReactNode; badge?: number; onOpen: () => void }> = [
    { id: 'recycle', label: '回收站', icon: <RecycleIcon size={40} full={recycleFull} />, onOpen: () => openMini('recycle') },
    ...shortcuts.map((s) => ({
      id: s.id,
      label: s.label,
      icon: s.icon,
      badge: s.badge,
      onOpen: () => {
        if (s.windowId) {
          setMinimized((prev) => (prev[s.windowId!] ? { ...prev, [s.windowId!]: false } : prev));
        } else {
          setMinimized({});
        }
        s.onOpen();
      },
    })),
    { id: 'notepad', label: '反诈备忘录.txt', icon: <NotepadIcon size={40} />, onOpen: () => openMini('notepad') },
    ...Array.from({ length: blankDocs }).map((_, i) => ({
      id: `blank-${i}`,
      label: `新建文本文档${i ? ` (${i + 1})` : ''}.txt`,
      icon: <NotepadIcon size={40} />,
      onOpen: () => openMini('blank'),
    })),
  ];

  const openTaskMiniApps = miniApps.filter((a) => a !== 'recycle');
  const topMini = miniOrder.at(-1) ?? miniApps.at(-1) ?? null;

  return (
    <div
      className={styles.desktop}
      data-sharing={screenShareBorder ? 'true' : undefined}
      onContextMenu={onDesktopContext}
      onClick={(e) => {
        const t = e.target as HTMLElement;
        if (e.target === e.currentTarget || t.dataset.desk === 'bg') {
          setSelectedIcon(null);
          wallTap();
        }
      }}
    >
      <div
        className={styles.wallpaperLayer}
        data-desk="bg"
        aria-hidden="true"
        style={{
          ...(wallpaper ? { backgroundImage: `url(${resolveAssetUrl(wallpaper)})` } : {}),
          ...(hue ? { filter: `hue-rotate(${hue}deg) saturate(1.2)` } : {}),
        }}
      />
      {screenShareBar && <div className={styles.shareBar}>{screenShareBar}</div>}

      <div className={styles.iconGrid} key={`grid-${wiggle}`} data-wiggle={wiggle > 0 ? 'true' : 'false'} data-desk="bg">
        {desktopIcons.map((sc, i) => (
          <button
            key={sc.id}
            type="button"
            className={styles.deskIcon}
            data-selected={selectedIcon === sc.id ? 'true' : 'false'}
            style={{ animationDelay: `${i * 40}ms` }}
            onClick={() => {
              if (selectedIcon === sc.id) {
                sc.onOpen();
              } else {
                fx.tick();
                setSelectedIcon(sc.id);
              }
            }}
            onDoubleClick={sc.onOpen}
            title="单击选中，再次单击或双击打开"
          >
            <span className={styles.deskGlyph}>
              {sc.icon}
              {sc.badge ? <span className={styles.badge}>{sc.badge}</span> : null}
            </span>
            <span className={styles.deskLabel}>{sc.label}</span>
          </button>
        ))}
      </div>

      <div className={styles.windowLayer} data-desk="bg">
        <AnimatePresence>
          {openWindows.map((win, idx) => {
            const isActive = win.id === activeWindowId;
            const theme = win.theme ?? 'mica';
            return (
              <motion.section
                key={win.id}
                className={styles.window}
                data-active={isActive ? 'true' : 'false'}
                data-theme={theme}
                initial={{ opacity: 0, scale: 0.94, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: 40, transition: { duration: 0.18, ease: [0.4, 0, 1, 1] } }}
                transition={{ type: 'spring', stiffness: 380, damping: 32, mass: 0.8 }}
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
                <WindowCtx.Provider
                  value={{
                    title: win.title,
                    active: isActive,
                    dark: theme === 'dark',
                    onMinimize: () => {
                      fx.tick();
                      setMinimized((m) => ({ ...m, [win.id]: true }));
                    },
                    onClose: () => {
                      setMinimized((m) => (m[win.id] ? { ...m, [win.id]: false } : m));
                      win.onClose();
                    },
                  }}
                >
                  {!win.frameless && (
                    <header className={styles.titleBar}>
                      <div className={styles.titleLeft}>
                        <span className={styles.titleIcon}>{win.icon}</span>
                        <span className={styles.titleText}>{win.title}</span>
                      </div>
                      <WindowControls />
                    </header>
                  )}
                  <div className={styles.winBody}>{win.content}</div>
                </WindowCtx.Provider>
              </motion.section>
            );
          })}
        </AnimatePresence>
      </div>

      {miniApps.length > 0 && (
        <div className={styles.miniLayer}>
          {miniApps.map((app, i) => {
            const zRank = miniOrder.indexOf(app);
            return (
              <div
                key={app}
                className={styles.miniSlot}
                data-app={app}
                style={{ zIndex: 30 + (zRank === -1 ? i : zRank), ['--i' as string]: i }}
              >
                <MiniAppWindow
                  app={app}
                  date={date}
                  recycleFiles={recycleFiles}
                  onDeleteRecycleFile={handleDeleteRecycleFile}
                  onEmptyRecycle={handleEmptyRecycle}
                  onFocus={() => focusMini(app)}
                  onClose={() => closeMini(app)}
                />
              </div>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {startOpen && (
          <StartMenu
            key="start"
            recycleFull={recycleFull}
            onOpen={openMini}
            onLaunchPinned={handleLaunchPinned}
            onPower={() => {
              setStartOpen(false);
              setPowerFlash(true);
              fx.glitch();
              haptic(30);
              schedule(() => setPowerFlash(false), 900, 'power-flash');
              fun.whisper('作业还没交完，先别关机。');
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {quickOpen && (
          <motion.div
            className={styles.quickPanel}
            data-popup-anchor="true"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className={styles.quickGrid}>
              <button type="button" data-on="true" onClick={() => openMini('wifi')}>
                <GlyphWifi />
                <span>JCU-Student</span>
              </button>
              <button type="button" data-on="false" onClick={() => fun.whisper('未连接蓝牙设备。')}>
                <span className={styles.btGlyph}>ᛒ</span>
                <span>蓝牙</span>
              </button>
              <button type="button" data-on="true" onClick={() => fun.whisper('专注时段已开启，仅接收重要通知。')}>
                <GlyphBell />
                <span>专注</span>
              </button>
            </div>
            <div className={styles.quickSlider}>
              <GlyphVolume muted={muted} />
              <span className={styles.quickTrack}>
                <i style={{ width: muted ? '0%' : '62%' }} />
              </span>
            </div>
            <div className={styles.quickFoot}>
              <GlyphBattery />
              <span>64%</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {ctxMenu && (
        <div
          className={styles.ctxMenu}
          role="menu"
          data-popup-anchor="true"
          style={{ left: ctxMenu.x, top: ctxMenu.y }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setCtxMenu(null);
              setWiggle((w) => w + 1);
              fx.whoosh();
            }}
          >
            <LayoutGrid size={15} className={styles.ctxIcon} />
            <span>查看</span>
            <ChevronRight size={13} className={styles.ctxMeta} />
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setCtxMenu(null);
              setWiggle((w) => w + 1);
              fx.whoosh();
            }}
          >
            <RotateCw size={15} className={styles.ctxIcon} />
            <span>刷新</span>
            <kbd>F5</kbd>
          </button>
          <hr />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setCtxMenu(null);
              fx.pop();
              setBlankDocs((n) => Math.min(3, n + 1));
              if (blankDocs >= 2) fun.whisper('桌面已经够乱了。');
            }}
          >
            <FilePlus2 size={15} className={styles.ctxIcon} />
            <span>新建文本文档</span>
          </button>
          <hr />
          <button type="button" role="menuitem" onClick={() => openMini('settings')}>
            <Monitor size={15} className={styles.ctxIcon} />
            <span>显示设置</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setCtxMenu(null);
              fx.tick();
              setHue((h) => (h + 70) % 360);
            }}
          >
            <Palette size={15} className={styles.ctxIcon} />
            <span>个性化</span>
          </button>
          <hr />
          <button type="button" role="menuitem" onClick={() => setCtxMenu(null)}>
            <MoreHorizontal size={15} className={styles.ctxIcon} />
            <span>显示更多选项</span>
            <kbd>Shift+F10</kbd>
          </button>
        </div>
      )}

      {powerFlash && <div className={styles.powerFlash} data-strobe aria-hidden="true" />}

      <div className={styles.toastStack} aria-live="polite">
        <AnimatePresence>
          {notifications.map((n) => (
            <motion.div
              key={n.id}
              className={styles.toast}
              data-tone={n.tone ?? 'normal'}
              initial={{ opacity: 0, x: 380 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 380, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              <div className={styles.toastHead}>
                <span className={styles.toastAppIcon}>{n.appIcon ?? <EdgeIcon size={14} />}</span>
                <span className={styles.toastApp}>{n.appName}</span>
                <span className={styles.toastDots} aria-hidden="true">
                  <MoreHorizontal size={14} />
                </span>
                {n.onDismiss && (
                  <button type="button" className={styles.toastClose} onClick={n.onDismiss} aria-label="关闭通知">
                    <GlyphClose size={9} />
                  </button>
                )}
              </div>
              <div className={styles.toastTitle}>{n.title}</div>
              <div className={styles.toastBody}>{n.body}</div>
              {n.actionLabel && n.onAction && (
                <button type="button" className={styles.toastAction} onClick={n.onAction}>
                  {n.actionLabel}
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <footer className={styles.taskbar}>
        <button
          type="button"
          className={styles.widgetBtn}
          onClick={() => {
            fx.tick();
            fun.whisper('16°C 多云，江城今日微风。');
          }}
          aria-label="小组件"
        >
          <WeatherCloudy size={24} />
          <span>
            <strong>16°C</strong>
            <small>多云</small>
          </span>
        </button>

        <div className={styles.taskbarCenter}>
          <TaskIcon
            label="开始"
            anchor
            active={startOpen}
            onClick={() => {
              unlockAudio();
              fx.tick();
              setCtxMenu(null);
              setQuickOpen(false);
              setStartOpen((v) => {
                if (!v) fun.unlock('start-menu');
                return !v;
              });
            }}
          >
            <WinLogo size={22} />
          </TaskIcon>
          <button
            type="button"
            className={styles.searchPill}
            data-popup-anchor="true"
            onClick={() => {
              unlockAudio();
              fx.tick();
              setStartOpen(true);
            }}
          >
            <FluentSearch size={15} />
            <span>搜索</span>
          </button>
          <TaskIcon label="任务视图" onClick={() => fun.whisper('当前桌面已打开活动窗口。')}>
            <TaskViewIcon size={22} />
          </TaskIcon>
          <TaskIcon
            label="回收站"
            open={miniApps.includes('recycle')}
            active={topMini === 'recycle'}
            onClick={() => toggleMiniFromTaskbar('recycle')}
          >
            <RecycleIcon size={24} full={recycleFull} />
          </TaskIcon>
          {windows.map((w) => (
            <TaskIcon
              key={w.id}
              label={w.title}
              open={w.open}
              active={w.open && !minimized[w.id] && w.id === activeWindowId}
              onClick={() => {
                if (w.open && !minimized[w.id] && w.id === activeWindowId) {
                  fx.tick();
                  setMinimized((m) => ({ ...m, [w.id]: true }));
                } else {
                  focusWindow(w.id);
                }
              }}
            >
              {w.icon}
            </TaskIcon>
          ))}
          {openTaskMiniApps.map((app) => (
            <TaskIcon
              key={`mini-${app}`}
              label={MINI_APP_TITLES[app]}
              open
              active={topMini === app}
              onClick={() => toggleMiniFromTaskbar(app)}
            >
              <MiniAppIcon app={app} size={22} recycleFull={recycleFull} />
            </TaskIcon>
          ))}
        </div>

        <div className={styles.taskbarTray}>
          <button type="button" className={styles.trayBtn} aria-label="显示隐藏的图标" onClick={() => fun.whisper('通知区域暂无折叠图标。')}>
            <GlyphChevronUp />
          </button>
          <button type="button" className={styles.trayBtn} aria-label="输入法" onClick={() => fx.tick()}>
            <span className={styles.ime}>中</span>
          </button>
          <button
            type="button"
            className={styles.trayCluster}
            aria-label="网络、音量与电池"
            data-popup-anchor="true"
            onClick={() => {
              unlockAudio();
              fx.tick();
              setStartOpen(false);
              setQuickOpen((v) => !v);
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              unlockAudio();
              toggleMuted();
            }}
          >
            <GlyphWifi />
            <GlyphVolume muted={muted} />
            <GlyphBattery />
          </button>
          <button type="button" className={styles.winClock} onClick={() => openMini('calendar')} aria-label="日历">
            <span>{clock}</span>
            <small>{date}</small>
          </button>
          <button type="button" className={styles.trayBtn} aria-label="通知" onClick={() => openMini('calendar')}>
            <GlyphBell />
          </button>
          <span className={styles.showDesktop} aria-hidden="true" />
        </div>
      </footer>

      {overlay}
    </div>
  );
}
