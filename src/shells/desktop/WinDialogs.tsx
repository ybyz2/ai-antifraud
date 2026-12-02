import { useEffect, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Clipboard,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Film,
  Home,
  Image as ImageIcon,
  Info,
  LayoutGrid,
  Monitor,
  MoreHorizontal,
  Music,
  PenLine,
  Plus,
  RotateCw,
  Scissors,
  Share2,
  Trash2,
} from 'lucide-react';
import { WindowControls } from './DesktopOS';
import { ExplorerIcon, FluentSearch, GlyphClose, ThisPcIcon, UacShield } from '../icons/AppIcons';
import styles from './WinDialogs.module.css';

/* ── Microsoft Defender SmartScreen ─────────────────────────── */

interface SmartScreenProps {
  appName: string;
  publisher: string;
  onMoreInfo?: () => void;
  onRunAnyway: () => void;
  onDontRun: () => void;
}

/** “Windows 已保护你的电脑” 蓝色拦截窗口：先只有“不运行”，点“更多信息”后才出现“仍要运行” */
export function SmartScreenDialog({ appName, publisher, onMoreInfo, onRunAnyway, onDontRun }: SmartScreenProps) {
  const [more, setMore] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDontRun();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDontRun]);

  return (
    <div className={styles.center}>
      <motion.div
        className={styles.smartscreen}
        role="dialog"
        aria-label="Windows 已保护你的电脑"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.18, ease: [0, 0, 0, 1] }}
      >
        <button type="button" className={styles.ssClose} onClick={onDontRun} aria-label="关闭">
          <GlyphClose />
        </button>
        <h2>Windows 已保护你的电脑</h2>
        <p>Microsoft Defender SmartScreen 阻止了无法识别的应用启动。运行此应用可能会导致你的电脑存在风险。</p>
        {!more ? (
          <button
            type="button"
            className={styles.ssLink}
            onClick={() => {
              setMore(true);
              onMoreInfo?.();
            }}
          >
            更多信息
          </button>
        ) : (
          <motion.dl className={styles.ssInfo} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
            <dt>应用:</dt>
            <dd>{appName}</dd>
            <dt>发布者:</dt>
            <dd>{publisher}</dd>
          </motion.dl>
        )}
        <div className={styles.ssBtns}>
          {more && (
            <button type="button" className={styles.ssBtnGhost} onClick={onRunAnyway}>
              仍要运行
            </button>
          )}
          <button type="button" className={styles.ssBtn} onClick={onDontRun}>
            不运行
          </button>
        </div>
      </motion.div>
    </div>
  );
}

/* ── 用户账户控制 UAC ─────────────────────────── */

interface UacProps {
  programName: string;
  publisher: string;
  verified: boolean;
  fileOrigin?: string;
  icon?: ReactNode;
  onMoreDetails?: () => void;
  onYes: () => void;
  onNo: () => void;
}

/** 安全桌面变暗 + Windows 11 新版 UAC 对话框 */
export function UacDialog({ programName, publisher, verified, fileOrigin = '此计算机上的硬盘驱动器', icon, onMoreDetails, onYes, onNo }: UacProps) {
  const [details, setDetails] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onNo();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onNo]);

  return (
    <motion.div className={styles.secureDesktop} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
      <motion.div
        className={styles.uac}
        data-verified={verified ? 'true' : 'false'}
        role="dialog"
        aria-label="用户账户控制"
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 30, delay: 0.12 }}
      >
        <div className={styles.uacHead}>
          <span className={styles.uacCaption}>
            <UacShield size={14} />
            用户账户控制
          </span>
          <h2>你要允许此应用对你的设备进行更改吗？</h2>
        </div>
        <div className={styles.uacBody}>
          <div className={styles.uacApp}>
            <span className={styles.uacAppIcon}>{icon ?? <UacShield size={30} />}</span>
            <strong>{programName}</strong>
          </div>
          <dl className={styles.uacMeta}>
            <dt>{verified ? '已验证的发布者:' : '发布者:'}</dt>
            <dd>{publisher}</dd>
            <dt>文件源:</dt>
            <dd>{fileOrigin}</dd>
          </dl>
          {details ? (
            <div className={styles.uacDetails}>
              <span>程序位置:</span>
              <code>&quot;C:\Users\Lin\Downloads\{programName}&quot;</code>
              <span>证书颁发者:</span>
              <code>{publisher}（申请于 3 天前）</code>
            </div>
          ) : (
            <button
              type="button"
              className={styles.uacLink}
              onClick={() => {
                setDetails(true);
                onMoreDetails?.();
              }}
            >
              显示更多详细信息
            </button>
          )}
        </div>
        <div className={styles.uacBtns}>
          <button type="button" className={styles.uacYes} onClick={onYes}>
            是
          </button>
          <button type="button" className={styles.uacNo} onClick={onNo} autoFocus>
            否
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── 文件资源管理器 ─────────────────────────── */

export interface ExplorerItem {
  id: string;
  name: string;
  icon: ReactNode;
  modified: string;
  type: string;
  size: string;
  group?: string;
}

