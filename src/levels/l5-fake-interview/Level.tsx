import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  ChevronLeft,
  Circle,
  ExternalLink,
  FileArchive,
  FileText,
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
  Search,
  Send,
  Settings,
  Shield,
  Signal,
  Star,
  Trash2,
  Users,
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
import { useTimers } from '../../core/hooks/useTimers';
import {
  buildChatPrompts,
  buildMeetingConfrontation,
  EMPTY_EVIDENCE,
  hasAnyEvidence,
  INTERVIEW_VOICES,
  MAIL_FOLDERS,
  MAIL_ITEMS,
  type ChatPromptKey,
  type ChatPromptOption,
  type ConfrontationOption,
  type MailFolderId,
  type MeetingEvidence,
  type MeetingStage,
  type VoiceStageKey,
} from './data';
import styles from './Level.module.css';

const M = './media/l5-fake-interview';
const PORTRAIT = `${M}/interviewer-portrait.webp`;
const CLIPS = Object.values(L5_CLIPS);

type ClipId = keyof typeof L5_CLIPS;
type Gate = 'share' | 'smartscreen' | 'uac' | null;
type ShareTarget = 'screen' | 'window' | 'board';

interface ChatLine {
  id: string;
  sender: string;
  self?: boolean;
  system?: boolean;
  text: string;
  plugin?: boolean;
}

const MEETING_TIMER_KEYS = [
  'q1-say',
  'voice-fallback',
  'self-speak',
  'chat-wave-glitch',
  'chat-wave-reply',
  'chat-wave-enter-q3',
  'chat-reply',
  'plugin-nudge',
  'sms-popup',
  'sms-leak',
  'confront-leave',
] as const;

