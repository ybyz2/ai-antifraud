import { useMemo, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { ChevronRight, FileText, Power, Trash2, Wifi } from 'lucide-react';
import {
  CalcIcon,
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
import { evaluateSimple } from './calc';
import styles from './DesktopExtras.module.css';

export type MiniAppId = 'notepad' | 'calc' | 'recycle' | 'wifi' | 'calendar' | 'blank' | 'settings';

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

const RECYCLE_FILES = [
  { name: '恭喜中奖_领取页面.html', note: '中奖要先交手续费的，都不是中奖。' },
  { name: '刷单返利攻略.docx', note: '刷单本身违法，返利只是诱饵。' },
  { name: 'Lingxi_Desktop_旧版.msi', note: '幸好删了。来路不明的安装包别运行。' },
  { name: '学姐的收入截图.jpg', note: '截图可以 P，流水可以造，眼见未必为实。' },
];

function CalcApp() {
  const [expr, setExpr] = useState('');
  const [display, setDisplay] = useState('0');
  const press = (k: string) => {
    fx.dtmf(/\d/.test(k) ? k : '#');
    if (k === 'C') {
      setExpr('');
      setDisplay('0');
      return;
    }
    if (k === '=') {
      const v = evaluateSimple(expr);
      if (v === null) return;
      if (!Number.isFinite(v)) {
        setDisplay('∞');
        fun.whisper('除以零得到无穷大。骗子承诺的收益率也是这个数。', 'warn');
      } else {
        const out = Number(v.toFixed(6)).toString();
        setDisplay(out);
        if (out === '96110') {
          fun.unlock('hotline');
          fun.whisper('96110：全国反诈预警劝阻专线。', 'good');
        } else if (out === '2780' || out === '6980') {
          fun.whisper('这个数有点眼熟，像某台算力主机的价格。', 'warn');
        } else if (out === '520' || out === '1314') {
          fun.whisper('网恋要钱的，不是爱情，是杀猪盘。', 'warn');
        }
      }
      setExpr(Number.isFinite(v) ? String(Number(v.toFixed(6))) : '');
      return;
    }
    const next = (expr === '0' ? '' : expr) + k;
    setExpr(next);
    setDisplay(next);
  };
  const keys = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '-', 'C', '0', '=', '+'];
  return (
    <div className={styles.calc}>
      <div className={styles.calcDisplay}>{display}</div>
      <div className={styles.calcKeys}>
        {keys.map((k) => (
          <button key={k} type="button" data-op={/\d/.test(k) ? 'false' : 'true'} onClick={() => press(k)}>
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}

function RecycleApp() {
  const [files, setFiles] = useState(RECYCLE_FILES);
  const [emptying, setEmptying] = useState(false);
  return (
    <div className={styles.recycle}>
      {files.length === 0 ? (
        <div className={styles.recycleEmpty}>回收站已清空。可疑的东西，就该这样处理掉。</div>
      ) : (
        <ul data-emptying={emptying ? 'true' : 'false'}>
          {files.map((f) => (
            <li key={f.name}>
              <button
                type="button"
                onClick={() => {
                  fx.tick();
                  fun.whisper(f.note);
                }}
              >
                <FileText size={14} />
                <span>{f.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {files.length > 0 && (
        <button
          type="button"
          className={styles.recycleBtn}
          onClick={() => {
            setEmptying(true);
            fx.whoosh();
            haptic(20);
            window.setTimeout(() => {
              setFiles([]);
              setEmptying(false);
            }, 520);
          }}
        >
          <Trash2 size={13} />
          清空回收站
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

function CalendarApp() {
  const [picked, setPicked] = useState(30);
  const cells = useMemo(() => {
    const first = new Date(2026, 10, 1).getDay();
    const out: Array<number | null> = Array.from({ length: first }, () => null);
    for (let d = 1; d <= 30; d += 1) out.push(d);
    return out;
  }, []);
  return (
    <div className={styles.calendar}>
      <div className={styles.calHead}>2026 年 11 月</div>
      <div className={styles.calGrid}>
        {['日', '一', '二', '三', '四', '五', '六'].map((w) => (
          <span key={w} className={styles.calWeek}>
            {w}
          </span>
        ))}
        {cells.map((d, i) =>
          d ? (
            <button
              key={i}
              type="button"
              data-today={d === 30 ? 'true' : 'false'}
              data-picked={d === picked ? 'true' : 'false'}
              onClick={() => {
                fx.tick();
                setPicked(d);
              }}
            >
              {d}
            </button>
          ) : (
            <span key={i} />
          )
        )}
      </div>
      <div className={styles.calTip}>
        <strong>11 月 {picked} 日 反诈提醒</strong>
        <span>{tipForDay(picked)}</span>
      </div>
    </div>
  );
}

const TITLES: Record<MiniAppId, string> = {
  notepad: '反诈备忘录.txt - 记事本',
  blank: '新建文本文档.txt - 记事本',
  calc: '计算器',
  recycle: '回收站',
  wifi: '网络',
  calendar: '日历',
  settings: '设置',
};

const MINI_ICONS: Record<MiniAppId, ReactNode> = {
  notepad: <NotepadIcon size={16} />,
  blank: <NotepadIcon size={16} />,
  calc: <CalcIcon size={16} />,
  recycle: <RecycleIcon size={16} />,
  wifi: <Wifi size={14} />,
  calendar: <SettingsIcon size={16} />,
  settings: <SettingsIcon size={16} />,
};

export function MiniAppWindow({ app, onClose }: { app: MiniAppId; onClose: () => void }) {
  return (
    <section className={styles.mini} data-app={app} aria-label={TITLES[app]} onPointerDown={(e) => e.stopPropagation()}>
      <header className={styles.miniBar}>
        <span className={styles.miniTitle}>
          {MINI_ICONS[app]}
          {TITLES[app]}
        </span>
        <button type="button" onClick={onClose} aria-label={`关闭 ${TITLES[app]}`}>
          <GlyphClose />
        </button>
      </header>
      <div className={styles.miniBody}>
        {app === 'notepad' && <pre className={styles.notepad}>{NOTEPAD_TEXT}</pre>}
        {app === 'blank' && <pre className={styles.notepad}>这是一个空文档，就像骗子承诺的回报一样空。</pre>}
        {app === 'calc' && <CalcApp />}
        {app === 'recycle' && <RecycleApp />}
        {app === 'wifi' && <WifiApp />}
        {app === 'calendar' && <CalendarApp />}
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

export function StartMenu({ onOpen, onPower }: { onOpen: (app: MiniAppId) => void; onPower: () => void }) {
  const pinned: Array<{ id: MiniAppId | 'edge' | 'store' | 'wechat' | 'explorer'; label: string; icon: ReactNode }> = [
    { id: 'edge', label: 'Edge', icon: <EdgeIcon /> },
    { id: 'wechat', label: '微信', icon: <WeChatIcon /> },
    { id: 'explorer', label: '文件资源管理器', icon: <ExplorerIcon /> },
    { id: 'store', label: 'Microsoft Store', icon: <StoreIcon /> },
    { id: 'settings', label: '设置', icon: <SettingsIcon /> },
    { id: 'calc', label: '计算器', icon: <CalcIcon /> },
    { id: 'notepad', label: '记事本', icon: <NotepadIcon /> },
    { id: 'recycle', label: '回收站', icon: <RecycleIcon /> },
  ];
  const whispers: Record<string, string> = {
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
                if (a.id in whispers) {
                  fx.tick();
                  fun.whisper(whispers[a.id]);
                } else {
                  onOpen(a.id as MiniAppId);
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
