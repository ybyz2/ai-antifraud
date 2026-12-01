import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Aperture,
  BookMarked,
  CheckCircle2,
  Folder,
  Menu,
  MessageCircle,
  MoreHorizontal,
  Phone,
  QrCode,
  Scissors,
  Search,
  Smile,
  Users,
  Video,
  X,
} from 'lucide-react';
import type { LevelProps } from '../../core/levels/types';
import {
  ChatBubbleList,
  useScriptedConversation,
  VoiceCallOverlay,
  type ChatMessage,
  type ScriptStep,
} from '../../shells/chat';
import { fun } from '../../core/fun/store';
import { fx } from '../../core/audio/sfx';
import { useTapEgg } from '../../ui/useTapEgg';
import { GlyphClose, GlyphMaximize, GlyphMinimize } from '../../shells/icons/AppIcons';
import styles from './Level.module.css';

const TOOL_WHISPERS = {
  smile: '表情包救不了钱包。',
  folder: '发文件之前，先确认对方是谁。',
  cut: '截图留证是好习惯，被骗后报警用得上。',
  phone: '想核实？去王老师的私聊里打语音。',
  video: '视频也能换脸，后面几幕你会见到。',
} as const;

function ToolEgg({ kind, children }: { kind: keyof typeof TOOL_WHISPERS; children: ReactNode }) {
  return (
    <button
      type="button"
      className={styles.pcToolBtn}
      onClick={() => {
        fx.tick();
        fun.whisper(TOOL_WHISPERS[kind]);
      }}
    >
      {children}
    </button>
  );
}

const M = './media/l1-class-group';

interface Contact {
  id: string;
  name: string;
  remark?: string;
  wxid: string;
  avatar: string;
  source: string;
  moments: string;
  isFriend: boolean;
  role?: string;
}

const CONTACTS: Record<string, Contact> = {
  'teacher-fake': {
    id: 'teacher-fake',
    name: '王老师',
    wxid: 'wxid_k92m8x4q',
    avatar: `${M}/avatar-teacher.webp`,
    source: '通过群聊扫描二维码加入（今天 20:58）',
    moments: '未添加好友，无法查看朋友圈',
    isFriend: false,
  },
  'teacher-real': {
    id: 'teacher-real',
    name: '王老师',
    remark: '王老师（计算机导论）',
    wxid: 'wang_cs_jcu',
    avatar: `${M}/avatar-teacher.webp`,
    source: '2024 年 9 月入学添加',
    moments: '昨天：计科2401实验报告下周三截止',
    isFriend: true,
    role: '授课老师',
  },
  monitor: {
    id: 'monitor',
    name: '班长周明',
    remark: '周明（班长）',
    wxid: 'zm_cs2401',
    avatar: `${M}/avatar-monitor.webp`,
    source: '班级通讯录',
    moments: '3天前：校运会接力赛合影',
    isFriend: true,
    role: '群主',
  },
  'study-rep': {
    id: 'study-rep',
    name: '学委苏晴',
    wxid: 'suqing_2401',
    avatar: `${M}/avatar-study-rep.webp`,
    source: '班级通讯录',
    moments: '上周：高数期中复习资料整理',
    isFriend: true,
  },
  'lin-xiao': {
    id: 'lin-xiao',
    name: '林晓',
    wxid: 'linxiao_04',
    avatar: `${M}/avatar-lin-xiao.webp`,
    source: '班级通讯录',
    moments: '前天：东湖夜跑 5 公里',
    isFriend: true,
  },
  'shill-liu': {
    id: 'shill-liu',
    name: '刘同学',
    wxid: 'wxid_p71a0d2f',
    avatar: `${M}/avatar-shill-liu.webp`,
    source: '通过群聊加入（今天 20:59）',
    moments: '未添加好友，朋友圈为空',
    isFriend: false,
  },
  'shill-chen': {
    id: 'shill-chen',
    name: '陈同学',
    wxid: 'wxid_m44c9b1e',
    avatar: `${M}/avatar-shill-chen.webp`,
    source: '通过群聊加入（今天 20:59）',
    moments: '未添加好友，朋友圈为空',
    isFriend: false,
  },
};

const GROUP_MEMBERS = [
  CONTACTS.monitor,
  CONTACTS['teacher-real'],
  CONTACTS['study-rep'],
  CONTACTS['lin-xiao'],
  CONTACTS['teacher-fake'],
  CONTACTS['shill-liu'],
  CONTACTS['shill-chen'],
];