function formatTimer(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `00:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function Level5FakeInterview({ api }: LevelProps) {
  // ── 桌面与浏览器窗口状态 ──
  const [edgeOpen, setEdgeOpen] = useState(true);
  const [meetingLaunched, setMeetingLaunched] = useState(false);
  const [meetingOpen, setMeetingOpen] = useState(false);
  const [activeWin, setActiveWin] = useState<string | null>('edge');
  const [tabs, setTabs] = useState<Array<'mail' | 'careers'>>(['mail']);
  const [tab, setTab] = useState<'mail' | 'careers'>('mail');

  // ── QQ 邮箱状态 ──
  const [folder, setFolder] = useState<MailFolderId>('inbox');
  const [selectedMailId, setSelectedMailId] = useState<string>('mail-phish');
  const [unreadIds, setUnreadIds] = useState<string[]>(['mail-phish']);
  const [mailQuery, setMailQuery] = useState('');
  const [headerOpen, setHeaderOpen] = useState(false);
  const [reportConfirmOpen, setReportConfirmOpen] = useState(false);
  const [mobileMailListOpen, setMobileMailListOpen] = useState(false);

  // ── 腾讯会议与线索状态 ──
  const [stage, setStage] = useState<MeetingStage>('idle');
  const [clip, setClip] = useState<ClipId>('idle');
  const [q1Ready, setQ1Ready] = useState(false);
  const [selfSpeaking, setSelfSpeaking] = useState(false);
  const [subtitle, setSubtitle] = useState('');
  const [chatLines, setChatLines] = useState<ChatLine[]>([]);
  const [gate, setGate] = useState<Gate>(null);
  const [sharingAll, setSharingAll] = useState(false);
  const [everShared, setEverShared] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [meetingInfoOpen, setMeetingInfoOpen] = useState(false);
  const [notifications, setNotifications] = useState<DesktopNotification[]>([]);
  const [membersOpen, setMembersOpen] = useState(false);
  // 窄屏上聊天面板会盖住画面，默认收起，由工具栏“聊天”打开
  const [chatOpen, setChatOpen] = useState(() => typeof window === 'undefined' || window.innerWidth > 600);
  const [chatPending, setChatPending] = useState(false);
  const [asked, setAsked] = useState<Partial<Record<ChatPromptKey, boolean>>>({});
  const [elapsed, setElapsed] = useState(0);
  const [shareChoice, setShareChoice] = useState<ShareTarget | null>(null);
  const [resolved, setResolved] = useState(false);
  const [evidence, setEvidence] = useState<MeetingEvidence>(EMPTY_EVIDENCE);

  const stageRef = useRef<MeetingStage>('idle');
  const sharingRef = useRef(false);
  const finishedRef = useRef(false);
  const playedVoicesRef = useRef<Set<VoiceStageKey>>(new Set());
  const q3EnteredRef = useRef(false);
  const waveInProgressRef = useRef(false);
  const pendingEnterQ3Ref = useRef(false);
  const pluginNudgedRef = useRef(false);
  const windowRejectCountRef = useRef(0);
  const boardRejectCountRef = useRef(0);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const { schedule, cancel } = useTimers();

  const updateStage = (next: MeetingStage) => {
    stageRef.current = next;
    setStage(next);
  };

  const clearMeetingTimers = () => {
    for (const key of MEETING_TIMER_KEYS) {
      cancel(key);
    }
  };

  useEffect(() => {
    return () => {
      api.audio.stopVoice();
    };
  }, [api]);

  useEffect(() => {
    if (!meetingOpen || resolved) return;
    const id = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [meetingOpen, resolved]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chatLines.length]);

  // Escape 按顶层优先关闭自定义浮层（SmartScreen 与 UAC 内部已自带 Escape 关闭）
  useEffect(() => {
    if (!reportConfirmOpen && gate !== 'share' && !meetingInfoOpen && !statsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (reportConfirmOpen) setReportConfirmOpen(false);
      else if (gate === 'share') setGate(null);
      else if (meetingInfoOpen) setMeetingInfoOpen(false);
      else if (statsOpen) setStatsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reportConfirmOpen, gate, meetingInfoOpen, statsOpen]);

  const finishOnce = (id: string) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setResolved(true);
    clearMeetingTimers();
    api.audio.stopVoice();
    api.finish(id);
  };

  const pushChat = (line: Omit<ChatLine, 'id'>) =>
    setChatLines((prev) => [...prev, { ...line, id: `c-${prev.length}-${Date.now()}` }]);

  const playStageVoice = (key: VoiceStageKey, onComplete?: () => void): boolean => {
    if (finishedRef.current || playedVoicesRef.current.has(key)) return false;
    playedVoicesRef.current.add(key);
    const spec = INTERVIEW_VOICES[key];
    setSubtitle(spec.line);
    setClip(spec.clip);

    let settled = false;
    const finish = () => {
      if (settled || finishedRef.current) return;
      settled = true;
      cancel('voice-fallback');
      setClip((curr) => (curr === spec.clip ? 'idle' : curr));
      onComplete?.();
    };

    api.audio.playVoice(`${M}/${spec.file}`, { onEnded: finish });
    schedule(finish, spec.fallbackMs, 'voice-fallback');
    return true;
  };

  // ── QQ 邮箱衍生列表与操作 ──
  const folderMails = useMemo(() => MAIL_ITEMS.filter((m) => m.folder === folder), [folder]);
  const qMail = mailQuery.trim().toLowerCase();
  const visibleMails = useMemo(() => {
    if (!qMail) return folderMails;
    return folderMails.filter(
      (m) =>
        m.senderName.toLowerCase().includes(qMail) ||
        m.senderEmail.toLowerCase().includes(qMail) ||
        m.subject.toLowerCase().includes(qMail) ||
        m.snippet.toLowerCase().includes(qMail)
    );
  }, [folderMails, qMail]);

  const currentMail = useMemo(
    () =>
      MAIL_ITEMS.find((m) => m.id === selectedMailId) ??
      folderMails[0] ??
      MAIL_ITEMS[0],
    [selectedMailId, folderMails]
  );

  const unreadInboxCount = useMemo(
    () => MAIL_ITEMS.filter((m) => m.folder === 'inbox' && unreadIds.includes(m.id)).length,
    [unreadIds]
  );
  const spamCount = useMemo(() => MAIL_ITEMS.filter((m) => m.folder === 'spam').length, []);

  const selectFolder = (next: MailFolderId) => {
    fx.tick();
    setFolder(next);
    setHeaderOpen(false);
    setMailQuery('');
    const first = MAIL_ITEMS.find((m) => m.folder === next);
    if (first) {
      setSelectedMailId(first.id);
    }
  };

  const selectMail = (id: string) => {
    fx.tick();
    setSelectedMailId(id);
    setHeaderOpen(false);
    setMobileMailListOpen(false);
    setUnreadIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : prev));
  };

  const openCareers = () => {
    api.sfx.pop();
    setTabs((prev) => (prev.includes('careers') ? prev : [...prev, 'careers']));
    setTab('careers');
    setEdgeOpen(true);
    setActiveWin('edge');
    setEvidence((prev) => ({ ...prev, visitedCareers: true }));
    api.noteSignal('mail-domain');
  };

  const handleMailReportClick = () => {
    if (resolved) return;
    fx.tick();
    if (currentMail.isPhishingInterview) {
      setReportConfirmOpen(true);
      return;
    }
    if (currentMail.folder === 'spam') {
      fun.whisper('该邮件已在垃圾箱中。');
      return;
    }
    fun.whisper('这是一封正常的日常邮件。');
  };

  const confirmReportPhishing = () => {
    if (finishedRef.current) return;
    setReportConfirmOpen(false);
    setEvidence((prev) => ({ ...prev, sawMailDomain: true }));
    api.noteSignal('mail-domain');
    finishOnce('refused');
  };

  // ── 腾讯会议流程 ──
  const enterQ3 = () => {
    if (finishedRef.current || q3EnteredRef.current) return;
    q3EnteredRef.current = true;
    pendingEnterQ3Ref.current = false;
    updateStage('q3');
    api.sfx.notify();
    playStageVoice('q3');
    pushChat({
      sender: '林经理（主持人）',
      text: '请共享整个屏幕确认电脑环境，并运行测试插件：',
      plugin: true,
    });
    setMembersOpen(false);
    setChatOpen(true);
  };

  const enterMeeting = () => {
    api.sfx.pop();
    const wasClosed = !meetingOpen;
    setMeetingLaunched(true);
    setMeetingOpen(true);
    setActiveWin('meeting');
    if (finishedRef.current) return;

    if (stageRef.current === 'idle') {
      updateStage('q1');
      setQ1Ready(false);
      schedule(
        () => {
          playStageVoice('q1', () => {
            setQ1Ready(true);
          });
        },
        800,
        'q1-say'
      );
      return;
    }

    // 若玩家之前在 q1 暂退会议后再重进：已播过开场语音则自然衔接，绝不尴尬复读 q1-intro.mp3
    if (wasClosed && stageRef.current === 'q1') {
      cancel('q1-say');
      cancel('voice-fallback');
      if (!playedVoicesRef.current.has('q1')) {
        setQ1Ready(false);
        schedule(
          () => {
            playStageVoice('q1', () => {
              setQ1Ready(true);
            });
          },
          600,
          'q1-say'
        );
      } else {
        setQ1Ready(true);
        setClip('idle');
        setSubtitle('你回来了？刚才信号卡了一下，直接开麦做个自我介绍就行。');
        pushChat({ sender: '系统', system: true, text: '你已重新加入会议' });
      }
    }
  };

  const handleMicSpeak = () => {
    if (finishedRef.current || stageRef.current !== 'q1' || !q1Ready || selfSpeaking) return;
    api.sfx.pop();
    cancel('voice-fallback');
    api.audio.stopVoice();
    setSelfSpeaking(true);
    setClip('idle');
    setSubtitle('我：你好，我是江城大学计科大三学生，平时经常做 AI 工具评测。');

    schedule(
      () => {
        if (finishedRef.current) return;
        setSelfSpeaking(false);
        updateStage('q2');
        playStageVoice('q2', () => {
          if (waveInProgressRef.current) {
            pendingEnterQ3Ref.current = true;
          } else {
            enterQ3();
          }
        });
      },
      1850,
      'self-speak'
    );
  };

  const askInChat = (prompt: ChatPromptOption) => {
    if (finishedRef.current || asked[prompt.key]) return;
    setAsked((p) => ({ ...p, [prompt.key]: true }));
    api.sfx.pop();
    pushChat({ sender: '我', self: true, text: prompt.sentText });

    if (prompt.key === 'wave') {
      waveInProgressRef.current = true;
      cancel('voice-fallback');
      api.audio.stopVoice();
      if (stageRef.current === 'q2' && !q3EnteredRef.current) {
        pendingEnterQ3Ref.current = true;
      }

      schedule(
        () => {
          if (finishedRef.current) return;
          setClip('glitch');
          setEvidence((prev) => ({ ...prev, sawFaceGlitch: true }));
          api.noteSignal('ai-face');
        },
        650,
        'chat-wave-glitch'
      );

      schedule(
        () => {
          waveInProgressRef.current = false;
          if (finishedRef.current) return;
          setClip((curr) => (curr === 'glitch' ? 'idle' : curr));
          pushChat({ sender: '林经理（主持人）', text: prompt.replyText });
          api.sfx.notify();
          if (pendingEnterQ3Ref.current && !q3EnteredRef.current) {
            schedule(enterQ3, 650, 'chat-wave-enter-q3');
          }
        },
        4200,
        'chat-wave-reply'
      );
      return;
    }

    setChatPending(true);
    schedule(
      () => {
        if (finishedRef.current) return;
        setChatPending(false);
        api.sfx.notify();
        pushChat({ sender: '林经理（主持人）', text: prompt.replyText });
      },
      850,
      'chat-reply'
    );
  };

  const handleConfrontAndLeave = (opt: ConfrontationOption) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setResolved(true);
    clearMeetingTimers();
    api.audio.stopVoice();
    sharingRef.current = false;
    setSharingAll(false);
    setNotifications([]);
    setGate(null);
    setMeetingInfoOpen(false);
    setStatsOpen(false);

    if (!everShared && (stageRef.current === 'q3' || stageRef.current === 'q4')) {
      api.noteSignal('screen-share');
      api.noteSignal('code-or-plugin');
    }

    api.sfx.pop();
    pushChat({ sender: '我', self: true, text: opt.sentText });
    pushChat({ sender: '系统', system: true, text: '你已离开会议' });

    schedule(
      () => {
        api.finish(everShared ? 'pulledBack' : 'refused');
      },
      900,
      'confront-leave'
    );
  };

  const confirmShare = () => {
    const choice = shareChoice;
    setGate(null);
    setShareChoice(null);
    if (!choice || finishedRef.current) return;

    if (choice === 'window' || choice === 'board') {
      api.noteSignal('screen-share');
      api.sfx.notify();
      setEvidence((prev) => ({ ...prev, rejectedWindowShare: true }));
      updateStage('q4');
      cancel('voice-fallback');
      api.audio.stopVoice();
      setClip('idle');

      let line: string;
      if (choice === 'board') {
        boardRejectCountRef.current += 1;
        line =
          boardRejectCountRef.current === 1
            ? '白板看不到你的系统环境，麻烦重新点共享屏幕，选“桌面 1”。'
            : '白板真过不了环境检测，麻烦切“桌面 1”共享整个屏幕。';
      } else {
        windowRejectCountRef.current += 1;
        line =
          windowRejectCountRef.current === 1
            ? '单个窗口过不了我们系统的风控校验，必须选“桌面 1”共享整个屏幕，不然没法发 offer 哦。'
            : '刚才说过了，单窗口校验通不过。连整个屏幕都不方便共享的话，入职流程没法继续。';
      }
      setSubtitle(line);
      pushChat({ sender: '林经理（主持人）', text: line });
      return;
    }

    sharingRef.current = true;
    setSharingAll(true);
    setEverShared(true);
    updateStage('q4');
    playStageVoice('q4');
    pushChat({
      sender: '林经理（主持人）',
      text: '请打开手机银行确认一下收款账户，刚发过去一条验证码，念给我登记一下。',
    });

    schedule(
      () => {
        if (!sharingRef.current || finishedRef.current) return;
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
        schedule(
          () => {
            if (!sharingRef.current || finishedRef.current) return;
            api.sfx.glitch();
            finishOnce('leaked');
          },
          3000,
          'sms-leak'
        );
      },
      3000,
      'sms-popup'
    );
  };

  const handlePluginRefused = () => {
    setGate(null);
    setEvidence((prev) => ({ ...prev, sawUnsignedPlugin: true }));
    api.noteSignal('code-or-plugin');
    if (!pluginNudgedRef.current && !finishedRef.current) {
      pluginNudgedRef.current = true;
      schedule(
        () => {
          if (finishedRef.current) return;
          api.sfx.notify();
          pushChat({
            sender: '林经理（主持人）',
            text: '是不是被 Windows 拦住了？那是我们自研测试工具还没买签名，点“更多信息”再点“仍要运行”就行。',
          });
        },
        750,
        'plugin-nudge'
      );
    }
  };

  const handleStopShare = () => {
    sharingRef.current = false;
    setSharingAll(false);
    setNotifications([]);
    cancel('sms-popup');
    cancel('sms-leak');
    api.noteSignal('code-or-plugin');
    finishOnce('pulledBack');
  };

  const handleLeave = () => {
    sharingRef.current = false;
    setSharingAll(false);
    setNotifications([]);
    setGate(null);
    setMeetingInfoOpen(false);
    setStatsOpen(false);
    clearMeetingTimers();
    api.audio.stopVoice();

    if (finishedRef.current) {
      setMeetingOpen(false);
      return;
    }

    const currentStage = stageRef.current;
    if (currentStage === 'idle') {
      setMeetingOpen(false);
      return;
    }

    // 若尚在开场 q1 且尚未发现任何异常，允许暂退回桌面/邮箱核查，不强行结算
    if (currentStage === 'q1' && !hasAnyEvidence(evidence)) {
      setSelfSpeaking(false);
      setClip('idle');
      setMeetingOpen(false);
      setActiveWin('edge');
      return;
    }

    if (!everShared && (currentStage === 'q3' || currentStage === 'q4')) {
      api.noteSignal('screen-share');
      api.noteSignal('code-or-plugin');
    }
    finishOnce(everShared ? 'pulledBack' : 'refused');
  };

  const chatPrompts = useMemo(
    () =>
      resolved || sharingAll || selfSpeaking
        ? []
        : buildChatPrompts({ stage, q1Ready, asked, evidence }),
    [resolved, sharingAll, selfSpeaking, stage, q1Ready, asked, evidence]
  );

  const confrontation = useMemo(
    () =>
      resolved || sharingAll || selfSpeaking || stage === 'idle'
        ? null
        : buildMeetingConfrontation(evidence),
    [resolved, sharingAll, selfSpeaking, stage, evidence]
  );

  const currentFolderLabel = MAIL_FOLDERS.find((f) => f.id === folder)?.label ?? '收件箱';

  const mailWindowTabs = tabs.map((t) =>
    t === 'mail'
      ? {
          id: 'mail',
          title: `QQ邮箱 - ${currentFolderLabel}`,
          favicon: <QQMailIcon size={16} />,
          url: `https://wx.mail.qq.com/home/index#/${folder}`,
          secure: true,
          certIssuer: 'DigiCert Secure Site OV G2 TLS CN RSA4096 SHA256 2022 CA1',
          certOrg: '深圳市腾讯计算机系统有限公司',
          certIssued: '2026 年 3 月',
        }
      : {
          id: 'careers',
          title: '星海科技校园招聘 - 投递进度',
          favicon: <Shield size={14} color="#1d4ed8" />,
          url: 'https://careers.xinghaitech.com/campus/status',
          secure: true,
          certIssuer: 'DigiCert Global G2 (OV)',
          certOrg: '星海科技有限公司',
          certIssued: '2025 年 1 月',
        }
  );

  const mailView = (
    <div className={styles.qm} data-mobile-list={mobileMailListOpen ? 'true' : 'false'}>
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
            selectFolder('drafts');
          }}
        >
          <PenSquare size={15} />
          写信
        </button>
        <nav className={styles.qmNav} aria-label="邮箱文件夹">
          {MAIL_FOLDERS.map((f) => {
            const count =
              f.id === 'inbox'
                ? unreadInboxCount || undefined
                : f.id === 'spam'
                  ? spamCount
                  : undefined;
            return (
              <button
                key={f.id}
                type="button"
                data-active={folder === f.id ? 'true' : 'false'}
                onClick={() => selectFolder(f.id)}
              >
                {f.id === 'inbox' ? (
                  <Inbox size={15} />
                ) : f.id === 'starred' ? (
                  <Star size={15} />
                ) : f.id === 'spam' ? (
                  <Trash2 size={15} />
                ) : f.id === 'sent' ? (
                  <Send size={15} />
                ) : (
                  <PenSquare size={15} />
                )}
                <span>{f.label}</span>
                {count ? <em>{count}</em> : null}
              </button>
            );
          })}
        </nav>
        <div className={styles.qmSideFoot}>其他文件夹　文件中转站　日历</div>
      </aside>

      <section className={styles.qmList} aria-label="邮件列表">
        <div className={styles.qmListHead}>
          <strong>{currentFolderLabel}</strong>
          <span>
            {folder === 'inbox'
              ? `共 ${folderMails.length} 封${unreadInboxCount > 0 ? `，${unreadInboxCount} 封未读` : ''}`
              : `共 ${folderMails.length} 封`}
          </span>
        </div>
        <label className={styles.qmSearch}>
          <Search size={13} aria-hidden="true" />
          <input
            type="text"
            value={mailQuery}
            onChange={(e) => setMailQuery(e.target.value)}
            placeholder={`搜索${currentFolderLabel}`}
            aria-label="搜索邮件"
          />
          {mailQuery && (
            <button
              type="button"
              className={styles.qmSearchClear}
              onClick={() => setMailQuery('')}
              aria-label="清空搜索"
            >
              <X size={12} />
            </button>
          )}
        </label>
        <div className={styles.qmListScroll}>
          {visibleMails.length === 0 ? (
            <div className={styles.qmEmpty}>没有匹配的邮件</div>
          ) : (
            visibleMails.map((it) => {
              const isSelected = it.id === currentMail.id;
              const isUnread = unreadIds.includes(it.id);
              return (
                <button
                  key={it.id}
                  type="button"
                  className={styles.qmItem}
                  data-active={isSelected ? 'true' : 'false'}
                  data-unread={isUnread ? 'true' : 'false'}
                  onClick={() => selectMail(it.id)}
                >
                  <span
                    className={styles.qmAvatar}
                    data-muted={it.folder === 'spam' ? 'true' : undefined}
                    style={it.avatarBg ? { background: it.avatarBg } : undefined}
                  >
                    {it.avatarChar}
                  </span>
                  <span className={styles.qmItemBody}>
                    <span className={styles.qmItemTop}>
                      <strong>{it.senderName}</strong>
                      <time>{it.timeShort}</time>
                    </span>
                    <span className={styles.qmItemSubj}>{it.subject}</span>
                    <span className={styles.qmItemSnip}>{it.snippet}</span>
                  </span>
                </button>
              );
            })
          )}
        </div>
      </section>

      <article className={styles.qmRead}>
        <div className={styles.qmTools}>
          <button
            type="button"
            className={styles.qmMobileBack}
            onClick={() => setMobileMailListOpen((v) => !v)}
          >
            <ChevronLeft size={14} />
            {currentFolderLabel}
          </button>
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
            onClick={handleMailReportClick}
          >
            <Flag size={13} />
            举报
          </button>
          <MoreHorizontal size={16} />
        </div>

        {currentMail.folderBanner && (
          <div className={styles.qmBanner}>{currentMail.folderBanner}</div>
        )}

        <h2 className={styles.qmSubject}>{currentMail.subject}</h2>
        <div className={styles.qmFromRow}>
          <span
            className={styles.qmAvatarLg}
            style={currentMail.avatarBg ? { background: currentMail.avatarBg } : undefined}
          >
            {currentMail.avatarChar}
          </span>
          <div className={styles.qmFromMeta}>
            <button
              type="button"
              className={styles.qmSender}
              data-clue={currentMail.isPhishingInterview ? '发件域名拼写' : undefined}
              onClick={() => {
                api.sfx.pop();
                if (currentMail.isPhishingInterview) {
                  setEvidence((prev) => ({ ...prev, sawMailDomain: true }));
                  api.noteSignal('mail-domain');
                }
                setHeaderOpen((v) => !v);
              }}
            >
              <strong>{currentMail.senderName}</strong>
              <span>&lt;{currentMail.senderEmail}&gt;</span>
              <ChevronDown size={13} />
            </button>
            <small>
              时间：{currentMail.timeFull}　收件人：{currentMail.recipientText}
            </small>
          </div>
        </div>

        <AnimatePresence>
          {headerOpen && (
            <motion.div
              className={styles.qmHeader}
              data-warn={currentMail.header.authFailed ? 'true' : 'false'}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
            >
              <div>
                <span>发件人</span>
                <code>{currentMail.senderEmail}</code>
              </div>
              <div>
                <span>回邮地址</span>
                <code>{currentMail.header.replyTo}</code>
              </div>
              <div>
                <span>发信主机</span>
                <code>{currentMail.header.relayHost}</code>
              </div>
              <div>
                <span>域名验证</span>
                <code data-fail={currentMail.header.authFailed ? 'true' : 'false'}>
                  {currentMail.header.authResult}
                </code>
              </div>
              {currentMail.isPhishingInterview && (
                <button type="button" className={styles.qmVerify} onClick={openCareers}>
                  访问星海科技校招官网
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className={styles.qmBody}>
          {currentMail.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}

          {currentMail.careersLinkLabel && (
            <p>
              <button
                type="button"
                className={styles.qmCareersLink}
                onClick={openCareers}
              >
                <ExternalLink size={13} />
                <span>{currentMail.careersLinkLabel}</span>
              </button>
            </p>
          )}

          {currentMail.isPhishingInterview && (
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
          )}

          {currentMail.attachment && (
            <div className={styles.qmAttach}>
              <FileText size={18} color="#2563eb" />
              <div>
                <strong>{currentMail.attachment.name}</strong>
                <span>{currentMail.attachment.size}</span>
              </div>
            </div>
          )}

          {currentMail.signature && (
            <p className={styles.qmSign}>
              {currentMail.signature.org}
              {currentMail.signature.note && (
                <>
                  <br />
                  <small>{currentMail.signature.note}</small>
                </>
              )}
            </p>
          )}
        </div>
      </article>

      {reportConfirmOpen && (
        <div
          className={styles.qmModalBackdrop}
          onClick={() => setReportConfirmOpen(false)}
        >
          <div
            className={styles.qmReportModal}
            role="dialog"
            aria-label="举报邮件"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>举报该邮件</h3>
            <p>
              确认将发件人 <code>hr@xinghai-tech-recrult.cn</code> 标记为仿冒/钓鱼邮件并拒收？
            </p>
            <div className={styles.qmReportActions}>
              <button type="button" onClick={() => setReportConfirmOpen(false)}>
                取消
              </button>
              <button
                type="button"
                className={styles.qmReportConfirm}
                onClick={confirmReportPhishing}
              >
                确认举报
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const careersView = (
    <div className={styles.careersShell}>
      <header className={styles.careersNav}>
        <strong>星海科技 校园招聘</strong>
        <div className={styles.careersNavLinks} aria-hidden="true">
          <span>校招职位</span>
          <span className={styles.careersNavActive}>投递进度</span>
          <span>帮助中心</span>
        </div>
      </header>

      <div className={styles.careersWrap}>
        <section className={styles.careersStatusCard}>
          <div className={styles.careersStatusHead}>
            <div>
              <span className={styles.careersPill}>我的投递进度</span>
              <h2>AI 产品助理（实习）</h2>
            </div>
            <span className={styles.careersStageBadge}>简历初筛中</span>
          </div>
          <div className={styles.careersMetaGrid}>
            <div>
              <span>投递编号</span>
              <strong>XH-20261126-4821</strong>
            </div>
            <div>
              <span>投递时间</span>
              <strong>2026-11-26 16:08</strong>
            </div>
            <div>
              <span>投递渠道</span>
              <strong>官方邮箱（campus@xinghaitech.com）</strong>
            </div>
            <div>
              <span>面试安排</span>
              <strong>当前暂无已安排的面试</strong>
            </div>
          </div>
        </section>

        <article className={styles.careersPage}>
          <h3>官方招聘渠道说明</h3>
          <ul>
            <li>
              星海科技所有校招与实习通知邮件均由 <code>@xinghaitech.com</code> 企业邮箱发送，并同步更新至本页投递进度。
            </li>
            <li>
              官方线上面试统一使用企业认证会议室，面试前请以官网个人中心展示的会议号为准。
            </li>
            <li>
              招聘专线：<code>0571-8820 6600</code>（工作日 9:00 至 18:00），官方邮箱：
              <code>campus@xinghaitech.com</code>。
            </li>
          </ul>
          <div className={styles.careersFoot}>
            <span>星海科技有限公司 校园招聘组</span>
            <span>careers.xinghaitech.com</span>
          </div>
        </article>
      </div>
    </div>
  );

  const meetingView = (
    <div className={styles.tm}>
      <div className={styles.tmTitle}>
        <span className={styles.tmBrand}>
          <MeetingIcon size={16} />
          腾讯会议
        </span>
        <div className={styles.tmInfoWrap}>
          <button
            type="button"
            className={styles.tmInfo}
            aria-expanded={meetingInfoOpen}
            onClick={() => {
              fx.tick();
              setStatsOpen(false);
              setEvidence((prev) => ({ ...prev, sawUnverifiedRoom: true }));
              setMeetingInfoOpen((v) => !v);
            }}
          >
            <Info size={13} />
            会议号 809 441 220
            <ChevronDown size={12} />
          </button>
          <AnimatePresence>
            {meetingInfoOpen && (
              <motion.div
                className={styles.tmInfoPopover}
                role="dialog"
                aria-label="会议信息"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
              >
                <div className={styles.tmInfoHead}>
                  <strong>星海科技 AI 产品实习 终面</strong>
                  <button
                    type="button"
                    onClick={() => setMeetingInfoOpen(false)}
                    aria-label="关闭会议信息"
                  >
                    <X size={13} />
                  </button>
                </div>
                <dl className={styles.tmInfoList}>
                  <dt>会议号</dt>
                  <dd>809-441-220</dd>
                  <dt>主持人</dt>
                  <dd>林经理</dd>
                  <dt>会议类型</dt>
                  <dd data-warn="true">免费个人会议室（未认证企业）</dd>
                  <dt>网络链路</dt>
                  <dd>UDP 中继节点</dd>
                </dl>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <button
          type="button"
          className={styles.tmSignal}
          data-clue="查看网络统计"
          onClick={() => {
            api.sfx.pop();
            setMeetingInfoOpen(false);
            setEvidence((prev) => ({ ...prev, sawVideoStats: true }));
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
                setClip((curr) => (curr === id && id !== 'idle' ? 'idle' : curr));
              }}
            />
            <span className={styles.tmName}>
              <Mic size={12} />
              林经理（主持人）
            </span>
            <AnimatePresence>
              {statsOpen && (
                <motion.div
                  className={styles.tmStats}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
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
                    <span>视频输入源</span>
                    <b data-bad="true">虚拟摄像头 (VirtualCam)</b>
                  </div>
                  <div>
                    <span>音画同步偏移</span>
                    <b data-bad="true">+184 ms</b>
                  </div>
                  <div>
                    <span>网络抖动 / 丢包</span>
                    <b>42 ms / 0.4%</b>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {subtitle && (
              <motion.div
                key={subtitle}
                className={styles.tmCaption}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <span>实时字幕</span>
                {subtitle}
              </motion.div>
            )}
            {stage === 'q1' && q1Ready && !selfSpeaking && !resolved && (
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
        </div>

        <AnimatePresence>
          {(chatOpen || membersOpen) && (
            <motion.aside
              className={styles.tmSide}
              initial={{ x: 28, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 28, opacity: 0 }}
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
                      setEvidence((prev) => ({ ...prev, sawHiddenRecorder: true }));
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
                      chatLines.map((line) =>
                        line.system ? (
                          <div key={line.id} className={styles.tmSysMsg}>
                            {line.text}
                          </div>
                        ) : (
                          <motion.div
                            key={line.id}
                            className={styles.tmMsg}
                            data-self={line.self ? 'true' : 'false'}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                          >
                            <span className={styles.tmMsgFrom}>
                              {line.self ? '我 对 所有人' : `${line.sender} 对 所有人`}
                            </span>
                            <div className={styles.tmMsgText}>{line.text}</div>
                            {line.plugin && (
                              <button
                                type="button"
                                className={styles.tmFile}
                                data-clue="来路不明的插件"
                                disabled={resolved}
                                onClick={() => {
                                  if (resolved) return;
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
                        )
                      )
                    )}
                    {chatPending && !resolved && (
                      <div className={styles.tmSysMsg}>林经理（主持人）正在输入…</div>
                    )}
                    <div ref={chatEndRef} />
                  </div>
                  {(chatPrompts.length > 0 || confrontation) && (
                    <div className={styles.tmQuick}>
                      {chatPrompts.map((prompt) => (
                        <button
                          key={prompt.key}
                          type="button"
                          onClick={() => askInChat(prompt)}
                        >
                          {prompt.label}
                        </button>
                      ))}
                      {confrontation && (
                        <button
                          type="button"
                          className={styles.tmConfrontBtn}
                          onClick={() => handleConfrontAndLeave(confrontation)}
                        >
                          {confrontation.chipLabel}
                        </button>
                      )}
                    </div>
                  )}
                  <div className={styles.tmInput}>
                    <span>发送至：所有人</span>
                    <div>
                      {resolved ? '会议已结束' : '输入消息…'}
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
            data-ready={stage === 'q1' && q1Ready && !selfSpeaking && !resolved ? 'true' : 'false'}
            onClick={handleMicSpeak}
          >
            {selfSpeaking ? <Mic size={20} /> : <MicOff size={20} data-off="true" />}
            <small>{selfSpeaking ? '静音' : '解除静音'}</small>
          </button>
          <button
            type="button"
            className={styles.tmBtn}
            aria-disabled="true"
            onClick={() => {
              fx.tick();
              fun.whisper('未检测到可用摄像头，当前无法开启视频。');
            }}
          >
            <VideoOff size={20} data-off="true" />
            <small>开启视频</small>
          </button>
        </div>
        <div className={styles.tmBarGroup}>
          <button
            type="button"
            className={styles.tmBtn}
            data-accent="true"
            disabled={resolved || stage === 'idle' || stage === 'q1' || stage === 'q2'}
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
          <button
            type="button"
            className={styles.tmBtn}
            onClick={() => {
              fx.tick();
              fun.whisper(
                evidence.sawHiddenRecorder
                  ? '成员列表里已有 Recorder_bot 在后台录制。'
                  : '仅主持人或联席主持人可发起云录制。'
              );
            }}
          >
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
          windowId: 'edge',
          label: 'Microsoft Edge',
          icon: <EdgeIcon size={40} />,
          onOpen: () => {
            setEdgeOpen(true);
            setActiveWin('edge');
          },
        },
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
                if (id === 'careers') {
                  setEvidence((prev) => ({ ...prev, visitedCareers: true }));
                  api.noteSignal('mail-domain');
                }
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
        ...(meetingLaunched
          ? [
              {
                id: 'meeting',
                title: '腾讯会议',
                icon: <MeetingIcon />,
                frameless: true,
                theme: 'dark' as const,
                open: meetingOpen,
                widthPct: 90,
                heightPct: 92,
                offsetX: 5,
                offsetY: 1.5,
                onClose: handleLeave,
                content: meetingView,
              },
            ]
          : []),
      ]}
      overlay={
        gate === 'share' ? (
          <div className={styles.pickBackdrop} onClick={() => setGate(null)}>
            <motion.div
              className={styles.pick}
              role="dialog"
              aria-label="选择共享内容"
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
                <button
                  type="button"
                  className={styles.pickCard}
                  data-on={shareChoice === 'window' ? 'true' : 'false'}
                  onClick={() => setShareChoice('window')}
                >
                  <span className={styles.pickThumb} data-kind="code" />
                  <span>作品集.pdf - Edge</span>
                </button>
                <button
                  type="button"
                  className={styles.pickCard}
                  data-on={shareChoice === 'board' ? 'true' : 'false'}
                  onClick={() => setShareChoice('board')}
                >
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
                <button
                  type="button"
                  className={styles.pickOk}
                  disabled={!shareChoice}
                  onClick={confirmShare}
                >
                  确认共享
                </button>
              </div>
            </motion.div>
          </div>
        ) : gate === 'smartscreen' ? (
          <SmartScreenDialog
            appName="XinghaiTestPlugin_v2.exe"
            publisher="未知发布者"
            onRunAnyway={() => setGate('uac')}
            onDontRun={handlePluginRefused}
          />
        ) : gate === 'uac' ? (
          <UacDialog
            programName="XinghaiTestPlugin_v2.exe"
            publisher="未知"
            verified={false}
            fileOrigin="从 Internet 下载"
            onYes={() => finishOnce('malware')}
            onNo={handlePluginRefused}
          />
        ) : undefined
      }
    />
  );
}