interface ExplorerProps {
  folder: string;
  items: ExplorerItem[];
  emptyText?: string;
  onOpen: (item: ExplorerItem) => void;
  onProperties?: (item: ExplorerItem) => void;
  onDelete?: (item: ExplorerItem) => void;
  /** 右键菜单首项，比如安装包的“安装” */
  primaryVerb?: string;
  children?: ReactNode;
  status?: string;
}

const NAV: Array<{ id: string; label: string; icon: ReactNode; pinned?: boolean }> = [
  { id: 'home', label: '主文件夹', icon: <Home size={15} color="#c27c0e" /> },
  { id: 'gallery', label: '图库', icon: <ImageIcon size={15} color="#3a8ee6" /> },
  { id: 'desk', label: '桌面', icon: <Monitor size={15} color="#3a8ee6" />, pinned: true },
  { id: 'dl', label: '下载', icon: <Download size={15} color="#1aa260" />, pinned: true },
  { id: 'doc', label: '文档', icon: <FileText size={15} color="#3a8ee6" />, pinned: true },
  { id: 'pic', label: '图片', icon: <ImageIcon size={15} color="#3a8ee6" />, pinned: true },
  { id: 'music', label: '音乐', icon: <Music size={15} color="#e8590c" />, pinned: true },
  { id: 'video', label: '视频', icon: <Film size={15} color="#8b5cf6" />, pinned: true },
];