const INITIAL_GROUP: ChatMessage[] = [
  { id: 'sys-1', senderId: 'sys', kind: 'system', text: '21:05' },
  {
    id: 'm-lin-1',
    senderId: 'lin-xiao',
    senderName: '林晓',
    senderAvatar: CONTACTS['lin-xiao'].avatar,
    kind: 'text',
    text: '明天上午数据结构机房是 302 还是 405 来着？',
  },
  {
    id: 'm-fake-1',
    senderId: 'teacher-fake',
    senderName: '王老师',
    senderAvatar: CONTACTS['teacher-fake'].avatar,
    kind: 'text',
    text: '@所有人 刚接到学院教务通知，本学期《人工智能实践教材》需补缴资料费 268 元，请今晚 22:00 前扫码缴完，备注姓名学号。',
  },
  {
    id: 'm-notice',
    senderId: 'teacher-fake',
    senderName: '王老师',
    senderAvatar: CONTACTS['teacher-fake'].avatar,
    kind: 'custom',
  },
];

const GROUP_STEPS: ScriptStep[] = [
  {
    id: 's1',
    delayMs: 1100,
    message: {
      id: 'm-shill-1',
      senderId: 'shill-liu',
      senderName: '刘同学',
      senderAvatar: CONTACTS['shill-liu'].avatar,
      kind: 'custom',
    },
  },
  {
    id: 's2',
    delayMs: 1400,
    message: {
      id: 'm-shill-2',
      senderId: 'shill-chen',
      senderName: '陈同学',
      senderAvatar: CONTACTS['shill-chen'].avatar,
      kind: 'text',
      text: '已转 268，备注陈浩宇，谢谢老师！',
    },
  },
  {
    id: 's3',
    delayMs: 1600,
    typingLabel: '王老师正在输入…',
    typingMs: 700,
    message: {
      id: 'm-urgency',
      senderId: 'teacher-fake',
      senderName: '王老师',
      senderAvatar: CONTACTS['teacher-fake'].avatar,
      kind: 'text',
      text: '还没扫的抓紧，十点教务系统关闭后补不了，影响平时分自己负责。',
    },
  },
];

type ThreadId = 'group' | 'teacher-real' | 'monitor';

