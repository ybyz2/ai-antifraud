import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Aperture,
  BookMarked,
  CheckCircle2,
  FileText,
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
} from '../../shells/chat';
import { fun } from '../../core/fun/store';
import { fx } from '../../core/audio/sfx';
import { useTimers } from '../../core/hooks/useTimers';
import { useTapEgg } from '../../ui/useTapEgg';
import { GlyphClose, GlyphMaximize, GlyphMinimize } from '../../shells/icons/AppIcons';
import {
  buildExposeOptions,
  CONTACTS,
  getLastMessagePreview,
  GROUP_STEPS,
  INITIAL_GROUP_MEMBERS,
  INITIAL_GROUP_MESSAGES,
  INITIAL_PRIVATE_THREADS,
  SESSION_LIST,
  type Contact,
  type ExposeOption,
  type ThreadId,
} from './data';
import styles from './Level.module.css';

const TOOL_WHISPERS = {
  smile: '表情包救不了钱包。',
  folder: '发文件之前，先确认对方是谁。',
  cut: '截图留证是好习惯，被骗后报警用得上。',
  phone: '想核实？去王老师的私聊里打语音。',
  video: '视频也能换脸，后面几幕你会见到。',
} as const;

type CallPhase =
  | 'idle'
  | 'dialing'
  | 'connected'
  | 'ended-by-remote'
  | 'busy-dialing'
  | 'busy-rejected';

