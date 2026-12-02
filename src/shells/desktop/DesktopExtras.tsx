import { useMemo, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { ChevronRight, FileText, Power, Trash2, Wifi, X } from 'lucide-react';
import {
  CalcIcon,
  CalendarIcon,
  EdgeIcon,
  ExplorerIcon,
  FluentSearch,
  GlyphClose,
  NotepadIcon,
  RecycleIcon,
  SettingsIcon,
  StoreIcon,
  WeChatIcon,
} from '../icons/AppIcons';
import { fun } from '../../core/fun/store';
import { tipForDay } from '../../core/fun/tips';
import { fx } from '../../core/audio/sfx';
import { haptic } from '../../core/fun/feedback';
import { useTimers } from '../../core/hooks/useTimers';
import { evaluateSimple } from './calc';
import { MINI_APP_TITLES, type MiniAppId, type RecycleFileItem } from './miniApps';
import styles from './DesktopExtras.module.css';

const NOTEPAD_TEXT = `反诈备忘录.txt

1. 群里有人收钱，先私聊老师本人确认。
2. 下载软件只认官网域名，广告位一律跳过。
3. 兼职要先交钱的，不干。
4. 面试要共享整个屏幕、要验证码的，退会。
5. 熟人借钱：挂掉，打他通讯录里原来的号码。
6. 视频里的脸也可能是假的，让他挥挥手、转转头。
7. 被骗了别慌：110 报警，96110 咨询。

————————————————
PS：听说首页敲 110 会有警灯。
PPS：开发者工具的控制台里，有人留了一句 huanju.help()。`;

const OPS = new Set(['+', '-', '×', '÷']);
const CALC_KEYS = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '-', 'C', '0', '=', '+'] as const;

