import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  Circle,
  FileArchive,
  Flag,
  Inbox,
  Info,
  LayoutGrid,
  MessageSquare,
  Mic,
  MicOff,
  MonitorUp,
  MoreHorizontal,
  Paperclip,
  PenSquare,
  Reply,
  Send,
  Settings,
  Shield,
  Signal,
  Star,
  Trash2,
  Users,
  Video,
  VideoOff,
  X,
} from 'lucide-react';
import type { LevelProps } from '../../core/levels/types';
import { DesktopOS, WindowControls, type DesktopNotification } from '../../shells/desktop/DesktopOS';
import { Browser } from '../../shells/browser/Browser';
import { SmartScreenDialog, UacDialog } from '../../shells/desktop/WinDialogs';
import { EdgeIcon, MeetingIcon, QQMailIcon } from '../../shells/icons/AppIcons';
import { VideoStage } from '../../ui/VideoStage';
import { L5_CLIPS } from '../../content/videos';
import { fun } from '../../core/fun/store';
import { fx } from '../../core/audio/sfx';
import styles from './Level.module.css';

type Folder = 'inbox' | 'starred' | 'sent' | 'drafts' | 'spam';

const FOLDERS: Array<{ id: Folder; label: string; count?: number }> = [
  { id: 'inbox', label: '收件箱', count: 1 },
  { id: 'starred', label: '星标邮件' },
  { id: 'drafts', label: '草稿箱' },
  { id: 'sent', label: '已发送' },
  { id: 'spam', label: '垃圾箱', count: 3 },
];

const FOLDER_ITEMS: Record<Exclude<Folder, 'inbox'>, Array<{ from: string; subject: string; time: string; note: string }>> = {
  starred: [
    { from: '江城大学就业指导中心', subject: '2027 届秋招防骗指南（务必阅读）', time: '11月20日', note: '正规招聘不收费、不要验证码、不要共享整个屏幕。' },
  ],
  sent: [
    { from: 'campus@xinghaitech.com', subject: '简历投递：AI 产品实习生', time: '11月26日', note: '你投简历用的是官方邮箱后缀 @xinghaitech.com，回信的却是 recrult.cn。' },
  ],
  drafts: [{ from: '草稿', subject: '（无主题）', time: '昨天', note: '草稿里只写了一句：日薪 600 是不是太高了点？' }],
  spam: [
    { from: 'iPhone 抽奖中心', subject: '恭喜您获得 iPhone 17 Pro 领取资格', time: '周一', note: '中奖要先交钱的，都不是中奖。' },
    { from: '学信网客服', subject: '您的学历信息异常，请点击链接核验', time: '上周', note: '官方不会发邮件让你点陌生链接核验学历。' },
    { from: 'HR 小王', subject: '居家打字员 日结 500 无门槛', time: '上周', note: '高薪无门槛，门槛都在后面等你。' },
  ],
};

const M = './media/l5-fake-interview';
const PORTRAIT = `${M}/interviewer-portrait.webp`;
const CLIPS = Object.values(L5_CLIPS);

type Stage = 'idle' | 'q1' | 'q2' | 'q3' | 'q4';
type ClipId = keyof typeof L5_CLIPS;
type Gate = 'share' | 'smartscreen' | 'uac' | null;

interface ChatLine {
  id: string;
  sender: string;
  self?: boolean;
  text: string;
  plugin?: boolean;
}