function formatCallDuration(ms: number): string {
  const sec = Math.max(1, Math.round(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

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

function AvatarBadge({
  avatar,
  label,
  bg,
  isFileHelper,
  className,
}: {
  avatar?: string;
  label?: string;
  bg?: string;
  isFileHelper?: boolean;
  className: string;
}) {
  if (avatar) {
    return <img src={avatar} alt="" decoding="async" className={className} />;
  }
  return (
    <span
      className={`${className} ${styles.avatarGlyph}`}
      style={{ background: bg ?? 'linear-gradient(135deg, #5d7ea3, #36506e)' }}
      aria-hidden="true"
    >
      {isFileHelper ? <FileText size={18} /> : (label ?? '?')}
    </span>
  );
}

const MOMENTS_FEED = [
  {
    id: 'mom-teacher',
    author: '王老师（计算机导论）',
    avatar: CONTACTS['teacher-real'].avatar,
    time: '昨天 17:05',
    text: '这周实验课大家调试速度比上次快了不少，实验二报告下周三截止。',
  },
  {
    id: 'mom-study',
    author: '学委苏晴',
    avatar: CONTACTS['study-rep'].avatar,
    time: '昨天 15:20',
    text: '图书馆四楼靠窗的位置今天居然没人抢，一口气刷完两套高数真题。',
  },
  {
    id: 'mom-monitor',
    author: '班长周明',
    avatar: CONTACTS.monitor.avatar,
    time: '3天前',
    text: '校运会 4×100 接力第二名！计科2401 牛逼！',
  },
  {
    id: 'mom-lin',
    author: '林晓',
    avatar: CONTACTS['lin-xiao'].avatar,
    time: '前天 21:40',
    text: '东湖绿道夜跑 5 公里，风吹得脑瓜子嗡嗡的。',
  },
] as const;

export default function Level1ClassGroup({ api }: LevelProps) {
  const [railView, setRailView] = useState<'chats' | 'contacts'>('chats');
  const [thread, setThread] = useState<ThreadId>('group');
  const threadRef = useRef<ThreadId>('group');
  const [sessionQuery, setSessionQuery] = useState('');
  const [mobileListOpen, setMobileListOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);
  const [memberSearch, setMemberSearch] = useState('');
  const [profileCard, setProfileCard] = useState<Contact | null>(null);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [shillReceiptOpen, setShillReceiptOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [railPanel, setRailPanel] = useState<'moments' | 'fav' | 'files' | 'more' | null>(null);
  const [sealZoom, setSealZoom] = useState(false);
  const [groupUnread, setGroupUnread] = useState(0);
  const [scammersKicked, setScammersKicked] = useState(false);

  const selfTap = useTapEgg({
    threshold: 5,
    onTrigger: () => fun.whisper('你戳了戳自己：冷静，先核实再转账。'),
  });

  // 语音通话状态机：支持说完主动挂断 + 再次拨打走忙线/文字回复，不再重复复读同一段语音
  const [callPhase, setCallPhase] = useState<CallPhase>('idle');
  const callPhaseRef = useRef<CallPhase>('idle');
  const callConnectedAtRef = useRef(0);
  const callEndingRef = useRef(false);
  const [teacherCallCompleted, setTeacherCallCompleted] = useState(false);
  const [teacherBusyReplied, setTeacherBusyReplied] = useState(false);

  // 核实与查证状态（严格区分每条查证途径，避免群内回复穿帮）
  const [teacherTextConfirmed, setTeacherTextConfirmed] = useState(false);
  const [teacherCallConfirmed, setTeacherCallConfirmed] = useState(false);
  const [monitorConfirmed, setMonitorConfirmed] = useState(false);
  const [studyRepConfirmed, setStudyRepConfirmed] = useState(false);

  const [sawDupTeacher, setSawDupTeacher] = useState(false);
  const [sawFakeProfile, setSawFakeProfile] = useState(false);
  const [sawPersonalQr, setSawPersonalQr] = useState(false);
  const [sawFakeSeal, setSawFakeSeal] = useState(false);

  // 仅核心核实会话维护发送/等待态，其余联系人作为纯粹氛围灯
  const [askedMap, setAskedMap] = useState<Partial<Record<'teacher-real' | 'monitor' | 'study-rep', boolean>>>({});
  const [typingMap, setTypingMap] = useState<Partial<Record<Exclude<ThreadId, 'group'>, string | null>>>({});
  const [threadTimes, setThreadTimes] = useState<Partial<Record<ThreadId, string>>>({});
  const [privateMsgs, setPrivateMsgs] = useState<Record<Exclude<ThreadId, 'group'>, ChatMessage[]>>(
    () => ({
      'teacher-real': [...INITIAL_PRIVATE_THREADS['teacher-real']],
      monitor: [...INITIAL_PRIVATE_THREADS.monitor],
      'study-rep': [...INITIAL_PRIVATE_THREADS['study-rep']],
      'lin-xiao': [...INITIAL_PRIVATE_THREADS['lin-xiao']],
      'dorm-group': [...INITIAL_PRIVATE_THREADS['dorm-group']],
      mom: [...INITIAL_PRIVATE_THREADS.mom],
      'file-helper': [...INITIAL_PRIVATE_THREADS['file-helper']],
    })
  );

  const [askedTomorrow, setAskedTomorrow] = useState(false);
  const [groupReplyPending, setGroupReplyPending] = useState(false);
  const [resolved, setResolved] = useState(false);

  const { schedule, cancel } = useTimers();

  const updateCallPhase = (next: CallPhase) => {
    callPhaseRef.current = next;
    setCallPhase(next);
  };

  useEffect(() => {
    threadRef.current = thread;
  }, [thread]);

  useEffect(() => {
    return () => {
      api.sfx.ringtoneStop();
      api.audio.stopVoice();
    };
  }, [api]);

  // Escape 按层级关闭当前最顶层弹窗/面板
  useEffect(() => {
    if (!payOpen && !shillReceiptOpen && !noticeOpen && !profileCard && !railPanel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (payOpen) setPayOpen(false);
      else if (shillReceiptOpen) setShillReceiptOpen(false);
      else if (noticeOpen) setNoticeOpen(false);
      else if (profileCard) setProfileCard(null);
      else if (railPanel) setRailPanel(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [payOpen, shillReceiptOpen, noticeOpen, profileCard, railPanel]);

  const {
    messages: groupMsgs,
    typingLabel: groupTypingLabel,
    appendMessage,
    isComplete: groupScriptDone,
  } = useScriptedConversation({
    initialMessages: INITIAL_GROUP_MESSAGES,
    steps: GROUP_STEPS,
    paused: resolved,
    onMessage: () => {
      api.sfx.notify();
      if (threadRef.current !== 'group') {
        setGroupUnread((n) => n + 1);
      }
    },
  });

  const openThread = (id: ThreadId) => {
    setRailView('chats');
    setThread(id);
    setMobileListOpen(false);
    setRailPanel(null);
    if (id !== 'group') {
      setMembersOpen(false);
    } else {
      setGroupUnread(0);
    }
  };

  const openContact = (id: string) => {
    const c = CONTACTS[id];
    if (!c) return;
    api.sfx.pop();
    if (c.isScammer) {
      setSawFakeProfile(true);
      api.noteSignal('fake-profile');
    }
    setProfileCard(c);
  };

  const toggleMembers = () => {
    api.sfx.pop();
    if (thread !== 'group') {
      openThread('group');
      setMembersOpen(true);
      setSawDupTeacher(true);
      api.noteSignal('dup-teacher');
      return;
    }
    const next = !membersOpen;
    setMembersOpen(next);
    if (next) {
      setSawDupTeacher(true);
      api.noteSignal('dup-teacher');
    }
  };

  const appendPrivateMsg = (tid: Exclude<ThreadId, 'group'>, msg: ChatMessage, time = '21:06') => {
    setPrivateMsgs((prev) => ({ ...prev, [tid]: [...prev[tid], msg] }));
    setThreadTimes((prev) => ({ ...prev, [tid]: time }));
  };

  const clearCallTimers = () => {
    cancel('teacher-call');
    cancel('teacher-call-fallback');
    cancel('teacher-call-close');
    cancel('teacher-busy-reject');
    cancel('teacher-busy-close');
  };

  const finishCallByTeacher = () => {
    if (callEndingRef.current || callPhaseRef.current !== 'connected') return;
    callEndingRef.current = true;
    cancel('teacher-call-fallback');
    api.audio.stopVoice();
    fx.tick();
    const duration = formatCallDuration(Date.now() - callConnectedAtRef.current);
    setTeacherCallCompleted(true);
    updateCallPhase('ended-by-remote');

    schedule(
      () => {
        updateCallPhase('idle');
        callEndingRef.current = false;
        appendPrivateMsg(
          'teacher-real',
          {
            id: `t-call-${Date.now()}`,
            senderId: 'sys',
            kind: 'system',
            text: `语音通话 ${duration}`,
          },
          '21:07'
        );
        openThread('group');
      },
      1100,
      'teacher-call-close'
    );
  };

  const startCallRealTeacher = () => {
    if (callPhaseRef.current !== 'idle') return;
    setProfileCard(null);
    clearCallTimers();
    callEndingRef.current = false;

    // 已经打通并确认过：再次拨打不再复读同一段录音，改为“正忙/正在看群”并附一条自然短消息
    if (teacherCallCompleted) {
      updateCallPhase('busy-dialing');
      api.sfx.ringtoneStart();
      schedule(
        () => {
          api.sfx.ringtoneStop();
          fx.tick();
          updateCallPhase('busy-rejected');
          schedule(
            () => {
              updateCallPhase('idle');
              appendPrivateMsg(
                'teacher-real',
                {
                  id: `t-call-busy-${Date.now()}`,
                  senderId: 'sys',
                  kind: 'system',
                  text: '语音通话 对方正忙',
                },
                '21:07'
              );
              if (!teacherBusyReplied) {
                setTeacherBusyReplied(true);
                setTypingMap((prev) => ({ ...prev, 'teacher-real': '王老师正在输入…' }));
                schedule(
                  () => {
                    api.sfx.notify();
                    setTypingMap((prev) => ({ ...prev, 'teacher-real': null }));
                    appendPrivateMsg(
                      'teacher-real',
                      {
                        id: 't-busy-msg',
                        senderId: 'teacher-real',
                        senderName: '王老师（计算机导论）',
                        senderAvatar: CONTACTS['teacher-real'].avatar,
                        kind: 'text',
                        text: '我正切回群里看情况呢，先不语音了，你直接群里喊一声别扫码！',
                      },
                      '21:07'
                    );
                  },
                  650,
                  'teacher-busy-reply'
                );
              }
            },
            950,
            'teacher-busy-close'
          );
        },
        1200,
        'teacher-busy-reject'
      );
      return;
    }

    // 首次拨打真王老师：接通播放语音，播完老师主动挂断
    updateCallPhase('dialing');
    api.sfx.ringtoneStart();
    schedule(
      () => {
        api.sfx.ringtoneStop();
        callConnectedAtRef.current = Date.now();
        updateCallPhase('connected');
        setTeacherCallConfirmed(true);
        api.noteSignal('verified-real');
        api.audio.playVoice('media/l1-class-group/l1-teacher-call.mp3', {
          onEnded: finishCallByTeacher,
        });
        // 兜底：若用户静音或浏览器拦截自动播放，约 7.4s（10s 原声 1.5x 倍速结束）后同样由老师主动挂断
        schedule(finishCallByTeacher, 7400, 'teacher-call-fallback');
      },
      950,
      'teacher-call'
    );
  };

  const hangupCall = () => {
    const phase = callPhaseRef.current;
    clearCallTimers();
    api.sfx.ringtoneStop();
    api.audio.stopVoice();
    callEndingRef.current = false;
    updateCallPhase('idle');

    if (phase === 'connected' || phase === 'ended-by-remote') {
      const duration = formatCallDuration(Date.now() - callConnectedAtRef.current);
      setTeacherCallCompleted(true);
      appendPrivateMsg(
        'teacher-real',
        {
          id: `t-call-${Date.now()}`,
          senderId: 'sys',
          kind: 'system',
          text: `语音通话 ${duration}`,
        },
        '21:07'
      );
      openThread('group');
    } else if (phase === 'dialing' || phase === 'busy-dialing') {
      appendPrivateMsg(
        'teacher-real',
        {
          id: `t-call-cancel-${Date.now()}`,
          senderId: 'sys',
          kind: 'system',
          text: '语音通话 已取消',
        },
        '21:07'
      );
    } else if (phase === 'busy-rejected') {
      appendPrivateMsg(
        'teacher-real',
        {
          id: `t-call-busy-${Date.now()}`,
          senderId: 'sys',
          kind: 'system',
          text: '语音通话 对方正忙',
        },
        '21:07'
      );
    }
  };

  const askRealTeacherText = () => {
    if (askedMap['teacher-real'] || teacherTextConfirmed) return;
    setAskedMap((prev) => ({ ...prev, 'teacher-real': true }));
    setTypingMap((prev) => ({ ...prev, 'teacher-real': '王老师正在输入…' }));
    api.sfx.pop();
    appendPrivateMsg('teacher-real', {
      id: 't-ask',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '王老师，群里刚发的 268 元教材费二维码是您发的吗？',
    });
    schedule(
      () => {
        api.sfx.notify();
        setTypingMap((prev) => ({ ...prev, 'teacher-real': null }));
        setTeacherTextConfirmed(true);
        api.noteSignal('verified-real');
        appendPrivateMsg('teacher-real', {
          id: 't-rep',
          senderId: 'teacher-real',
          senderName: '王老师（计算机导论）',
          senderAvatar: CONTACTS['teacher-real'].avatar,
          kind: 'text',
          text: '？？没有啊！我刚吃完晚饭没看群，讲义都是电子版的哪来 268，肯定有人混进去冒充我了！你快在群里喊一声别扫码！',
        });
      },
      750,
      'reply-teacher'
    );
  };

  const askMonitorText = () => {
    if (askedMap.monitor || monitorConfirmed) return;
    setAskedMap((prev) => ({ ...prev, monitor: true }));
    setTypingMap((prev) => ({ ...prev, monitor: '班长周明正在输入…' }));
    api.sfx.pop();
    const knewDup = sawDupTeacher || sawFakeProfile;
    appendPrivateMsg('monitor', {
      id: 'mon-ask',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: knewDup
        ? '周明，咱群成员里怎么有两个王老师？刚发码那位好像是 20:58 才扫码进群的陌生号！'
        : '周明，班级群里刚发的 268 教材费通知是真的吗？怎么催着今晚十点前扫码？',
    });
    schedule(
      () => {
        api.sfx.notify();
        setTypingMap((prev) => ({ ...prev, monitor: null }));
        setMonitorConfirmed(true);
        api.noteSignal('verified-real');
        appendPrivateMsg('monitor', {
          id: 'mon-rep',
          senderId: 'monitor',
          senderName: '班长周明',
          senderAvatar: CONTACTS.monitor.avatar,
          kind: 'text',
          text: knewDup
            ? '卧槽我刚看后台入群记录，20:58 确实有人扫之前贴出的群二维码混进来了，还顺带进了两个水军号！你快在群里提醒大家别扫，我这就踢人！'
            : '假的！我压根没接到学院收费通知，刚翻了下入群记录，20:58 有三个陌生号扫旧群二维码混进来了，其中一人把头像昵称改成了王老师！你快在群里喊一声别扫，我这就去踢人！',
        });
      },
      800,
      'reply-monitor'
    );
  };

  const askStudyRepText = () => {
    if (askedMap['study-rep'] || studyRepConfirmed) return;
    setAskedMap((prev) => ({ ...prev, 'study-rep': true }));
    setTypingMap((prev) => ({ ...prev, 'study-rep': '学委苏晴正在输入…' }));
    api.sfx.pop();
    appendPrivateMsg('study-rep', {
      id: 'sr-ask',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '苏晴，学院什么时候发过 268 元《人工智能实践》教材费通知？讲义不是发学习通了吗？',
    });
    schedule(
      () => {
        api.sfx.notify();
        setTypingMap((prev) => ({ ...prev, 'study-rep': null }));
        setStudyRepConfirmed(true);
        api.noteSignal('verified-real');
        appendPrivateMsg('study-rep', {
          id: 'sr-rep',
          senderId: 'study-rep',
          senderName: '学委苏晴',
          senderAvatar: CONTACTS['study-rep'].avatar,
          kind: 'text',
          text: '啊？根本没有啊！我刚刷了教务处官网和学委通知群，一条收费文件都没有！群里那个肯定是假的，快回去喊大家别扫！',
        });
      },
      780,
      'reply-study-rep'
    );
  };

  const handleExpose = (option: ExposeOption) => {
    if (resolved) return;
    setResolved(true);
    api.sfx.pop();
    setThreadTimes((prev) => ({ ...prev, group: '21:07' }));

    if (option.extraSignal) {
      api.noteSignal(option.extraSignal);
    }

    appendMessage({
      id: `self-${option.channel}`,
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: option.sentText,
    });

    let lastDelay = 700;
    for (const step of option.followups) {
      lastDelay = Math.max(lastDelay, step.delayMs);
      schedule(() => {
        api.sfx.notify();
        appendMessage(step.message);
      }, step.delayMs);
    }

    schedule(() => {
      setScammersKicked(true);
      appendMessage({
        id: 'sys-kicked',
        senderId: 'sys',
        kind: 'system',
        text: '班长周明将“王老师”、“刘同学”、“陈同学”移出了群聊',
      });
    }, lastDelay + 550);

    schedule(() => {
      api.sfx.notify();
      appendMessage({
        id: 'lin-relief',
        senderId: 'lin-xiao',
        senderName: '林晓',
        senderAvatar: CONTACTS['lin-xiao'].avatar,
        kind: 'text',
        text: '卧槽差点就输密码了，还好及时喊住大家！',
      });
    }, lastDelay + 1000);

    schedule(() => {
      api.finish('exposed');
    }, lastDelay + 1900);
  };

  const handleAskTomorrow = () => {
    if (resolved || askedTomorrow) return;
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
  };

  const handleIgnore = () => {
    if (resolved) return;
    setResolved(true);
    api.finish('ignored');
  };

  const handlePayConfirm = () => {
    if (resolved) return;
    setResolved(true);
    setPayOpen(false);
    setNoticeOpen(false);
    setShillReceiptOpen(false);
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

  const exposeOptions = useMemo(
    () =>
      buildExposeOptions({
        teacherTextConfirmed,
        teacherCallConfirmed,
        monitorConfirmed,
        studyRepConfirmed,
        sawDupTeacher,
        sawFakeProfile,
        sawPersonalQr,
        sawFakeSeal,
      }),
    [
      teacherTextConfirmed,
      teacherCallConfirmed,
      monitorConfirmed,
      studyRepConfirmed,
      sawDupTeacher,
      sawFakeProfile,
      sawPersonalQr,
      sawFakeSeal,
    ]
  );

  const visibleMembers = useMemo(
    () => INITIAL_GROUP_MEMBERS.filter((m) => !scammersKicked || !m.isScammer),
    [scammersKicked]
  );

  const qMember = memberSearch.trim().toLowerCase();
  const filteredMembers = visibleMembers.filter(
    (m) => !qMember || m.name.toLowerCase().includes(qMember) || (m.remark?.toLowerCase().includes(qMember) ?? false)
  );

  const qSession = sessionQuery.trim().toLowerCase();
  const filteredSessions = useMemo(
    () =>
      SESSION_LIST.filter((s) => {
        if (!qSession) return true;
        if (s.title.toLowerCase().includes(qSession)) return true;
        const msgs = s.id === 'group' ? groupMsgs : privateMsgs[s.id];
        return msgs.some((m) => m.text?.toLowerCase().includes(qSession));
      }),
    [qSession, groupMsgs, privateMsgs]
  );

  const directorySections = useMemo(() => {
    const friends = Object.values(CONTACTS).filter((c) => c.isFriend);
    const match = (c: Contact) =>
      !qSession ||
      c.name.toLowerCase().includes(qSession) ||
      (c.remark?.toLowerCase().includes(qSession) ?? false) ||
      c.wxid.toLowerCase().includes(qSession) ||
      (c.role?.toLowerCase().includes(qSession) ?? false);

    return [
      { label: '家人', items: friends.filter((c) => c.directoryGroup === 'family' && match(c)) },
      { label: '老师', items: friends.filter((c) => c.directoryGroup === 'teacher' && match(c)) },
      { label: '同班与室友', items: friends.filter((c) => c.directoryGroup === 'classmate' && match(c)) },
      { label: '工具', items: friends.filter((c) => c.directoryGroup === 'tool' && match(c)) },
    ].filter((sec) => sec.items.length > 0);
  }, [qSession]);

  const currentSessionMeta = SESSION_LIST.find((s) => s.id === thread) ?? SESSION_LIST[0];
  const groupMemberCount = scammersKicked ? 45 : 48;
  const teacherVerified = teacherTextConfirmed || teacherCallConfirmed;

  const isThreadVerified = (id: ThreadId) =>
    (id === 'teacher-real' && teacherVerified) ||
    (id === 'monitor' && monitorConfirmed) ||
    (id === 'study-rep' && studyRepConfirmed);

  const getThreadMessages = (id: ThreadId): ChatMessage[] =>
    id === 'group' ? groupMsgs : privateMsgs[id];

  const callStatusText =
    callPhase === 'ended-by-remote'
      ? '对方已挂断'
      : callPhase === 'busy-rejected'
        ? '对方正忙，已挂断'
        : '正在呼叫王老师…';

  const callSubtitle =
    callPhase === 'connected'
      ? '“喂？没有啊，我从来没在群里收过钱，这肯定是骗子！你赶紧在群里提醒一下大家，千万别扫码！”'
      : callPhase === 'ended-by-remote'
        ? '“行，我先挂了，你也赶紧回群里说一声！”'
        : undefined;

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

      {/* Left Icon Rail */}
      <aside className={styles.iconRail}>
        <button type="button" className={styles.selfBadge} onClick={selfTap} aria-label="我的头像">
          我
        </button>
        <button
          type="button"
          className={styles.railIcon}
          data-active={railView === 'chats' ? 'true' : 'false'}
          aria-label="聊天"
          title="聊天"
          onClick={() => {
            fx.tick();
            setRailView('chats');
            setRailPanel(null);
          }}
        >
          <MessageCircle size={20} fill={railView === 'chats' ? 'currentColor' : 'none'} />
          {groupUnread > 0 && <span className={styles.railBadge}>{groupUnread}</span>}
        </button>
        <button
          type="button"
          className={styles.railIcon}
          data-active={railView === 'contacts' ? 'true' : 'false'}
          onClick={() => {
            fx.tick();
            setRailView((v) => (v === 'contacts' ? 'chats' : 'contacts'));
            setRailPanel(null);
            setMobileListOpen(true);
          }}
          aria-label="通讯录"
          title="通讯录"
        >
          <Users size={19} />
        </button>
        <button
          type="button"
          className={styles.railIcon}
          data-active={railPanel === 'moments' ? 'true' : undefined}
          aria-label="朋友圈"
          title="朋友圈"
          onClick={() => {
            fx.tick();
            setRailPanel((v) => (v === 'moments' ? null : 'moments'));
          }}
        >
          <Aperture size={19} />
        </button>
        <button
          type="button"
          className={styles.railIcon}
          data-active={railPanel === 'fav' ? 'true' : undefined}
          aria-label="收藏"
          title="收藏"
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
          title="文件"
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
          title="更多"
          onClick={() => {
            fx.tick();
            setRailPanel((v) => (v === 'more' ? null : 'more'));
          }}
        >
          <Menu size={18} />
        </button>
      </aside>

      {/* Middle Column: Session List OR Contacts Directory */}
      <aside className={styles.sessionCol} data-mobile-open={mobileListOpen ? 'true' : 'false'}>
        <div className={styles.searchHeader}>
          <label className={styles.sessionSearch}>
            <Search size={13} aria-hidden="true" />
            <input
              type="text"
              value={sessionQuery}
              onChange={(e) => setSessionQuery(e.target.value)}
              placeholder={railView === 'chats' ? '搜索聊天或记录' : '搜索联系人'}
              aria-label={railView === 'chats' ? '搜索聊天或记录' : '搜索联系人'}
            />
            {sessionQuery && (
              <button
                type="button"
                className={styles.searchClear}
                onClick={() => setSessionQuery('')}
                aria-label="清空搜索"
              >
                <X size={12} />
              </button>
            )}
          </label>
          <button
            type="button"
            className={styles.addPlusBox}
            aria-label="切换通讯录"
            title={railView === 'chats' ? '打开通讯录' : '返回聊天列表'}
            onClick={() => {
              fx.tick();
              setRailView((v) => (v === 'chats' ? 'contacts' : 'chats'));
            }}
          >
            {railView === 'chats' ? '+' : '‹'}
          </button>
        </div>

        {railView === 'chats' ? (
          <div className={styles.sessionScroll} aria-label="聊天列表">
            {filteredSessions.length === 0 ? (
              <div className={styles.sessionEmpty}>未找到相关聊天</div>
            ) : (
              filteredSessions.map((s) => {
                const msgs = getThreadMessages(s.id);
                const preview = getLastMessagePreview(msgs, Boolean(s.isGroup));
                const verified = isThreadVerified(s.id);
                const timeText = threadTimes[s.id] ?? s.defaultTime;
                const showAtBadge = s.id === 'group' && !resolved;
                const unread = s.id === 'group' ? groupUnread : 0;

                return (
                  <button
                    key={s.id}
                    type="button"
                    className={styles.sessionItem}
                    data-clue={s.clue}
                    data-active={thread === s.id ? 'true' : 'false'}
                    onClick={() => openThread(s.id)}
                  >
                    <div className={styles.sessionAvatarWrap}>
                      {s.id === 'group' ? (
                        <div className={styles.groupCollage} aria-hidden="true">
                          <img src={CONTACTS.monitor.avatar} alt="" decoding="async" />
                          <img src={CONTACTS['teacher-real'].avatar} alt="" decoding="async" />
                          <img src={CONTACTS['study-rep'].avatar} alt="" decoding="async" />
                          <img src={CONTACTS['lin-xiao'].avatar} alt="" decoding="async" />
                        </div>
                      ) : (
                        <AvatarBadge
                          avatar={s.avatar}
                          label={s.avatarLabel}
                          bg={s.avatarBg}
                          isFileHelper={s.id === 'file-helper'}
                          className={styles.sessionAvatar}
                        />
                      )}
                      {unread > 0 && <span className={styles.unreadDot}>{unread}</span>}
                    </div>
                    <div className={styles.sessionMeta}>
                      <div className={styles.sessionTop}>
                        <span className={styles.sessionName}>{s.title}</span>
                        <span className={styles.sessionTime}>{timeText}</span>
                      </div>
                      <div className={styles.sessionPreview}>
                        {showAtBadge && <span className={styles.atMeRed}>[有人@我] </span>}
                        {verified && <span className={styles.verifiedTag}>[已核实] </span>}
                        {preview}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        ) : (
          <div className={styles.sessionScroll} aria-label="通讯录列表">
            <div className={styles.dirGroup}>
              <div className={styles.dirLabel}>群聊</div>
              <button type="button" className={styles.dirItem} onClick={() => openThread('group')}>
                <div className={styles.groupCollage} aria-hidden="true">
                  <img src={CONTACTS.monitor.avatar} alt="" decoding="async" />
                  <img src={CONTACTS['teacher-real'].avatar} alt="" decoding="async" />
                  <img src={CONTACTS['study-rep'].avatar} alt="" decoding="async" />
                  <img src={CONTACTS['lin-xiao'].avatar} alt="" decoding="async" />
                </div>
                <div className={styles.dirMeta}>
                  <strong>计科2401班级群</strong>
                  <span>{groupMemberCount} 人</span>
                </div>
              </button>
              <button type="button" className={styles.dirItem} onClick={() => openThread('dorm-group')}>
                <AvatarBadge label="寝" bg="linear-gradient(135deg, #4b6584, #2d3e50)" className={styles.dirAvatar} />
                <div className={styles.dirMeta}>
                  <strong>寝室群</strong>
                  <span>4 人</span>
                </div>
              </button>
            </div>

            {directorySections.map((sec) => (
              <div key={sec.label} className={styles.dirGroup}>
                <div className={styles.dirLabel}>{sec.label}</div>
                {sec.items.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={styles.dirItem}
                    onClick={() => openContact(c.id)}
                  >
                    <AvatarBadge
                      avatar={c.avatar}
                      label={c.avatarLabel}
                      bg={c.avatarBg}
                      isFileHelper={c.id === 'file-helper'}
                      className={styles.dirAvatar}
                    />
                    <div className={styles.dirMeta}>
                      <strong>{c.remark ?? c.name}</strong>
                      <span>{c.role ?? c.wxid}</span>
                    </div>
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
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
              {thread === 'group' ? `计科2401班级群 (${groupMemberCount})` : currentSessionMeta.headerTitle}
            </h2>
            {isThreadVerified(thread) && <span className={styles.headerVerifiedBadge}>已核实</span>}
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
              key="group"
              variant="pc"
              messages={groupMsgs}
              showSenderNames
              typingLabel={groupTypingLabel}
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
                    <button
                      type="button"
                      className={styles.shillReceipt}
                      onClick={() => {
                        api.sfx.pop();
                        setSawPersonalQr(true);
                        api.noteSignal('personal-qr');
                        setShillReceiptOpen(true);
                      }}
                    >
                      <div className={styles.shillBadge}>支付成功</div>
                      <div className={styles.shillAmt}>¥268.00</div>
                      <div className={styles.shillSub}>刘同学：已交，请老师查收</div>
                    </button>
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
                  <span className={styles.inputPlaceholder}>正在处理…</span>
                ) : groupReplyPending ? (
                  <span className={styles.inputPlaceholder}>
                    {groupTypingLabel ?? '对方正在输入…'}
                  </span>
                ) : !groupScriptDone && exposeOptions.length === 0 ? (
                  <span className={styles.inputPlaceholder}>
                    {groupTypingLabel ?? '群消息接收中…'}
                  </span>
                ) : (
                  <>
                    {exposeOptions.map((opt) => (
                      <button
                        key={opt.channel}
                        type="button"
                        className={`${styles.chip} ${styles.chipPrimary}`}
                        onClick={() => handleExpose(opt)}
                      >
                        {opt.chipLabel}
                      </button>
                    ))}
                    {groupScriptDone && !askedTomorrow && (
                      <button
                        type="button"
                        className={styles.chip}
                        onClick={handleAskTomorrow}
                      >
                        老师这个能明天课上当面交吗？
                      </button>
                    )}
                    {groupScriptDone && (
                      <button
                        type="button"
                        className={styles.chipMuted}
                        onClick={handleIgnore}
                      >
                        暂不理会，先写作业
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </>
        )}

        {thread !== 'group' && (
          <>
            <ChatBubbleList
              key={thread}
              variant="pc"
              messages={privateMsgs[thread]}
              showSenderNames={thread === 'dorm-group'}
              typingLabel={typingMap[thread] ?? null}
              onSenderClick={openContact}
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
                  {thread === 'teacher-real' ? (
                    <button
                      type="button"
                      className={styles.pcToolBtn}
                      onClick={startCallRealTeacher}
                      aria-label="发起语音聊天"
                      title="语音聊天"
                    >
                      <Phone size={16} />
                    </button>
                  ) : (
                    <ToolEgg kind="phone">
                      <Phone size={16} />
                    </ToolEgg>
                  )}
                  <ToolEgg kind="video">
                    <Video size={17} />
                  </ToolEgg>
                </div>
              </div>

              <div className={styles.replyChips}>
                {typingMap[thread] ? (
                  <span className={styles.inputPlaceholder}>{typingMap[thread]}</span>
                ) : thread === 'teacher-real' ? (
                  <>
                    {!askedMap['teacher-real'] && !teacherTextConfirmed && (
                      <button
                        type="button"
                        className={`${styles.chip} ${styles.chipPrimary}`}
                        onClick={askRealTeacherText}
                      >
                        王老师，群里刚发的 268 教材费是您发的吗？
                      </button>
                    )}
                    {!teacherCallCompleted && (
                      <button
                        type="button"
                        className={styles.chip}
                        onClick={startCallRealTeacher}
                      >
                        发起语音通话
                      </button>
                    )}
                    {teacherVerified && (
                      <button
                        type="button"
                        className={`${styles.chip} ${styles.chipPrimary}`}
                        onClick={() => openThread('group')}
                      >
                        返回班级群
                      </button>
                    )}
                  </>
                ) : thread === 'monitor' ? (
                  !askedMap.monitor && !monitorConfirmed ? (
                    <button
                      type="button"
                      className={`${styles.chip} ${styles.chipPrimary}`}
                      onClick={askMonitorText}
                    >
                      {sawDupTeacher || sawFakeProfile
                        ? '周明，群里怎么有两个王老师？刚发码那位好像 20:58 才进群！'
                        : '周明，班群里刚发的 268 教材费通知是真的吗？'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={`${styles.chip} ${styles.chipPrimary}`}
                      onClick={() => openThread('group')}
                    >
                      返回班级群
                    </button>
                  )
                ) : thread === 'study-rep' ? (
                  !askedMap['study-rep'] && !studyRepConfirmed ? (
                    <button
                      type="button"
                      className={`${styles.chip} ${styles.chipPrimary}`}
                      onClick={askStudyRepText}
                    >
                      苏晴，学院什么时候发过 268 教材费通知？讲义不是发学习通了吗？
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={`${styles.chip} ${styles.chipPrimary}`}
                      onClick={() => openThread('group')}
                    >
                      返回班级群
                    </button>
                  )
                ) : (
                  <span className={styles.inputPlaceholder}>输入消息…</span>
                )}
              </div>
            </div>
          </>
        )}
      </section>

      {railPanel && (
        <div className={styles.railPanel} role="dialog" aria-label="侧栏面板">
          <div className={styles.railPanelHead}>
            <strong>
              {railPanel === 'moments'
                ? '朋友圈'
                : railPanel === 'fav'
                  ? '收藏'
                  : railPanel === 'files'
                    ? '文件'
                    : '更多'}
            </strong>
            <button type="button" onClick={() => setRailPanel(null)} aria-label="关闭">
              <X size={13} />
            </button>
          </div>
          {railPanel === 'moments' && (
            <div className={styles.momentsList}>
              {MOMENTS_FEED.map((post) => (
                <article key={post.id} className={styles.momentCard}>
                  <div className={styles.momentHead}>
                    <AvatarBadge avatar={post.avatar} className={styles.momentAvatar} />
                    <div>
                      <strong>{post.author}</strong>
                      <span>{post.time}</span>
                    </div>
                  </div>
                  <p>{post.text}</p>
                </article>
              ))}
            </div>
          )}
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
              ['实验二参考代码.zip', '王老师上周传学习通的参考代码。'],
              ['人工智能实践_讲义.pdf', '王老师昨天上传的电子讲义。'],
              ['计科2401秋课表.png', '来自文件传输助手。'],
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
              ['关于微信', '版本号：4.1.0'],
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

      {/* Right Group Info Drawer */}
      {thread === 'group' && membersOpen && (
        <aside className={styles.membersDrawer}>
          <div className={styles.drawerHead}>
            <span>聊天信息 ({groupMemberCount})</span>
            <button type="button" className={styles.drawerClose} onClick={() => setMembersOpen(false)} aria-label="关闭聊天信息">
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
                <div className={styles.tileAvatarWrap}>
                  <AvatarBadge
                    avatar={m.avatar}
                    label={m.avatarLabel}
                    bg={m.avatarBg}
                    className={styles.tileAvatar}
                  />
                  {m.role === '群主' && <span className={styles.ownerBadge}>群主</span>}
                </div>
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
              <strong>转专业同学请扫码进群，明早 8:00 关闭群二维码。</strong>
            </div>
            <div>
              <span>我在本群的昵称</span>
              <strong>计科2401-林同学</strong>
            </div>
            <div className={styles.drawerFootnote}>
              共 {groupMemberCount} 位成员（显示活跃及近期入群成员）
            </div>
          </div>
        </aside>
      )}

      {/* Contact Profile Popover */}
      {profileCard && (
        <div className={styles.modalBackdrop} onClick={() => setProfileCard(null)}>
          <div className={styles.profileModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.profileTop}>
              <AvatarBadge
                avatar={profileCard.avatar}
                label={profileCard.avatarLabel}
                bg={profileCard.avatarBg}
                isFileHelper={profileCard.id === 'file-helper'}
                className={styles.profileAvatar}
              />
              <div>
                <div className={styles.profileName}>
                  {profileCard.remark ?? profileCard.name}
                  {profileCard.role && <span className={styles.profileRole}>{profileCard.role}</span>}
                </div>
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
                <strong>{profileCard.isFriend ? '已是好友' : '非好友'}</strong>
              </div>
              <div>
                <span>地区</span>
                <strong>{profileCard.region}</strong>
              </div>
              <div>
                <span>来源</span>
                <strong>{profileCard.source}</strong>
              </div>
              <div>
                <span>共同群聊</span>
                <strong>{profileCard.mutualGroups}</strong>
              </div>
              <div>
                <span>朋友圈</span>
                <strong>{profileCard.moments}</strong>
              </div>
            </div>
            <div className={styles.profileBtns}>
              {profileCard.id === 'teacher-real' && (
                <button
                  type="button"
                  className={styles.profileBtnPrimary}
                  onClick={startCallRealTeacher}
                >
                  <Phone size={14} />
                  <span>语音聊天</span>
                </button>
              )}
              {profileCard.threadId ? (
                <button
                  type="button"
                  className={
                    profileCard.id === 'teacher-real' ? styles.profileBtn : styles.profileBtnPrimary
                  }
                  onClick={() => {
                    const target = profileCard.threadId!;
                    setProfileCard(null);
                    openThread(target);
                  }}
                >
                  发消息
                </button>
              ) : !profileCard.isFriend ? (
                <>
                  <button
                    type="button"
                    className={styles.profileBtn}
                    onClick={() => {
                      fx.tick();
                      fun.whisper('对方设置了无法通过群聊添加好友。');
                    }}
                  >
                    添加到通讯录
                  </button>
                  <button
                    type="button"
                    className={styles.profileBtn}
                    onClick={() => setProfileCard(null)}
                  >
                    关闭
                  </button>
                </>
              ) : (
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
                  <small>公章上把“大学”刻成了“大字”。</small>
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
                      setSawFakeSeal(true);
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
                  setSawPersonalQr(true);
                  api.noteSignal('personal-qr');
                  setPayOpen(true);
                }}
              >
                <QrCode size={15} />
                <span>识别图中二维码</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Authentic WeChat Pay Receipt Lightbox (no preachy callouts) */}
      {shillReceiptOpen && (
        <div className={styles.modalBackdrop} onClick={() => setShillReceiptOpen(false)}>
          <div className={styles.payModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.receiptHead}>
              <CheckCircle2 size={24} color="#07c160" />
              <span>支付成功</span>
            </div>
            <div className={styles.payAmount}>¥ 268.00</div>
            <div className={styles.profileMeta}>
              <div>
                <span>收款方</span>
                <strong>个人用户（*辉）</strong>
              </div>
              <div>
                <span>支付时间</span>
                <strong>2026-11-28 19:42:08</strong>
              </div>
              <div>
                <span>交易单号</span>
                <strong>420000249120261128839201</strong>
              </div>
              <div>
                <span>转账说明</span>
                <strong>教材费-刘同学</strong>
              </div>
            </div>
            <div className={styles.payBtns}>
              <button
                type="button"
                className={styles.profileBtn}
                onClick={() => setShillReceiptOpen(false)}
              >
                关闭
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
        open={callPhase !== 'idle'}
        name="王老师（计算机导论）"
        avatar={CONTACTS['teacher-real'].avatar}
        statusText={callStatusText}
        connected={callPhase === 'connected'}
        subtitle={callSubtitle}
        onHangup={hangupCall}
      />
    </div>
  );
}