/** Windows 11 文件资源管理器（标签页、命令栏、导航窗格、详细信息视图） */
export function Win11Explorer({ folder, items, emptyText = '此文件夹为空。', onOpen, onProperties, onDelete, primaryVerb = '打开', children, status }: ExplorerProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number; item: ExplorerItem } | null>(null);
  const sel = items.find((i) => i.id === selected) ?? null;

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menu]);

  return (
    <div
      className={styles.explorer}
      onClick={() => setMenu(null)}
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing || e.keyCode === 229) return;
        if (!sel) return;
        if (e.altKey && e.key === 'Enter' && onProperties) {
          e.preventDefault();
          setMenu(null);
          onProperties(sel);
        } else if (e.key === 'Enter' && !e.altKey && !e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          setMenu(null);
          onOpen(sel);
        } else if (e.key === 'Delete' && onDelete) {
          e.preventDefault();
          setMenu(null);
          onDelete(sel);
        }
      }}
    >
      <div className={styles.exTabs}>
        <div className={styles.exTab}>
          <Download size={14} color="#1aa260" />
          <span>{folder}</span>
          <GlyphClose size={8} />
        </div>
        <span className={styles.exNewTab}>
          <Plus size={14} />
        </span>
        <span className={styles.exDrag} />
        <WindowControls />
      </div>

      <div className={styles.exNav}>
        <span className={styles.exNavBtns}>
          <ArrowLeft size={15} />
          <ArrowRight size={15} />
          <ArrowUp size={15} />
          <RotateCw size={14} />
        </span>
        <div className={styles.exAddr}>
          <Monitor size={14} color="#3a8ee6" />
          <ChevronRight size={12} />
          <span>此电脑</span>
          <ChevronRight size={12} />
          <strong>{folder}</strong>
        </div>
        <div className={styles.exSearch}>
          在 {folder} 中搜索
          <FluentSearch size={13} />
        </div>
      </div>

      <div className={styles.exCmd}>
        <span className={styles.exNew}>
          <Plus size={15} color="#005fb8" />
          新建
          <ChevronDown size={12} />
        </span>
        <i className={styles.exSep} />
        <span className={styles.exCmdIcons}>
          <Scissors size={15} />
          <Copy size={15} />
          <Clipboard size={15} />
          <PenLine size={15} />
          <Share2 size={15} />
          <button
            type="button"
            disabled={!sel || !onDelete}
            onClick={(e) => {
              e.stopPropagation();
              if (sel && onDelete) onDelete(sel);
            }}
            aria-label="删除"
            title="删除"
          >
            <Trash2 size={15} />
          </button>
        </span>
        <i className={styles.exSep} />
        <span className={styles.exCmdText}>
          <ArrowDownUp size={14} />
          排序
          <ChevronDown size={12} />
        </span>
        <span className={styles.exCmdText}>
          <LayoutGrid size={14} />
          查看
          <ChevronDown size={12} />
        </span>
        <span className={styles.exCmdText}>
          <MoreHorizontal size={15} />
        </span>
        <span className={styles.exDetails}>详细信息</span>
      </div>

      <div className={styles.exMain}>
        <nav className={styles.exPane} aria-label="导航窗格">
          {NAV.map((n) => (
            <span key={n.id} className={styles.exPaneItem} data-active={n.id === 'dl' ? 'true' : 'false'}>
              {n.icon}
              {n.label}
            </span>
          ))}
          <hr />
          <span className={styles.exPaneItem}>
            <ThisPcIcon size={16} />
            此电脑
          </span>
          <span className={styles.exPaneItem}>
            <ExplorerIcon size={16} />
            网络
          </span>
        </nav>

        <div className={styles.exContent}>
          <div className={styles.exHeadRow}>
            <span>名称</span>
            <span>修改日期</span>
            <span>类型</span>
            <span>大小</span>
          </div>
          {items.length === 0 ? (
            <div className={styles.exEmpty}>{emptyText}</div>
          ) : (
            <>
              <div className={styles.exGroup}>
                <ChevronDown size={12} />
                {items[0].group ?? '今天'}
              </div>
              {items.map((it) => (
                <button
                  key={it.id}
                  type="button"
                  className={styles.exRow}
                  data-selected={selected === it.id ? 'true' : 'false'}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelected(it.id);
                    setMenu(null);
                  }}
                  onDoubleClick={() => onOpen(it)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelected(it.id);
                    const host = (e.currentTarget.closest(`.${styles.explorer}`) as HTMLElement).getBoundingClientRect();
                    const menuW = 252;
                    const menuH = 204;
                    const x = Math.max(8, Math.min(e.clientX - host.left, Math.max(8, host.width - menuW)));
                    const y = Math.max(8, Math.min(e.clientY - host.top, Math.max(8, host.height - menuH)));
                    setMenu({ x, y, item: it });
                  }}
                >
                  <span className={styles.exName}>
                    {it.icon}
                    {it.name}
                  </span>
                  <span>{it.modified}</span>
                  <span>{it.type}</span>
                  <span className={styles.exSize}>{it.size}</span>
                </button>
              ))}
              <p className={styles.exHint}>双击打开，右键查看更多操作</p>
            </>
          )}
          {children}
        </div>
      </div>

      <div className={styles.exStatus}>
        <span>{status ?? `${items.length} 个项目`}</span>
        {sel && <span>选中 1 个项目 {sel.size}</span>}
      </div>

      {menu && (
        <motion.div
          className={styles.exMenu}
          role="menu"
          style={{ left: menu.x, top: menu.y }}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={styles.exMenuIcons}>
            <button type="button" title="剪切" aria-label="剪切" onClick={() => setMenu(null)}>
              <Scissors size={15} />
            </button>
            <button type="button" title="复制" aria-label="复制" onClick={() => setMenu(null)}>
              <Copy size={15} />
            </button>
            <button type="button" title="重命名" aria-label="重命名" onClick={() => setMenu(null)}>
              <PenLine size={15} />
            </button>
            <button type="button" title="共享" aria-label="共享" onClick={() => setMenu(null)}>
              <Share2 size={15} />
            </button>
            {onDelete && (
              <button
                type="button"
                className={styles.exMenuDel}
                title="删除"
                onClick={() => {
                  setMenu(null);
                  onDelete(menu.item);
                }}
                aria-label="删除"
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenu(null);
              onOpen(menu.item);
            }}
          >
            <ExternalLink size={15} className={styles.exMenuIcon} />
            <strong>{primaryVerb}</strong>
            <kbd>Enter</kbd>
          </button>
          {onProperties && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenu(null);
                onProperties(menu.item);
              }}
            >
              <Info size={15} className={styles.exMenuIcon} />
              <span>属性</span>
              <kbd>Alt+Enter</kbd>
            </button>
          )}
          <hr />
          <button type="button" role="menuitem" onClick={() => setMenu(null)}>
            <MoreHorizontal size={15} className={styles.exMenuIcon} />
            <span>显示更多选项</span>
            <kbd>Shift+F10</kbd>
          </button>
        </motion.div>
      )}
    </div>
  );
}

/* ── 经典属性对话框 ─────────────────────────── */

export interface PropertySheetTab {
  id: string;
  label: string;
  content: ReactNode;
}

export function PropertySheet({ title, tabs, initialTab, onClose, onTab }: { title: string; tabs: PropertySheetTab[]; initialTab?: string; onClose: () => void; onTab?: (id: string) => void }) {
  const [tab, setTab] = useState(initialTab ?? tabs[0]?.id);
  const current = tabs.find((t) => t.id === tab) ?? tabs[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className={styles.center}>
      <motion.div
        className={styles.props}
        role="dialog"
        aria-label={title}
        initial={{ opacity: 0, scale: 0.95, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      >
        <header className={styles.propsBar}>
          <span>{title}</span>
          <button type="button" onClick={onClose} aria-label="关闭属性">
            <GlyphClose />
          </button>
        </header>
        <div className={styles.propsTabs} role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={t.id === current?.id}
              data-active={t.id === current?.id ? 'true' : 'false'}
              onClick={() => {
                setTab(t.id);
                onTab?.(t.id);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className={styles.propsBody}>{current?.content}</div>
        <footer className={styles.propsFoot}>
          <button type="button" className={styles.propsOk} onClick={onClose}>
            确定
          </button>
          <button type="button" onClick={onClose}>
            取消
          </button>
          <button type="button" disabled>
            应用(A)
          </button>
        </footer>
      </motion.div>
    </div>
  );
}