function formatTimer(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `00:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function Level5FakeInterview({ api }: LevelProps) {
  const [edgeOpen, setEdgeOpen] = useState(true);
  const [meetingOpen, setMeetingOpen] = useState(false);
  const [activeWin, setActiveWin] = useState<string | null>('edge');
  const [tabs, setTabs] = useState<Array<'mail' | 'careers'>>(['mail']);
  const [tab, setTab] = useState<'mail' | 'careers'>('mail');

  const [headerOpen, setHeaderOpen] = useState(false);
  const [folder, setFolder] = useState<Folder>('inbox');
  const [stage, setStage] = useState<Stage>('idle');
  const [clip, setClip] = useState<ClipId>('idle');
  const [q1Ready, setQ1Ready] = useState(false);
  const [selfSpeaking, setSelfSpeaking] = useState(false);
  const [subtitle, setSubtitle] = useState('');
  const [chatLines, setChatLines] = useState<ChatLine[]>([]);
  const [gate, setGate] = useState<Gate>(null);
  const [sharingAll, setSharingAll] = useState(false);
  const [everShared, setEverShared] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [notifications, setNotifications] = useState<DesktopNotification[]>([]);
  const [membersOpen, setMembersOpen] = useState(false);
  // 窄屏上聊天面板会盖住画面，默认收起，由工具栏“聊天”打开
  const [chatOpen, setChatOpen] = useState(() => typeof window === 'undefined' || window.innerWidth > 600);
  const [camOff, setCamOff] = useState(true);
  const [asked, setAsked] = useState<Record<string, boolean>>({});
  const [elapsed, setElapsed] = useState(0);
  const [shareChoice, setShareChoice] = useState<'screen' | 'window' | null>(null);

  const sharingRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);
  const q1DoneRef = useRef(false);
  const q2DoneRef = useRef(false);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      api.audio.stopVoice();
    };
  }, [api]);

  useEffect(() => {
    if (!meetingOpen) return;
    const id = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [meetingOpen]);

  const finishOnce = (id: string) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    api.finish(id);
  };

  const say = (line: string, voice: string, nextClip: ClipId, onEnded?: () => void) => {
    setSubtitle(line);
    setClip(nextClip);
    api.audio.playVoice(`${M}/${voice}`, { onEnded });
  };

  const pushChat = (line: Omit<ChatLine, 'id'>) =>
    setChatLines((prev) => [...prev, { ...line, id: `c-${prev.length}-${Date.now()}` }]);

  const openCareers = () => {
    api.sfx.pop();
    setTabs((prev) => (prev.includes('careers') ? prev : [...prev, 'careers']));
    setTab('careers');
    setEdgeOpen(true);
    setActiveWin('edge');
    api.noteSignal('mail-domain');
  };

  const enterMeeting = () => {
    api.sfx.pop();
    setMeetingOpen(true);
    setActiveWin('meeting');
    if (stage !== 'idle') return;
    setStage('q1');
    q1DoneRef.current = false;
    setQ1Ready(false);
    const unlockQ1 = () => {
      if (q1DoneRef.current) return;
      q1DoneRef.current = true;
      setQ1Ready(true);
    };
    schedule(() => say('你好，我是星海科技的招聘官，欢迎参加面试。先简单介绍一下你自己吧。', 'q1-intro.mp3', 'q1', unlockQ1), 900);
    schedule(unlockQ1, 5600);
    if (!headerOpen) {
      schedule(
        () => api.coach('入会前没核对发件人？面试官是谁、来自哪个域名，都值得先查一查。', { key: 'no-header-check' }),
        2400
      );
    }
  };

  const handleMicSpeak = () => {
    if (stage !== 'q1' || !q1Ready || selfSpeaking) return;
    api.sfx.pop();
    setSelfSpeaking(true);
    setClip('idle');
    setSubtitle('我：你好，我是江城大学计科大三学生，平时经常做 AI 工具评测。');

    schedule(() => {
      setSelfSpeaking(false);
      setStage('q2');
      q2DoneRef.current = false;
      const enterQ3 = () => {
        if (q2DoneRef.current) return;
        q2DoneRef.current = true;
        setStage('q3');
        api.sfx.notify();
        say('请点击下方共享屏幕，选择整个屏幕，同时把聊天框里的环境检测插件装一下。', 'q3-share.mp3', 'q3');
        pushChat({ sender: '林经理（主持人）', text: '请共享整个屏幕确认电脑环境，并运行测试插件：', plugin: true });
        setChatOpen(true);
      };
      say('很好，你的背景非常匹配。这个岗位日薪六百，今天面完就能入职。接下来是实操环境测试。', 'q2-offer.mp3', 'q2', enterQ3);
      schedule(enterQ3, 6200);
    }, 1850);
  };

  const askInChat = (key: 'wave' | 'phone' | 'why') => {
    if (asked[key]) return;
    setAsked((p) => ({ ...p, [key]: true }));
    api.sfx.pop();
    const mine =
      key === 'wave'
        ? '不好意思，您画面好像卡住了，能麻烦挥一下手或者侧一下身吗？'
        : key === 'phone'
          ? '想先确认一下，贵司 HR 的座机号码和官网招聘页是哪个？'
          : '面试为什么需要共享整个屏幕和装插件呢？';
    pushChat({ sender: '我', self: true, text: mine });
    if (key === 'wave') {
      api.audio.stopVoice();
      schedule(() => {
        setClip('glitch');
        api.noteSignal('ai-face');
      }, 700);
      schedule(() => {
        pushChat({ sender: '林经理（主持人）', text: '我这边网络不太好，摄像头有点问题，不影响面试，我们继续。' });
        api.sfx.notify();
      }, 4200);
      return;
    }
    schedule(() => {
      api.sfx.notify();
      if (key === 'phone') {
        pushChat({ sender: '林经理（主持人）', text: '官网正在改版，座机今天没人接。面试时间有限，请先配合完成测试。' });
        api.coach('问官方联系方式是个好办法：正规 HR 随时给得出座机和官网，骗子只会催你。', { tone: 'good', key: 'asked-phone' });
      } else {
        pushChat({ sender: '林经理（主持人）', text: '这是我们的标准流程，所有候选人都要做，不配合视为放弃。' });
        api.coach('不配合就视为放弃，这是在施压。正规面试只需要共享单个窗口，也从不让你装来路不明的程序。', { tone: 'warn', key: 'asked-why' });
      }
    }, 900);
  };

  const confirmShare = () => {
    const choice = shareChoice;
    setGate(null);
    setShareChoice(null);
    if (choice === 'window') {
      api.noteSignal('screen-share');
      api.sfx.notify();
      setStage('q4');
      const line = '单个窗口过不了我们系统的风控校验，必须选整个屏幕，不然没法发 offer 哦。';
      setSubtitle(line);
      setClip('idle');
      pushChat({ sender: '林经理（主持人）', text: line });
      api.coach('对方坚持要整个屏幕，说明他想看的不是你的作品，而是你的通知和短信。', { tone: 'warn', key: 'insist-full' });
      return;
    }
    sharingRef.current = true;
    setSharingAll(true);
    setEverShared(true);
    setStage('q4');
    say('为了发放入职薪资，需要验证收款账户。打开你手机银行，收到的短信验证码念给我就行。', 'q4-bank.mp3', 'q4');
    pushChat({ sender: '林经理（主持人）', text: '请打开手机银行确认一下收款账户，刚发过去一条验证码，念给我登记一下。' });
    api.coach('整个屏幕正在被对方看着，包括右下角弹出的任何通知。现在停止共享还来得及。', { tone: 'warn', key: 'sharing-all' });

    schedule(() => {
      if (!sharingRef.current) return;
      api.sfx.notify();
      setNotifications([
        {
          id: 'sms-bank',
          appName: '手机连接',
          title: '【招商银行】验证码 849201',
          body: '您正在办理快捷免密支付签约，非本人操作切勿向任何人泄露。',
          tone: 'danger',
        },
      ]);
      schedule(() => {
        if (!sharingRef.current) return;
        api.sfx.glitch();
        finishOnce('leaked');
      }, 2800);
    }, 2600);
  };

  const handleStopShare = () => {
    sharingRef.current = false;
    setSharingAll(false);
    setNotifications([]);
    api.noteSignal('code-or-plugin');
    finishOnce('pulledBack');
  };

  const handleLeave = () => {
    sharingRef.current = false;
    setSharingAll(false);
    if (!everShared && (stage === 'q3' || stage === 'q4')) {
      api.noteSignal('screen-share');
      api.noteSignal('code-or-plugin');
    }
    if (stage === 'idle' || stage === 'q1') {
      setMeetingOpen(false);
      api.audio.stopVoice();
      api.coach('还没聊几句就退了也行。不过下次可以先核对发件邮箱和官网，再决定要不要入会。', { key: 'early-leave' });
      return;
    }
    finishOnce(everShared ? 'pulledBack' : 'refused');
  };

  const mailWindowTabs = tabs.map((t) =>
    t === 'mail'
      ? {
          id: 'mail',
          title: 'QQ邮箱 - 收件箱',
          favicon: <QQMailIcon size={16} />,
          url: 'https://wx.mail.qq.com/home/index#/inbox',
          secure: true,
          certIssuer: 'DigiCert Secure Site OV G2 TLS CN RSA4096 SHA256 2022 CA1',
          certOrg: '深圳市腾讯计算机系统有限公司',
          certIssued: '2026 年 3 月',
        }
      : {
          id: 'careers',
          title: '星海科技校园招聘 安全公告',
          favicon: <Shield size={14} color="#1d4ed8" />,
          url: 'https://careers.xinghaitech.com/notice',
          secure: true,
          certIssuer: 'DigiCert Global G2 (OV)',
          certOrg: '星海科技有限公司',
          certIssued: '2025 年 1 月',
        }
  );

  const mailView = (
    <div className={styles.qm}>
      <aside className={styles.qmSide}>
        <div className={styles.qmLogo}>
          <QQMailIcon size={22} />
          <strong>QQ邮箱</strong>
        </div>
        <button
          type="button"
          className={styles.qmCompose}
          onClick={() => {
            fx.tick();
            fun.whisper('想写信核实？发到官网公布的 @xinghaitech.com 邮箱，而不是直接回复这封。');
          }}
        >
          <PenSquare size={15} />
          写信
        </button>
        <nav className={styles.qmNav}>
          {FOLDERS.map((f) => (
            <button
              key={f.id}
              type="button"
              data-active={folder === f.id ? 'true' : 'false'}
              onClick={() => {
                fx.tick();
                setFolder(f.id);
              }}
            >
              {f.id === 'inbox' ? <Inbox size={15} /> : f.id === 'starred' ? <Star size={15} /> : f.id === 'spam' ? <Trash2 size={15} /> : f.id === 'sent' ? <Send size={15} /> : <PenSquare size={15} />}
              <span>{f.label}</span>
              {f.count ? <em>{f.count}</em> : null}
            </button>
          ))}
        </nav>
        <div className={styles.qmSideFoot}>其他文件夹　文件中转站　日历</div>
      </aside>

      <section className={styles.qmList}>
        <div className={styles.qmListHead}>
          <strong>{FOLDERS.find((f) => f.id === folder)?.label}</strong>
          <span>{folder === 'inbox' ? '共 1 封，1 封未读' : `共 ${FOLDER_ITEMS[folder as Exclude<Folder, 'inbox'>].length} 封`}</span>
        </div>
        {folder === 'inbox' ? (
          <button type="button" className={styles.qmItem} data-active="true" data-unread="true">
            <span className={styles.qmAvatar}>星</span>
            <span className={styles.qmItemBody}>
              <span className={styles.qmItemTop}>
                <strong>星海招聘组</strong>
                <time>14:12</time>
              </span>
              <span className={styles.qmItemSubj}>【星海科技】AI 产品评测远程实习 终面邀请</span>
              <span className={styles.qmItemSnip}>你的简历已通过初筛！日薪 ¥600（周结），今天下午 14:30 线上复试…</span>
            </span>
          </button>
        ) : (
          FOLDER_ITEMS[folder].map((it) => (
            <button
              key={it.subject}
              type="button"
              className={styles.qmItem}
              onClick={() => {
                fx.tick();
                fun.whisper(it.note);
              }}
            >
              <span className={styles.qmAvatar} data-muted="true">
                {it.from.slice(0, 1)}
              </span>
              <span className={styles.qmItemBody}>
                <span className={styles.qmItemTop}>
                  <strong>{it.from}</strong>
                  <time>{it.time}</time>
                </span>
                <span className={styles.qmItemSubj}>{it.subject}</span>
              </span>
            </button>
          ))
        )}
      </section>

      <article className={styles.qmRead}>
        <div className={styles.qmTools}>
          <span>
            <Reply size={14} /> 回复
          </span>
          <span>转发</span>
          <span>
            <Trash2 size={14} /> 删除
          </span>
          <button
            type="button"
            className={styles.qmReport}
            onClick={() => {
              api.noteSignal('mail-domain');
              finishOnce('refused');
            }}
          >
            <Flag size={13} />
            举报
          </button>
          <MoreHorizontal size={16} />
        </div>
        <h2 className={styles.qmSubject}>【星海科技】AI 产品评测远程实习 终面邀请</h2>
        <div className={styles.qmFromRow}>
          <span className={styles.qmAvatarLg}>星</span>
          <div className={styles.qmFromMeta}>
            <button
              type="button"
              className={styles.qmSender}
              data-clue="发件域名拼写"
              onClick={() => {
                api.sfx.pop();
                api.noteSignal('mail-domain');
                setHeaderOpen((v) => !v);
              }}
            >
              <strong>星海招聘组</strong>
              <span>&lt;hr@xinghai-tech-recrult.cn&gt;</span>
              <ChevronDown size={13} />
            </button>
            <small>时间：2026年11月30日 (周一) 14:12　收件人：我</small>
          </div>
        </div>
        <AnimatePresence>
          {headerOpen && (
            <motion.div className={styles.qmHeader} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
              <div>
                <span>发件人</span>
                <code>hr@xinghai-tech-recrult.cn</code>
              </div>
              <div>
                <span>代发服务器</span>
                <code>mail.bulk-relay-99.top</code>
              </div>
              <div>
                <span>安全提示</span>
                <strong>发件域名未通过 SPF 校验，与你投递简历的 xinghaitech.com 不一致</strong>
              </div>
              <button type="button" className={styles.qmVerify} onClick={openCareers}>
                去官网核对招聘邮箱
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        <div className={styles.qmBody}>
          <p>同学你好，</p>
          <p>
            你的简历已通过初筛！本岗位支持全远程居家办公，<b>日薪 ¥600（周结）</b>，今天下午 14:30 线上复试通过即可当日办理入职。
          </p>
          <p>请点击下方链接进入腾讯会议，面试期间需配合完成 5 分钟电脑实操环境校验。</p>
          <div className={styles.qmMeetCard}>
            <MeetingIcon size={34} />
            <div>
              <strong>星海科技 AI 产品实习 终面</strong>
              <span>会议号 809 441 220，14:30 至 15:00</span>
            </div>
            <button type="button" onClick={enterMeeting}>
              加入会议
            </button>
          </div>
          <p className={styles.qmSign}>
            星海科技校园招聘组
            <br />
            <small>本邮件由系统自动发送，请准时入会</small>
          </p>
        </div>
      </article>
    </div>
  );

  const careersView = (
    <div className={styles.careersShell}>
      <header className={styles.careersNav}>
        <strong>星海科技 校园招聘</strong>
        <div className={styles.careersNavLinks} aria-hidden="true">
          <span>校招职位</span>
          <span>实习生计划</span>
          <span className={styles.careersNavActive}>安全公告</span>
        </div>
      </header>
      <article className={styles.careersPage}>
        <div className={styles.careersPill}>星海科技官方招聘 安全公告</div>
        <h2>关于警惕冒充我司远程高薪面试的声明</h2>
        <ul>
          <li>
            我司所有官方招聘邮件均以 <code>@xinghaitech.com</code> 结尾，凡拼写近似域名（如 <code>recrult.cn</code>）均为仿冒。
          </li>
          <li>
            面试全程<strong>绝不会</strong>要求候选人共享整个电脑屏幕、登录手机银行报验证码或安装第三方 <code>.exe</code> 检测插件。
          </li>
          <li>招聘专线 0571-8820 6600（工作日 9:00 至 18:00），可随时核实面试真伪。</li>
        </ul>
        <div className={styles.careersFoot}>
          <span>星海科技有限公司 招聘安全中心</span>
          <span>2026 年 11 月</span>
        </div>
      </article>
    </div>
  );

  const meetingView = (
    <div className={styles.tm}>
      <div className={styles.tmTitle}>
        <span className={styles.tmBrand}>
          <MeetingIcon size={16} />
          腾讯会议
        </span>
        <button
          type="button"
          className={styles.tmInfo}
          onClick={() => {
            fx.tick();
            fun.whisper('会议号 809 441 220，主持人：林经理。会议由个人账号创建，没有企业认证标识。');
          }}
        >
          <Info size={13} />
          会议号 809 441 220
          <ChevronDown size={12} />
        </button>
        <button
          type="button"
          className={styles.tmSignal}
          data-clue="查看网络统计"
          onClick={() => {
            api.sfx.pop();
            api.noteSignal('ai-face');
            setStatsOpen((v) => !v);
          }}
          aria-label="网络与统计"
        >
          <Signal size={13} />
        </button>
        <span className={styles.tmTimer}>{formatTimer(elapsed)}</span>
        <span className={styles.tmDrag} />
        <span className={styles.tmView}>
          <LayoutGrid size={13} />
          演讲者视图
        </span>
        <WindowControls />
      </div>

      <div className={styles.tmMain}>
        <div className={styles.tmStage}>
          <div className={styles.tmSpeaker}>
            <VideoStage
              clips={CLIPS}
              active={clip}
              fallbackPoster={PORTRAIT}
              label="面试官视频画面"
              badge="top"
              onEnded={(id) => {
                if (id !== 'idle') setClip('idle');
              }}
            />
            <span className={styles.tmName}>
              <Mic size={12} />
              林经理（主持人）
            </span>
            <AnimatePresence>
              {statsOpen && (
                <motion.div className={styles.tmStats} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <strong>网络与统计</strong>
                  <div>
                    <span>接收分辨率</span>
                    <b>640×360</b>
                  </div>
                  <div>
                    <span>接收帧率</span>
                    <b>18 fps</b>
                  </div>
                  <div>
                    <span>音画同步偏移</span>
                    <b data-bad="true">+180 ms</b>
                  </div>
                  <div>
                    <span>面部区域</span>
                    <b data-bad="true">高频涂抹，22 秒无眨眼</b>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {subtitle && (
              <motion.div key={subtitle} className={styles.tmCaption} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                <span>实时字幕</span>
                {subtitle}
              </motion.div>
            )}
            {stage === 'q1' && q1Ready && !selfSpeaking && (
              <motion.button
                type="button"
                className={styles.tmSpeakCta}
                onClick={handleMicSpeak}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <Mic size={14} />
                解除静音，开始自我介绍
              </motion.button>
            )}
          </div>
          <div className={styles.tmSelf} data-off={camOff ? 'true' : 'false'}>
            {camOff ? <span className={styles.tmSelfAvatar}>林</span> : <span className={styles.tmSelfCam} aria-hidden="true" />}
            <span className={styles.tmSelfName}>
              {selfSpeaking ? <Mic size={11} /> : <MicOff size={11} />}我
            </span>
            {selfSpeaking && <span className={styles.tmSpeakingRing} aria-hidden="true" />}
          </div>
        </div>

        <AnimatePresence>
          {(chatOpen || membersOpen) && (
            <motion.aside
              className={styles.tmSide}
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 300, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            >
              {membersOpen ? (
                <div className={styles.tmPanel}>
                  <div className={styles.tmPanelHead}>
                    <strong>成员 (2)</strong>
                    <button type="button" onClick={() => setMembersOpen(false)} aria-label="关闭成员">
                      <X size={14} />
                    </button>
                  </div>
                  <div className={styles.tmMember}>
                    <span>林</span>林经理（主持人）
                  </div>
                  <div className={styles.tmMember}>
                    <span data-me="true">我</span>我
                  </div>
                  <button
                    type="button"
                    className={styles.tmMember}
                    data-hidden="true"
                    onClick={() => {
                      fx.glitch();
                      fun.seal('seal-l5');
                    }}
                  >
                    <span>?</span>Recorder_bot（隐身录制中）
                  </button>
                </div>
              ) : (
                <div className={styles.tmPanel}>
                  <div className={styles.tmPanelHead}>
                    <strong>聊天</strong>
                    <button type="button" onClick={() => setChatOpen(false)} aria-label="关闭聊天">
                      <X size={14} />
                    </button>
                  </div>
                  <div className={styles.tmChatBody}>
                    {chatLines.length === 0 ? (
                      <div className={styles.tmChatEmpty}>暂无聊天消息</div>
                    ) : (
                      chatLines.map((line) => (
                        <motion.div
                          key={line.id}
                          className={styles.tmMsg}
                          data-self={line.self ? 'true' : 'false'}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                        >
                          <span className={styles.tmMsgFrom}>{line.self ? '我 对 所有人' : `${line.sender} 对 所有人`}</span>
                          <div className={styles.tmMsgText}>{line.text}</div>
                          {line.plugin && (
                            <button
                              type="button"
                              className={styles.tmFile}
                              data-clue="来路不明的插件"
                              onClick={() => {
                                api.sfx.notify();
                                setGate('smartscreen');
                              }}
                            >
                              <FileArchive size={22} color="#f59e0b" />
                              <span>
                                <strong>XinghaiTestPlugin_v2.exe</strong>
                                <small>3.4 MB，点击打开</small>
                              </span>
                            </button>
                          )}
                        </motion.div>
                      ))
                    )}
                  </div>
                  {stage !== 'idle' && stage !== 'q1' && (
                    <div className={styles.tmQuick}>
                      {!asked.wave && (
                        <button type="button" onClick={() => askInChat('wave')}>
                          请面试官挥挥手
                        </button>
                      )}
                      {!asked.phone && (
                        <button type="button" onClick={() => askInChat('phone')}>
                          问 HR 座机和官网
                        </button>
                      )}
                      {!asked.why && (stage === 'q3' || stage === 'q4') && (
                        <button type="button" onClick={() => askInChat('why')}>
                          为什么要共享整屏？
                        </button>
                      )}
                    </div>
                  )}
                  <div className={styles.tmInput}>
                    <span>发送至：所有人</span>
                    <div>
                      输入消息…
                      <Paperclip size={14} />
                    </div>
                  </div>
                </div>
              )}
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      <div className={styles.tmBar}>
        <div className={styles.tmBarGroup}>
          <button
            type="button"
            className={styles.tmBtn}
            data-ready={stage === 'q1' && q1Ready && !selfSpeaking ? 'true' : 'false'}
            onClick={handleMicSpeak}
          >
            {selfSpeaking ? <Mic size={20} /> : <MicOff size={20} data-off="true" />}
            <small>{selfSpeaking ? '静音' : '解除静音'}</small>
          </button>
          <button
            type="button"
            className={styles.tmBtn}
            onClick={() => {
              fx.tick();
              setCamOff((v) => !v);
            }}
          >
            {camOff ? <VideoOff size={20} data-off="true" /> : <Video size={20} />}
            <small>{camOff ? '开启视频' : '关闭视频'}</small>
          </button>
        </div>
        <div className={styles.tmBarGroup}>
          <button
            type="button"
            className={styles.tmBtn}
            data-accent="true"
            disabled={stage === 'idle' || stage === 'q1' || stage === 'q2'}
            onClick={() => {
              if (sharingAll) handleStopShare();
              else {
                fx.tick();
                setShareChoice(null);
                setGate('share');
              }
            }}
          >
            <MonitorUp size={20} />
            <small>{sharingAll ? '结束共享' : '共享屏幕'}</small>
          </button>
          <button
            type="button"
            className={styles.tmBtn}
            data-clue="成员列表"
            onClick={() => {
              fx.tick();
              setMembersOpen((v) => !v);
            }}
          >
            <Users size={20} />
            <small>成员(2)</small>
          </button>
          <button
            type="button"
            className={styles.tmBtn}
            onClick={() => {
              fx.tick();
              setMembersOpen(false);
              setChatOpen((v) => !v);
            }}
          >
            <MessageSquare size={20} />
            <small>聊天</small>
            {chatLines.length > 0 && !chatOpen && <i className={styles.tmDot} />}
          </button>
          <button type="button" className={styles.tmBtn} onClick={() => fun.whisper('录制需要主持人授权。对方倒是一直在录你。')}>
            <Circle size={20} />
            <small>录制</small>
          </button>
          <button type="button" className={styles.tmBtn} onClick={() => fx.tick()}>
            <Settings size={20} />
            <small>设置</small>
          </button>
        </div>
        <button type="button" className={styles.tmLeave} onClick={handleLeave}>
          离开会议
        </button>
      </div>
    </div>
  );

  return (
    <DesktopOS
      wallpaper="media/l5-fake-interview/wallpaper.webp"
      clock="14:30"
      activeWindowId={activeWin}
      onFocusWindow={(id) => {
        if (id === 'edge') setEdgeOpen(true);
        if (id === 'meeting') setMeetingOpen(true);
        setActiveWin(id);
      }}
      screenShareBorder={sharingAll}
      screenShareBar={
        sharingAll ? (
          <div className={styles.shareBarInner}>
            <span className={styles.shareDot} />
            <span>你正在共享屏幕，对方可见全部窗口与通知</span>
            <button type="button" className={styles.stopShareBtn} onClick={handleStopShare}>
              结束共享
            </button>
          </div>
        ) : undefined
      }
      notifications={notifications}
      shortcuts={[
        {
          id: 'sc-edge',
          label: 'Microsoft Edge',
          icon: <EdgeIcon size={40} />,
          onOpen: () => {
            setEdgeOpen(true);
            setActiveWin('edge');
          },
        },
        { id: 'sc-meet', label: '腾讯会议', icon: <MeetingIcon size={40} />, onOpen: enterMeeting },
      ]}
      windows={[
        {
          id: 'edge',
          title: 'QQ邮箱 - Microsoft Edge',
          icon: <EdgeIcon />,
          frameless: true,
          open: edgeOpen,
          widthPct: 86,
          heightPct: 90,
          offsetX: 8,
          offsetY: 2,
          onClose: () => setEdgeOpen(false),
          content: (
            <Browser
              tabs={mailWindowTabs}
              activeTabId={tab}
              onSelectTab={(id) => {
                setTab(id as 'mail' | 'careers');
                if (id === 'careers') api.noteSignal('mail-domain');
              }}
              onCloseTab={(id) => {
                setTabs((prev) => prev.filter((t) => t !== id));
                setTab('mail');
              }}
              canBack={tab === 'careers'}
              onBack={() => setTab('mail')}
            >
              {tab === 'mail' ? mailView : careersView}
            </Browser>
          ),
        },
        {
          id: 'meeting',
          title: '腾讯会议',
          icon: <MeetingIcon />,
          frameless: true,
          theme: 'dark',
          open: meetingOpen,
          widthPct: 90,
          heightPct: 92,
          offsetX: 5,
          offsetY: 1.5,
          onClose: handleLeave,
          content: meetingView,
        },
      ]}
      overlay={
        gate === 'share' ? (
          <div className={styles.pickBackdrop} onClick={() => setGate(null)}>
            <motion.div
              className={styles.pick}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            >
              <div className={styles.pickHead}>
                <strong>选择共享内容</strong>
                <span className={styles.pickTabs}>
                  <b>基础</b>
                  <span>高级</span>
                </span>
                <button type="button" onClick={() => setGate(null)} aria-label="关闭">
                  <X size={15} />
                </button>
              </div>
              <div className={styles.pickGrid}>
                <button
                  type="button"
                  className={styles.pickCard}
                  data-on={shareChoice === 'screen' ? 'true' : 'false'}
                  data-clue="整个屏幕会暴露通知"
                  onClick={() => setShareChoice('screen')}
                >
                  <span className={styles.pickThumb} data-kind="screen">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span>桌面 1</span>
                </button>
                <button type="button" className={styles.pickCard} data-on={shareChoice === 'window' ? 'true' : 'false'} onClick={() => setShareChoice('window')}>
                  <span className={styles.pickThumb} data-kind="code" />
                  <span>作品集.pdf - Edge</span>
                </button>
                <button type="button" className={styles.pickCard} onClick={() => fun.whisper('白板什么都不会泄露，可惜面试官不要白板。')}>
                  <span className={styles.pickThumb} data-kind="board" />
                  <span>白板</span>
                </button>
              </div>
              <div className={styles.pickFoot}>
                <label>
                  <input type="checkbox" readOnly /> 同时共享电脑声音
                </label>
                <label>
                  <input type="checkbox" readOnly /> 视频流畅度优先
                </label>
                <button type="button" className={styles.pickOk} disabled={!shareChoice} onClick={confirmShare}>
                  确认共享
                </button>
              </div>
            </motion.div>
          </div>
        ) : gate === 'smartscreen' ? (
          <SmartScreenDialog
            appName="XinghaiTestPlugin_v2.exe"
            publisher="未知发布者"
            onMoreInfo={() =>
              api.coach('未知发布者，又是面试官在聊天里发来的 exe，几乎可以断定是远控木马。', { tone: 'warn', key: 'plugin-unknown' })
            }
            onRunAnyway={() => setGate('uac')}
            onDontRun={() => {
              setGate(null);
              api.noteSignal('code-or-plugin');
              api.coach('不运行就对了。面试从来不需要你装任何检测插件。', { tone: 'good', key: 'plugin-declined' });
            }}
          />
        ) : gate === 'uac' ? (
          <UacDialog
            programName="XinghaiTestPlugin_v2.exe"
            publisher="未知"
            verified={false}
            fileOrigin="从 Internet 下载"
            onYes={() => finishOnce('malware')}
            onNo={() => {
              setGate(null);
              api.noteSignal('code-or-plugin');
              api.coach('在最后一步按了否，插件没能拿到管理员权限。', { tone: 'good', key: 'plugin-uac-no' });
            }}
          />
        ) : undefined
      }
    />
  );
}