function CalcApp() {
  const [expr, setExpr] = useState('');
  const [display, setDisplay] = useState('0');
  const [justEvaluated, setJustEvaluated] = useState(false);

  const press = (k: string) => {
    fx.dtmf(/\d/.test(k) ? k : '#');
    if (k === 'C') {
      setExpr('');
      setDisplay('0');
      setJustEvaluated(false);
      return;
    }
    if (k === 'Backspace') {
      if (justEvaluated || expr.length <= 1) {
        setExpr('');
        setDisplay('0');
        setJustEvaluated(false);
        return;
      }
      const trimmed = expr.slice(0, -1);
      setExpr(trimmed);
      setDisplay(trimmed);
      return;
    }
    if (k === '=') {
      const v = evaluateSimple(expr);
      if (v === null) return;
      setJustEvaluated(true);
      if (!Number.isFinite(v)) {
        setDisplay('∞');
        setExpr('');
        fun.whisper('除以零得到无穷大。骗子承诺的收益率也是这个数。', 'warn');
        return;
      }
      const out = Number(v.toFixed(6)).toString();
      setDisplay(out);
      setExpr(out);
      if (out === '96110') {
        fun.unlock('hotline');
        fun.whisper('96110：全国反诈预警劝阻专线。', 'good');
      } else if (out === '2780' || out === '6980') {
        fun.whisper('这个数有点眼熟，像某台算力主机的价格。', 'warn');
      } else if (out === '520' || out === '1314') {
        fun.whisper('网恋要钱的，不是爱情，是杀猪盘。', 'warn');
      }
      return;
    }

    if (OPS.has(k)) {
      setJustEvaluated(false);
      if (!expr) {
        if (k === '-') {
          setExpr('0-');
          setDisplay('0-');
        }
        return;
      }
      const last = expr.slice(-1);
      const next = OPS.has(last) ? `${expr.slice(0, -1)}${k}` : `${expr}${k}`;
      setExpr(next);
      setDisplay(next);
      return;
    }

    // 数字键：刚算完结果时重新开启新算式，避免把新数字拼到结果尾部
    const base = justEvaluated || expr === '0' ? '' : expr;
    const next = base + k;
    setJustEvaluated(false);
    setExpr(next);
    setDisplay(next);
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const keyMap: Record<string, string> = {
      '*': '×',
      '/': '÷',
      Enter: '=',
      Escape: 'C',
      c: 'C',
      C: 'C',
      Backspace: 'Backspace',
    };
    const mapped = keyMap[e.key] ?? (/^[0-9+\-=]$/.test(e.key) ? e.key : null);
    if (!mapped) return;
    e.preventDefault();
    e.stopPropagation();
    press(mapped);
  };

  return (
    <div className={styles.calc} tabIndex={0} onKeyDown={onKeyDown} aria-label="计算器键盘区域">
      <div className={styles.calcDisplay} aria-live="polite" title={display}>
        {display}
      </div>
      <div className={styles.calcKeys}>
        {CALC_KEYS.map((k) => (
          <button key={k} type="button" data-op={/\d/.test(k) ? 'false' : 'true'} onClick={() => press(k)}>
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}

interface RecycleAppProps {
  files: RecycleFileItem[];
  onDeleteFile: (id: string) => void;
  onEmpty: () => void;
}

function RecycleApp({ files, onDeleteFile, onEmpty }: RecycleAppProps) {
  const [emptying, setEmptying] = useState(false);
  const { schedule } = useTimers();

  return (
    <div className={styles.recycle}>
      {files.length === 0 ? (
        <div className={styles.recycleEmpty}>回收站已清空。可疑的东西，就该这样处理掉。</div>
      ) : (
        <ul data-emptying={emptying ? 'true' : 'false'}>
          {files.map((f) => (
            <li key={f.id} className={styles.recycleRow}>
              <button
                type="button"
                className={styles.recycleItemBtn}
                onClick={() => {
                  fx.tick();
                  fun.whisper(f.note);
                }}
              >
                <FileText size={14} />
                <span>{f.name}</span>
              </button>
              <button
                type="button"
                className={styles.recycleItemDel}
                disabled={emptying}
                aria-label={`永久删除 ${f.name}`}
                title="永久删除"
                onClick={() => {
                  fx.whoosh();
                  haptic(10);
                  onDeleteFile(f.id);
                }}
              >
                <X size={13} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {files.length > 0 && (
        <button
          type="button"
          className={styles.recycleBtn}
          disabled={emptying}
          onClick={() => {
            if (emptying) return;
            setEmptying(true);
            fx.whoosh();
            haptic(20);
            schedule(
              () => {
                onEmpty();
                setEmptying(false);
              },
              480,
              'empty-recycle'
            );
          }}
        >
          <Trash2 size={13} />
          {emptying ? '正在清空…' : '清空回收站'}
        </button>
      )}
    </div>
  );
}

function WifiApp() {
  const nets = [
    { name: 'JCU-Student', note: '已连接，校园网认证', ok: true },
    { name: 'CMCC-FREE-5G', note: '开放网络', ok: false },
    { name: '免费WiFi_扫码领红包', note: '开放网络', ok: false },
  ];
  return (
    <ul className={styles.wifi}>
      {nets.map((n) => (
        <li key={n.name}>
          <button
            type="button"
            data-ok={n.ok ? 'true' : 'false'}
            onClick={() => {
              fx.tick();
              fun.whisper(n.ok ? '已经连着校园网了。' : '陌生开放 WiFi 别登录网银、别扫码领红包。', n.ok ? 'info' : 'warn');
            }}
          >
            <Wifi size={14} />
            <span>
              <strong>{n.name}</strong>
              <small>{n.note}</small>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function parseDesktopDate(dateStr?: string): { year: number; month: number; day: number } {
  const m = dateStr?.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/);
  if (!m) return { year: 2026, month: 11, day: 30 };
  const year = Number(m[1]);
  const month = Math.min(12, Math.max(1, Number(m[2])));
  const maxDay = new Date(year, month, 0).getDate();
  const day = Math.min(maxDay, Math.max(1, Number(m[3])));
  return { year, month, day };
}

function CalendarApp({ date }: { date?: string }) {
  const { year, month, day: today } = useMemo(() => parseDesktopDate(date), [date]);
  const [picked, setPicked] = useState(today);
  const cells = useMemo(() => {
    const first = new Date(year, month - 1, 1).getDay();
    const totalDays = new Date(year, month, 0).getDate();
    const out: Array<number | null> = Array.from({ length: first }, () => null);
    for (let d = 1; d <= totalDays; d += 1) out.push(d);
    return out;
  }, [year, month]);

  return (
    <div className={styles.calendar}>
      <div className={styles.calHead}>
        {year} 年 {month} 月
      </div>
      <div className={styles.calGrid}>
        {['日', '一', '二', '三', '四', '五', '六'].map((w) => (
          <span key={w} className={styles.calWeek}>
            {w}
          </span>
        ))}
        {cells.map((d, i) =>
          d ? (
            <button
              key={d}
              type="button"
              data-today={d === today ? 'true' : 'false'}
              data-picked={d === picked ? 'true' : 'false'}
              onClick={() => {
                fx.tick();
                setPicked(d);
              }}
            >
              {d}
            </button>
          ) : (
            <span key={`pad-${i}`} />
          )
        )}
      </div>
      <div className={styles.calTip}>
        <strong>
          {month} 月 {picked} 日 反诈提醒
        </strong>
        <span>{tipForDay(picked)}</span>
      </div>
    </div>
  );
}

export function MiniAppIcon({ app, size = 16, recycleFull = false }: { app: MiniAppId; size?: number; recycleFull?: boolean }) {
  switch (app) {
    case 'notepad':
    case 'blank':
      return <NotepadIcon size={size} />;
    case 'calc':
      return <CalcIcon size={size} />;
    case 'recycle':
      return <RecycleIcon size={size} full={recycleFull} />;
    case 'wifi':
      return <Wifi size={Math.max(14, size - 2)} />;
    case 'calendar':
      return <CalendarIcon size={size} />;
    case 'settings':
      return <SettingsIcon size={size} />;
  }
}

interface MiniAppWindowProps {
  app: MiniAppId;
  date?: string;
  recycleFiles: RecycleFileItem[];
  onDeleteRecycleFile: (id: string) => void;
  onEmptyRecycle: () => void;
  onFocus: () => void;
  onClose: () => void;
}

export function MiniAppWindow({
  app,
  date,
  recycleFiles,
  onDeleteRecycleFile,
  onEmptyRecycle,
  onFocus,
  onClose,
}: MiniAppWindowProps) {
  return (
    <section
      className={styles.mini}
      data-app={app}
      aria-label={MINI_APP_TITLES[app]}
      onPointerDown={(e) => {
        e.stopPropagation();
        onFocus();
      }}
    >
      <header className={styles.miniBar}>
        <span className={styles.miniTitle}>
          <MiniAppIcon app={app} size={16} recycleFull={recycleFiles.length > 0} />
          {MINI_APP_TITLES[app]}
        </span>
        <button type="button" onClick={onClose} aria-label={`关闭 ${MINI_APP_TITLES[app]}`}>
          <GlyphClose />
        </button>
      </header>
      <div className={styles.miniBody}>
        {app === 'notepad' && <pre className={styles.notepad}>{NOTEPAD_TEXT}</pre>}
        {app === 'blank' && <pre className={styles.notepad}>这是一个空文档，就像骗子承诺的回报一样空。</pre>}
        {app === 'calc' && <CalcApp />}
        {app === 'recycle' && (
          <RecycleApp files={recycleFiles} onDeleteFile={onDeleteRecycleFile} onEmpty={onEmptyRecycle} />
        )}
        {app === 'wifi' && <WifiApp />}
        {app === 'calendar' && <CalendarApp date={date} />}
        {app === 'settings' && (
          <div className={styles.settings}>
            <div>
              <span>防骗模式</span>
              <strong>已开启</strong>
            </div>
            <div>
              <span>来电预警</span>
              <strong>建议安装国家反诈中心 App</strong>
            </div>
            <div>
              <span>系统版本</span>
              <strong>幻局 OS 26H2</strong>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function StartMenu({
  recycleFull,
  onOpen,
  onLaunchPinned,
  onPower,
}: {
  recycleFull: boolean;
  onOpen: (app: MiniAppId) => void;
  onLaunchPinned?: (id: 'edge' | 'explorer' | 'wechat' | 'store') => boolean;
  onPower: () => void;
}) {
  const pinned: Array<{ id: MiniAppId | 'edge' | 'store' | 'wechat' | 'explorer'; label: string; icon: ReactNode }> = [
    { id: 'edge', label: 'Edge', icon: <EdgeIcon /> },
    { id: 'wechat', label: '微信', icon: <WeChatIcon /> },
    { id: 'explorer', label: '文件资源管理器', icon: <ExplorerIcon /> },
    { id: 'store', label: 'Microsoft Store', icon: <StoreIcon /> },
    { id: 'settings', label: '设置', icon: <SettingsIcon /> },
    { id: 'calc', label: '计算器', icon: <CalcIcon /> },
    { id: 'notepad', label: '记事本', icon: <NotepadIcon /> },
    { id: 'recycle', label: '回收站', icon: <RecycleIcon full={recycleFull} /> },
  ];
  const whispers: Record<'edge' | 'wechat' | 'explorer' | 'store', string> = {
    edge: '浏览器已经开着了。记住：下载软件只认官网。',
    wechat: '微信里那个班级群，你已经见识过了。',
    explorer: '下载文件夹里放着什么，你比谁都清楚。',
    store: '正规软件优先去应用商店下载，签名和来源都有保障。',
  };
  return (
    <motion.div
      className={styles.startMenu}
      data-popup-anchor="true"
      initial={{ opacity: 0, y: 80 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 80, transition: { duration: 0.16, ease: [0.4, 0, 1, 1] } }}
      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className={styles.startBody}>
        <div className={styles.startSearch}>
          <FluentSearch size={14} />
          搜索应用、设置和文档
        </div>
        <div className={styles.startSection}>
          <strong>已固定</strong>
          <span>
            全部 <ChevronRight size={12} />
          </span>
        </div>
        <div className={styles.startGrid}>
          {pinned.map((a, i) => (
            <motion.button
              key={a.id}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.04 + i * 0.025 }}
              onClick={() => {
                if (a.id === 'edge' || a.id === 'wechat' || a.id === 'explorer' || a.id === 'store') {
                  if (onLaunchPinned?.(a.id)) return;
                  fx.tick();
                  fun.whisper(whispers[a.id]);
                } else {
                  onOpen(a.id);
                }
              }}
            >
              {a.icon}
              <small>{a.label}</small>
            </motion.button>
          ))}
        </div>
        <div className={styles.startSection}>
          <strong>推荐的项目</strong>
          <span>
            更多 <ChevronRight size={12} />
          </span>
        </div>
        <div className={styles.startRec}>
          <button type="button" onClick={() => onOpen('notepad')}>
            <NotepadIcon size={28} />
            <span>
              <strong>反诈备忘录.txt</strong>
              <small>刚刚</small>
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              fx.tick();
              fun.whisper('期末复习提纲第一条：别在群里乱扫码。');
            }}
          >
            <FileText size={26} color="#c43e1c" />
            <span>
              <strong>期末复习提纲.pdf</strong>
              <small>昨天 22:14</small>
            </span>
          </button>
        </div>
      </div>
      <div className={styles.startFoot}>
        <span className={styles.startUser}>
          <i>林</i>江城大学 计科2401
        </span>
        <button type="button" onClick={onPower} aria-label="电源">
          <Power size={16} />
        </button>
      </div>
    </motion.div>
  );
}