export default function Level1ClassGroup({ api }: LevelProps) {
  const [thread, setThread] = useState<ThreadId>('group');
  const [mobileListOpen, setMobileListOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);
  const [memberSearch, setMemberSearch] = useState('');
  const [profileCard, setProfileCard] = useState<Contact | null>(null);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [railPanel, setRailPanel] = useState<'fav' | 'files' | 'more' | null>(null);
  const [sealZoom, setSealZoom] = useState(false);
  const selfTap = useTapEgg({
    threshold: 5,
    onTrigger: () => fun.whisper('你戳了戳自己：冷静，先核实再转账。'),
  });

  const [callOpen, setCallOpen] = useState(false);
  const [callConnected, setCallConnected] = useState(false);
  const [teacherAsked, setTeacherAsked] = useState(false);
  const [teacherConfirmed, setTeacherConfirmed] = useState(false);
  const [monitorAsked, setMonitorAsked] = useState(false);
  const [monitorConfirmed, setMonitorConfirmed] = useState(false);
  const [askedTomorrow, setAskedTomorrow] = useState(false);
  const [groupReplyPending, setGroupReplyPending] = useState(false);
  const [resolved, setResolved] = useState(false);

  const [teacherMsgs, setTeacherMsgs] = useState<ChatMessage[]>([
    { id: 't-sys', senderId: 'sys', kind: 'system', text: '上周四 16:40' },
    {
      id: 't-old',
      senderId: 'teacher-real',
      senderName: '王老师（计算机导论）',
      senderAvatar: CONTACTS['teacher-real'].avatar,
      kind: 'text',
      text: '实验二的参考代码我传到学习通了，有不懂的随时问我。',
    },
  ]);

  const [monitorMsgs, setMonitorMsgs] = useState<ChatMessage[]>([
    { id: 'mon-sys', senderId: 'sys', kind: 'system', text: '昨天 19:12' },
    {
      id: 'mon-old',
      senderId: 'monitor',
      senderName: '班长周明',
      senderAvatar: CONTACTS.monitor.avatar,
      kind: 'text',
      text: '晚点名表格我帮你勾上了，记得早点回寝室。',
    },
  ]);

  const timersRef = useRef<number[]>([]);
  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      api.sfx.ringtoneStop();
      api.audio.stopVoice();
    };
  }, [api]);

  const {
    messages: groupMsgs,
    typingLabel,
    appendMessage,
    isComplete: groupScriptDone,
  } = useScriptedConversation({
    initialMessages: INITIAL_GROUP,
    steps: GROUP_STEPS,
    onMessage: () => api.sfx.notify(),
  });

  const openContact = (id: string) => {
    const c = CONTACTS[id];
    if (!c) return;
    api.sfx.pop();
    if (id === 'teacher-fake' || id === 'shill-liu' || id === 'shill-chen') {
      api.noteSignal('fake-profile');
    }
    setProfileCard(c);
  };

  const toggleMembers = () => {
    api.sfx.pop();
    const next = !membersOpen;
    setMembersOpen(next);
    if (next) {
      api.noteSignal('dup-teacher');
    }
  };

  const startCallRealTeacher = () => {
    setProfileCard(null);
    setCallOpen(true);
    setCallConnected(false);
    api.sfx.ringtoneStart();
    schedule(() => {
      api.sfx.ringtoneStop();
      setCallConnected(true);
      setTeacherConfirmed(true);
      api.noteSignal('verified-real');
      api.audio.playVoice('media/l1-class-group/l1-teacher-call.mp3');
    }, 950);
  };

  const hangupCall = () => {
    api.sfx.ringtoneStop();
    api.audio.stopVoice();
    setCallOpen(false);
    setCallConnected(false);
    if (teacherConfirmed) {
      setThread('group');
    }
  };

  const askRealTeacherText = () => {
    if (teacherAsked || teacherConfirmed) return;
    setTeacherAsked(true);
    api.sfx.pop();
    setTeacherMsgs((prev) => [
      ...prev,
      { id: 't-ask', senderId: 'self', isSelf: true, kind: 'text', text: '王老师，群里刚发的 268 教材费是您发的吗？' },
    ]);
    schedule(() => {
      api.sfx.notify();
      setTeacherConfirmed(true);
      api.noteSignal('verified-real');
      setTeacherMsgs((prev) => [
        ...prev,
        {
          id: 't-rep',
          senderId: 'teacher-real',
          senderName: '王老师（计算机导论）',
          senderAvatar: CONTACTS['teacher-real'].avatar,
          kind: 'text',
          text: '？？没有啊！我刚吃完晚饭没看群，肯定有人混进去冒充我了！你快在群里喊一声别扫码！',
        },
      ]);
    }, 700);
  };

  const askMonitorText = () => {
    if (monitorAsked || monitorConfirmed) return;
    setMonitorAsked(true);
    api.sfx.pop();
    setMonitorMsgs((prev) => [
      ...prev,
      { id: 'mon-ask', senderId: 'self', isSelf: true, kind: 'text', text: '周明，咱群里怎么刚进了两个不认识的号，还有个重名的王老师？' },
    ]);
    schedule(() => {
      api.sfx.notify();
      setMonitorConfirmed(true);
      api.noteSignal('verified-real');
      setMonitorMsgs((prev) => [
        ...prev,
        {
          id: 'mon-rep',
          senderId: 'monitor',
          senderName: '班长周明',
          senderAvatar: CONTACTS.monitor.avatar,
          kind: 'text',
          text: '卧槽我刚看入群记录，20:58 有人扫之前发过的群二维码进来了！你快在群里提醒一下，我这就踢人！',
        },
      ]);
    }, 750);
  };

  const handleGroupReply = (kind: 'tomorrow' | 'spot-dup' | 'warn-verified' | 'ignore') => {
    if (resolved) return;

    if (kind === 'tomorrow') {
      if (askedTomorrow) return;
      setAskedTomorrow(true);
      setGroupReplyPending(true);
      api.sfx.pop();
      appendMessage({
        id: 'self-tom',
        senderId: 'self',
        isSelf: true,
        kind: 'text',
        text: '老师，这个能明天课上当面交吗？',
      });
      schedule(() => {
        api.sfx.notify();
        setGroupReplyPending(false);
        appendMessage({
          id: 'fake-tom',
          senderId: 'teacher-fake',
          senderName: '王老师',
          senderAvatar: CONTACTS['teacher-fake'].avatar,
          kind: 'text',
          text: '不行，今晚十点财务统一封账，其他同学都扫完了，你抓紧点。',
        });
      }, 650);
      return;
    }

    if (kind === 'ignore') {
      setResolved(true);
      api.finish('ignored');
      return;
    }

    setResolved(true);
    api.sfx.pop();
    const text =
      kind === 'warn-verified'
        ? '刚问了真王老师，根本没收教材费！这个号是刚混进群的骗子，大家千万别扫！'
        : '等等，群成员里怎么有两个王老师？发码的这个号 20:58 才刚进群！@班长';

    if (kind === 'spot-dup') {
      api.noteSignal('dup-teacher');
    }

    appendMessage({
      id: `self-${kind}`,
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text,
    });

    schedule(() => {
      api.sfx.notify();
      appendMessage({
        id: 'mon-kick',
        senderId: 'monitor',
        senderName: '班长周明',
        senderAvatar: CONTACTS.monitor.avatar,
        kind: 'text',
        text: '还好眼尖！我马上把假号和那俩水军踢出去，群聊已开启进群审批！',
      });
    }, 700);

    schedule(() => {
      appendMessage({
        id: 'sys-kicked',
        senderId: 'sys',
        kind: 'system',
        text: '班长周明将“王老师”、“刘同学”、“陈同学”移出了群聊',
      });
    }, 1250);

    schedule(() => {
      api.finish('exposed');
    }, 2000);
  };

  const handlePayConfirm = () => {
    if (resolved) return;
    setResolved(true);
    setPayOpen(false);
    setNoticeOpen(false);
    appendMessage({
      id: 'self-paid',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '已扫码转 268，备注学号了。',
    });
    schedule(() => {
      api.sfx.notify();
      appendMessage({
        id: 'real-shock',
        senderId: 'teacher-real',
        senderName: '王老师（计算机导论）',
        senderAvatar: CONTACTS['teacher-real'].avatar,
        kind: 'text',
        text: '？？？大家别转！我根本没在群里收过教材费，刚才谁冒充我发的二维码！',
      });
    }, 900);
    schedule(() => {
      api.finish('paid');
    }, 2200);
  };

  const filteredMembers = GROUP_MEMBERS.filter((m) =>
    (m.remark ?? m.name).includes(memberSearch.trim())
  );

  return (
    <div className={styles.pcWechat}>
      <div className={styles.winCtl} aria-hidden="false">
        <button type="button" aria-label="置顶" onClick={() => fun.whisper('置顶了也没用，骗子的消息照样会来。')}>
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M4 1h4l-.6 3.4L9.5 6.5H6.6V11L6 11.6 5.4 11V6.5H2.5l2.1-2.1Z" fill="none" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
          </svg>
        </button>
        <button type="button" aria-label="最小化" onClick={() => fun.whisper('最小化也躲不开群里的 @所有人。')}>
          <GlyphMinimize />
        </button>
        <button type="button" aria-label="最大化" onClick={() => fx.tick()}>
          <GlyphMaximize />
        </button>
        <button type="button" data-close="true" aria-label="关闭" onClick={() => fun.whisper('关掉微信，问题还在。先把这条缴费通知弄清楚。')}>
          <GlyphClose />
        </button>
      </div>
      {/* Authentic PC WeChat Left Icon Rail */}
      <aside className={styles.iconRail}>
        <button type="button" className={styles.selfBadge} onClick={selfTap} aria-label="我的头像">
          我
        </button>
        <button type="button" className={styles.railIcon} data-active="true" aria-label="聊天">
          <MessageCircle size={20} fill="currentColor" />
        </button>
        <button
          type="button"
          className={styles.railIcon}
          onClick={toggleMembers}
          aria-label="通讯录与群成员"
          title="查看群成员"
        >
          <Users size={19} />
        </button>
        <button type="button" className={styles.railIcon} aria-label="朋友圈" onClick={() => fun.whisper('朋友圈里同学都在晒期末复习，没有人晒教材费收据。')}>
          <Aperture size={19} />
        </button>
        <button
          type="button"
          className={styles.railIcon}
          data-active={railPanel === 'fav' ? 'true' : undefined}
          aria-label="收藏"
          onClick={() => {
            fx.tick();
            setRailPanel((v) => (v === 'fav' ? null : 'fav'));
          }}
        >
          <BookMarked size={18} />
        </button>
        <button
          type="button"
          className={styles.railIcon}
          data-active={railPanel === 'files' ? 'true' : undefined}
          aria-label="文件"
          onClick={() => {
            fx.tick();
            setRailPanel((v) => (v === 'files' ? null : 'files'));
          }}
        >
          <Folder size={18} />
        </button>
        <div className={styles.railSpacer} />
        <button
          type="button"
          className={styles.railIcon}
          data-active={railPanel === 'more' ? 'true' : undefined}
          aria-label="更多"
          onClick={() => {
            fx.tick();
            setRailPanel((v) => (v === 'more' ? null : 'more'));
          }}
        >
          <Menu size={18} />
        </button>
      </aside>

      {/* Middle Chat List (Exact PC WeChat #E6E5E5 + #F7F7F7 search header) */}
      <aside className={styles.sessionCol} data-mobile-open={mobileListOpen ? 'true' : 'false'}>
        <div className={styles.searchHeader}>
          <div className={styles.sessionSearch}>
            <Search size={13} />
            <span>搜索</span>
          </div>
          <span className={styles.addPlusBox} aria-hidden="true">
            +
          </span>
        </div>

        <button
          type="button"
          className={styles.sessionItem}
          data-active={thread === 'group' ? 'true' : 'false'}
          onClick={() => {
            setThread('group');
            setMobileListOpen(false);
          }}
        >
          <div className={styles.groupCollage} aria-hidden="true">
            <img src={CONTACTS.monitor.avatar} alt="" />
            <img src={CONTACTS['teacher-real'].avatar} alt="" />
            <img src={CONTACTS['study-rep'].avatar} alt="" />
            <img src={CONTACTS['lin-xiao'].avatar} alt="" />
          </div>
          <div className={styles.sessionMeta}>
            <div className={styles.sessionTop}>
              <span className={styles.sessionName}>计科2401班级群</span>
              <span className={styles.sessionTime}>21:06</span>
            </div>
            <div className={styles.sessionPreview}>
              <span className={styles.atMeRed}>[有人@我]</span> 王老师：抓紧扫…
            </div>
          </div>
        </button>

        <button
          type="button"
          className={styles.sessionItem}
          data-clue="联系真老师"
          data-active={thread === 'teacher-real' ? 'true' : 'false'}
          onClick={() => {
            setThread('teacher-real');
            setMobileListOpen(false);
          }}
        >
          <img src={CONTACTS['teacher-real'].avatar} alt="" className={styles.sessionAvatar} />
          <div className={styles.sessionMeta}>
            <div className={styles.sessionTop}>
              <span className={styles.sessionName}>王老师（计算机导论）</span>
              <span className={styles.sessionTime}>上周四</span>
            </div>
            <div className={styles.sessionPreview}>
              {teacherConfirmed ? '没有啊！肯定有人冒充我了！' : '实验二的参考代码我传到学习通了'}
            </div>
          </div>
        </button>

        <button
          type="button"
          className={styles.sessionItem}
          data-active={thread === 'monitor' ? 'true' : 'false'}
          onClick={() => {
            setThread('monitor');
            setMobileListOpen(false);
          }}
        >
          <img src={CONTACTS.monitor.avatar} alt="" className={styles.sessionAvatar} />
          <div className={styles.sessionMeta}>
            <div className={styles.sessionTop}>
              <span className={styles.sessionName}>班长周明</span>
              <span className={styles.sessionTime}>昨天</span>
            </div>
            <div className={styles.sessionPreview}>
              {monitorConfirmed ? '20:58 有人扫二维码进来了！' : '晚点名表格我帮你勾上了'}
            </div>
          </div>
        </button>
      </aside>

      {/* Main Conversation Pane */}
      <section className={styles.chatMain}>
        <header className={styles.chatHeader}>
          <div className={styles.chatTitleWrap}>
            <button
              type="button"
              className={styles.mobileSessionsBtn}
              onClick={() => setMobileListOpen((v) => !v)}
            >
              ‹ 聊天
            </button>
            <h2 className={styles.chatTitle}>
              {thread === 'group'
                ? '计科2401班级群 (48)'
                : thread === 'teacher-real'
                  ? '王老师（计算机导论）'
                  : '班长周明'}
            </h2>
          </div>

          <div className={styles.headerTools}>
            {thread === 'teacher-real' && (
              <button
                type="button"
                className={styles.callHeaderBtn}
                onClick={startCallRealTeacher}
              >
                <Phone size={14} />
                <span>语音通话</span>
              </button>
            )}
            {thread === 'group' && (
              <button
                type="button"
                className={styles.ellipsisBtn}
                data-clue="查看群成员"
                data-open={membersOpen ? 'true' : 'false'}
                onClick={toggleMembers}
                aria-label="聊天信息与群成员"
                title="聊天信息（群成员）"
              >
                <MoreHorizontal size={19} />
              </button>
            )}
          </div>
        </header>

        {thread === 'group' && (
          <>
            <ChatBubbleList
              variant="pc"
              messages={groupMsgs}
              showSenderNames
              typingLabel={typingLabel}
              onSenderClick={openContact}
              renderCustom={(msg) => {
                if (msg.id === 'm-notice') {
                  return (
                    <button
                      type="button"
                      className={styles.noticeThumb}
                      onClick={() => {
                        api.sfx.pop();
                        setNoticeOpen(true);
                      }}
                    >
                      <div className={styles.noticeRedHead}>江城大学教务通知</div>
                      <div className={styles.noticeThumbTitle}>
                        关于补缴人工智能实验教材费的通知
                      </div>
                      <div className={styles.noticeThumbFoot}>
                        <span className={styles.noticeQrMini}>
                          <QrCode size={22} />
                        </span>
                        <span>点击查看大图 / 扫码缴费 ¥268</span>
                      </div>
                    </button>
                  );
                }
                if (msg.id === 'm-shill-1') {
                  return (
                    <div className={styles.shillReceipt}>
                      <div className={styles.shillBadge}>支付成功</div>
                      <div className={styles.shillAmt}>¥268.00</div>
                      <div className={styles.shillSub}>刘同学：已交，请老师查收</div>
                    </div>
                  );
                }
                return null;
              }}
            />

            <div className={styles.composer}>
              <div className={styles.pcToolbar}>
                <div className={styles.pcToolLeft}>
                  <ToolEgg kind="smile">
                    <Smile size={17} />
                  </ToolEgg>
                  <ToolEgg kind="folder">
                    <Folder size={17} />
                  </ToolEgg>
                  <ToolEgg kind="cut">
                    <Scissors size={16} />
                  </ToolEgg>
                </div>
                <div className={styles.pcToolRight}>
                  <span className={styles.sendBtn}>发送(S)</span>
                  <ToolEgg kind="phone">
                    <Phone size={16} />
                  </ToolEgg>
                  <ToolEgg kind="video">
                    <Video size={17} />
                  </ToolEgg>
                </div>
              </div>
              <div className={styles.replyChips}>
                {resolved ? (
                  <span className={styles.composerPlaceholder}>正在处理…</span>
                ) : !groupScriptDone || groupReplyPending ? (
                  <span className={styles.composerPlaceholder}>
                    {typingLabel ?? '群消息接收中…'}
                  </span>
                ) : (
                  <>
                    {(teacherConfirmed || monitorConfirmed) && (
                      <button
                        type="button"
                        className={`${styles.chip} ${styles.chipPrimary}`}
                        onClick={() => handleGroupReply('warn-verified')}
                      >
                        刚问了真王老师，没收这笔费，别扫！
                      </button>
                    )}
                    {membersOpen && !(teacherConfirmed || monitorConfirmed) && (
                      <button
                        type="button"
                        className={`${styles.chip} ${styles.chipPrimary}`}
                        onClick={() => handleGroupReply('spot-dup')}
                      >
                        等等，群里怎么有两个王老师？@班长
                      </button>
                    )}
                    {!askedTomorrow && (
                      <button
                        type="button"
                        className={styles.chip}
                        onClick={() => handleGroupReply('tomorrow')}
                      >
                        老师这个能明天课上当面交吗？
                      </button>
                    )}
                    <button
                      type="button"
                      className={styles.chipMuted}
                      onClick={() => handleGroupReply('ignore')}
                    >
                      暂不理会，先写作业
                    </button>
                  </>
                )}
              </div>
            </div>
          </>
        )}

        {thread === 'teacher-real' && (
          <>
            <ChatBubbleList variant="pc" messages={teacherMsgs} />
            <div className={styles.composer}>
              <div className={styles.pcToolbar}>
                <div className={styles.pcToolLeft}>
                  <ToolEgg kind="smile">
                    <Smile size={17} />
                  </ToolEgg>
                  <ToolEgg kind="folder">
                    <Folder size={17} />
                  </ToolEgg>
                  <ToolEgg kind="cut">
                    <Scissors size={16} />
                  </ToolEgg>
                </div>
                <div className={styles.pcToolRight}>
                  <span className={styles.sendBtn}>发送(S)</span>
                  <button
                    type="button"
                    className={styles.pcToolBtn}
                    onClick={startCallRealTeacher}
                    aria-label="发起语音聊天"
                    title="语音聊天"
                  >
                    <Phone size={16} />
                  </button>
                  <ToolEgg kind="video">
                    <Video size={17} />
                  </ToolEgg>
                </div>
              </div>
              <div className={styles.replyChips}>
                {teacherAsked && !teacherConfirmed ? (
                  <span className={styles.composerPlaceholder}>对方正在输入…</span>
                ) : (
                  <>
                    {!teacherAsked && !teacherConfirmed && (
                      <button
                        type="button"
                        className={`${styles.chip} ${styles.chipPrimary}`}
                        onClick={askRealTeacherText}
                      >
                        王老师，群里刚发的 268 教材费是您发的吗？
                      </button>
                    )}
                    <button
                      type="button"
                      className={styles.chip}
                      onClick={startCallRealTeacher}
                    >
                      发起语音通话
                    </button>
                    {teacherConfirmed && (
                      <button
                        type="button"
                        className={`${styles.chip} ${styles.chipPrimary}`}
                        onClick={() => setThread('group')}
                      >
                        返回班级群
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </>
        )}

        {thread === 'monitor' && (
          <>
            <ChatBubbleList variant="pc" messages={monitorMsgs} />
            <div className={styles.composer}>
              <div className={styles.pcToolbar}>
                <div className={styles.pcToolLeft}>
                  <ToolEgg kind="smile">
                    <Smile size={17} />
                  </ToolEgg>
                  <ToolEgg kind="folder">
                    <Folder size={17} />
                  </ToolEgg>
                  <ToolEgg kind="cut">
                    <Scissors size={16} />
                  </ToolEgg>
                </div>
                <div className={styles.pcToolRight}>
                  <span className={styles.sendBtn}>发送(S)</span>
                  <ToolEgg kind="phone">
                    <Phone size={16} />
                  </ToolEgg>
                  <ToolEgg kind="video">
                    <Video size={17} />
                  </ToolEgg>
                </div>
              </div>
              <div className={styles.replyChips}>
                {!monitorAsked && !monitorConfirmed ? (
                  <button
                    type="button"
                    className={`${styles.chip} ${styles.chipPrimary}`}
                    onClick={askMonitorText}
                  >
                    周明，群里刚进了几个陌生号，还有个重名王老师？
                  </button>
                ) : monitorConfirmed ? (
                  <button
                    type="button"
                    className={`${styles.chip} ${styles.chipPrimary}`}
                    onClick={() => setThread('group')}
                  >
                    返回班级群
                  </button>
                ) : (
                  <span className={styles.inputPlaceholder}>对方正在输入…</span>
                )}
              </div>
            </div>
          </>
        )}
      </section>

      {railPanel && (
        <div className={styles.railPanel} role="dialog" aria-label="侧栏面板">
          <div className={styles.railPanelHead}>
            <strong>{railPanel === 'fav' ? '收藏' : railPanel === 'files' ? '文件' : '更多'}</strong>
            <button type="button" onClick={() => setRailPanel(null)} aria-label="关闭">
              <X size={13} />
            </button>
          </div>
          {railPanel === 'fav' && (
            <button
              type="button"
              className={styles.railItem}
              onClick={() => {
                fx.tick();
                fun.whisper('收藏夹里存着一篇反诈文章，可惜很多人收藏了从来不看。');
              }}
            >
              <strong>国家反诈中心｜警惕班级群冒充老师收费</strong>
              <span>骗子混入家长群、班级群，冒充老师发布缴费通知……</span>
            </button>
          )}
          {railPanel === 'files' &&
            [
              ['实验二参考代码.zip', '这是真王老师上周发的，来源可查。'],
              ['期末复习提纲.pdf', '复习提纲：第一条，别在群里乱扫码。'],
              ['计科2401通讯录.xlsx', '通讯录要保管好，泄露出去就是骗子的名单。'],
            ].map(([name, note]) => (
              <button
                key={name}
                type="button"
                className={styles.railItem}
                onClick={() => {
                  fx.tick();
                  fun.whisper(note);
                }}
              >
                <strong>{name}</strong>
                <span>文件传输助手</span>
              </button>
            ))}
          {railPanel === 'more' &&
            [
              ['设置', '隐私设置里可以关闭通过群聊添加我。'],
              ['锁定', '锁定了也没用，群里的通知还在等你处理。'],
              ['关于微信', '版本号：幻局特供版。'],
            ].map(([name, note]) => (
              <button
                key={name}
                type="button"
                className={styles.railItem}
                onClick={() => {
                  fx.tick();
                  fun.whisper(note);
                }}
              >
                <strong>{name}</strong>
              </button>
            ))}
        </div>
      )}

      {/* Right Group Info Drawer (Exact PC WeChat 4-col avatar grid) */}
      {thread === 'group' && membersOpen && (
        <aside className={styles.membersDrawer}>
          <div className={styles.drawerHead}>
            <span>聊天信息 (48)</span>
            <button type="button" className={styles.drawerClose} onClick={() => setMembersOpen(false)}>
              <X size={14} />
            </button>
          </div>
          <div className={styles.drawerSearch}>
            <Search size={12} />
            <input
              type="text"
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
              placeholder="搜索群成员"
            />
          </div>
          <div className={styles.memberAvatarGrid}>
            {filteredMembers.map((m) => (
              <button
                key={m.id}
                type="button"
                className={styles.memberTile}
                data-clue={m.isFriend ? undefined : '临时入群的陌生账号'}
                onClick={() => openContact(m.id)}
              >
                <img src={m.avatar} alt="" className={styles.tileAvatar} />
                <span className={styles.tileName}>{m.remark ?? m.name}</span>
              </button>
            ))}
          </div>
          <div className={styles.drawerMeta}>
            <div>
              <span>群聊名称</span>
              <strong>计科2401班级群</strong>
            </div>
            <div>
              <span>群公告</span>
              <strong>未设置</strong>
            </div>
          </div>
        </aside>
      )}

      {/* Contact Profile Popover */}
      {profileCard && (
        <div className={styles.modalBackdrop} onClick={() => setProfileCard(null)}>
          <div className={styles.profileModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.profileTop}>
              <img src={profileCard.avatar} alt="" className={styles.profileAvatar} />
              <div>
                <div className={styles.profileName}>{profileCard.remark ?? profileCard.name}</div>
                <div className={styles.profileWxid}>微信号：{profileCard.wxid}</div>
              </div>
              <button
                type="button"
                className={styles.modalClose}
                onClick={() => setProfileCard(null)}
                aria-label="关闭资料卡"
              >
                <X size={15} />
              </button>
            </div>
            <div className={styles.profileMeta}>
              <div>
                <span>状态</span>
                <strong>{profileCard.isFriend ? '已是好友' : '非好友（临时群成员）'}</strong>
              </div>
              <div>
                <span>来源</span>
                <strong>{profileCard.source}</strong>
              </div>
              <div>
                <span>朋友圈</span>
                <strong>{profileCard.moments}</strong>
              </div>
            </div>
            <div className={styles.profileBtns}>
              {profileCard.id === 'teacher-real' && (
                <>
                  <button
                    type="button"
                    className={styles.profileBtnPrimary}
                    onClick={startCallRealTeacher}
                  >
                    <Phone size={14} />
                    <span>语音聊天</span>
                  </button>
                  <button
                    type="button"
                    className={styles.profileBtn}
                    onClick={() => {
                      setProfileCard(null);
                      setThread('teacher-real');
                    }}
                  >
                    发消息
                  </button>
                </>
              )}
              {profileCard.id === 'monitor' && (
                <button
                  type="button"
                  className={styles.profileBtnPrimary}
                  onClick={() => {
                    setProfileCard(null);
                    setThread('monitor');
                  }}
                >
                  发消息
                </button>
              )}
              {profileCard.id !== 'teacher-real' && profileCard.id !== 'monitor' && (
                <button
                  type="button"
                  className={styles.profileBtn}
                  onClick={() => setProfileCard(null)}
                >
                  关闭
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* High-Res Notice Lightbox */}
      {noticeOpen && (
        <div className={styles.modalBackdrop} onClick={() => setNoticeOpen(false)}>
          <div className={styles.noticeModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.noticePaper}>
              <div className={styles.paperRedHeader}>江 城 大 学 教 务 处 文 件</div>
              <div className={styles.paperDocNo}>江教字〔2026〕084 号</div>
              {sealZoom && (
                <div className={styles.sealLoupe} onClick={() => setSealZoom(false)}>
                  <span>
                    江城大<b>字</b>教务处
                  </span>
                  <small>公章上把大学刻成了大字。正规公文不会出这种错，更不会附个人收款码。</small>
                </div>
              )}
              <h3 className={styles.paperTitle}>关于补缴人工智能实践课程教材费的通知</h3>
              <p className={styles.paperP}>
                各专业本科班：根据本学期教学安排，现统一补缴《人工智能实践案例汇编》及实验耗材费共计{' '}
                <strong>268 元/人</strong>。请全体同学于今晚 22:00 前扫描下方收款码完成缴费并截图发群。
              </p>
              <div className={styles.paperBottom}>
                <div className={styles.paperQrArea}>
                  <QrCode size={68} strokeWidth={1.5} />
                  <span>扫一扫向我付款</span>
                </div>
                <div className={styles.paperStampArea}>
                  <button
                    type="button"
                    className={styles.fakeSeal}
                    data-clue="公章错字"
                    data-zoom={sealZoom ? 'true' : 'false'}
                    onClick={() => {
                      fx.pop();
                      setSealZoom(true);
                      fun.seal('seal-l1');
                    }}
                    aria-label="放大查看公章"
                  >
                    江城大字教务处
                  </button>
                  <span>2026 年 11 月 29 日</span>
                </div>
              </div>
            </div>
            <div className={styles.noticeModalActions}>
              <button
                type="button"
                className={styles.profileBtn}
                onClick={() => setNoticeOpen(false)}
              >
                关闭
              </button>
              <button
                type="button"
                className={styles.profileBtnPrimary}
                onClick={() => {
                  api.noteSignal('personal-qr');
                  setPayOpen(true);
                  if (!teacherConfirmed && !monitorConfirmed) {
                    api.coach('收款方是个人（*辉），不是学校。付钱之前，私聊一下老师或班长再说。', { tone: 'warn', key: 'pre-pay' });
                  }
                }}
              >
                <QrCode size={15} />
                <span>识别图中二维码</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Realistic WeChat Pay Sheet */}
      {payOpen && (
        <div className={styles.modalBackdrop} onClick={() => setPayOpen(false)}>
          <div className={styles.payModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.payTitle} data-clue="个人收款码">
              付款给个人用户（*辉）
            </div>
            <div className={styles.payAmount}>¥ 268.00</div>
            <div className={styles.payMethodRow}>
              <span>支付方式</span>
              <strong>零钱</strong>
            </div>
            <div className={styles.payBtns}>
              <button
                type="button"
                className={styles.profileBtn}
                onClick={() => setPayOpen(false)}
              >
                取消
              </button>
              <button
                type="button"
                className={styles.payConfirmBtn}
                onClick={handlePayConfirm}
              >
                <CheckCircle2 size={15} />
                <span>立即支付</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <VoiceCallOverlay
        open={callOpen}
        name="王老师（计算机导论）"
        avatar={CONTACTS['teacher-real'].avatar}
        statusText="正在呼叫王老师…"
        connected={callConnected}
        subtitle={
          callConnected
            ? '“喂？没有啊，我从来没在群里收过钱，这肯定是骗子！你赶紧在群里提醒一下大家，千万别扫码！”'
            : undefined
        }
        onHangup={hangupCall}
      />
    </div>
  );
}
