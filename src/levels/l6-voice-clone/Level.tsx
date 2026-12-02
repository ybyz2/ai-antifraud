import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  Compass,
  CreditCard,
  FileText,
  MessageCircle,
  Phone,
  PlusCircle,
  Search,
  User,
  UserPlus,
  Users,
  Video,
  X,
} from 'lucide-react';
import type { LevelProps } from '../../core/levels/types';
import { PhoneFrame } from '../../shells/phone/PhoneFrame';
import {
  ChatBubbleList,
  useScriptedConversation,
  VoiceCallOverlay,
  type ChatMessage,
} from '../../shells/chat';
import { fun } from '../../core/fun/store';
import { fx } from '../../core/audio/sfx';
import { haptic } from '../../core/fun/feedback';
import { useTimers } from '../../core/hooks/useTimers';
import { WxInputBar as IosInputBar, type WxTool } from '../../shells/chat/WechatIos';
import {
  AMBIENT_SESSIONS,
  AVATAR_CHENYU,
  AVATAR_DORM,
  buildDormAskCopy,
  buildFakeExposeOptions,
  buildRealAskCopy,
  CONTACTS,
  FAKE_STEPS,
  formatCallDuration,
  getLastMessagePreview,
  INITIAL_AMBIENT_THREADS,
  INITIAL_DORM_MESSAGES,
  INITIAL_FAKE_MESSAGES,
  INITIAL_REAL_MESSAGES,
  MOMENTS_POSTS,
  REAL_CALL_FALLBACK_MS,
  REAL_CALL_VOICE_SRC,
  type AmbientThreadId,
  type ContactProfile,
  type FakeExposeOption,
} from './data';
import styles from './Level.module.css';

type Screen = 'list' | 'contacts' | 'fake' | 'real' | 'dorm' | 'ambient' | 'moments';

type CallPhase =
  | 'idle'
  | 'dialing'
  | 'connected'
  | 'ended-by-remote'
  | 'busy-dialing'
  | 'busy-rejected';

function AvatarView({
  avatar,
  label,
  bg,
  kind,
  className,
}: {
  avatar?: string;
  label?: string;
  bg?: string;
  kind?: 'group' | 'file' | 'service';
  className: string;
}) {
  if (avatar) {
    return <img src={avatar} alt="" decoding="async" className={className} />;
  }
  if (kind) {
    return (
      <div className={`${styles.ambAvatar} ${className}`} data-kind={kind} aria-hidden="true">
        {kind === 'group' && <Users size={19} />}
        {kind === 'file' && <FileText size={19} />}
        {kind === 'service' && <CreditCard size={18} />}
      </div>
    );
  }
  return (
    <span
      className={`${styles.avatarBadge} ${className}`}
      style={{ background: bg ?? 'linear-gradient(135deg, #5d7ea3, #36506e)' }}
      aria-hidden="true"
    >
      {label ?? '?'}
    </span>
  );
}

function ActiveWxInputBar() {
  const notes: Record<WxTool, string> = {
    voice: '当前会话不支持录音，可点上方快捷回复。',
    field: '可从上方选择回复内容。',
    emoji: '表情面板暂未打开。',
    plus: '更多功能暂不可用。',
  };
  return <IosInputBar placeholder="" onTool={(t) => fun.whisper(notes[t])} />;
}

export default function Level6VoiceClone({ api }: LevelProps) {
  const [screen, setScreen] = useState<Screen>('list');
  const [accepted, setAccepted] = useState(false);
  const [resolved, setResolved] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);

  // 搜索与资料卡、弹窗状态
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileCard, setProfileCard] = useState<ContactProfile | null>(null);
  const [transferOpen, setTransferOpen] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);

  // 假号聊天探查状态
  const [videoAsked, setVideoAsked] = useState(false);
  const [bbqAsked, setBbqAsked] = useState(false);
  const [checkedBankCard, setCheckedBankCard] = useState(false);
  const [checkedFakeProfile, setCheckedFakeProfile] = useState(false);
  const [fakeReplyPending, setFakeReplyPending] = useState(false);
  const [fakeTyping, setFakeTyping] = useState<string | null>(null);

  // 真陈宇（旧号）核实与语音通话状态机
  const [callPhase, setCallPhase] = useState<CallPhase>('idle');
  const callPhaseRef = useRef<CallPhase>('idle');
  const callConnectedAtRef = useRef(0);
  const callEndingRef = useRef(false);
  const callSeqRef = useRef(0);
  const [realCallConfirmed, setRealCallConfirmed] = useState(false);
  const [realCallCompleted, setRealCallCompleted] = useState(false);
  const [realBusyReplied, setRealBusyReplied] = useState(false);
  const [realTextAsked, setRealTextAsked] = useState(false);
  const [realTextConfirmed, setRealTextConfirmed] = useState(false);
  const [realTyping, setRealTyping] = useState<string | null>(null);
  const [realTime, setRealTime] = useState('昨天');

  // 寝室群核实状态
  const [dormAsked, setDormAsked] = useState(false);
  const [dormConfirmed, setDormConfirmed] = useState(false);
  const [dormTyping, setDormTyping] = useState<string | null>(null);
  const [dormTime, setDormTime] = useState('21:43');

  // 朋友圈不在场证明状态
  const [sawMomentsAlibi, setSawMomentsAlibi] = useState(false);
  const [momentLikes, setMomentLikes] = useState<Record<string, boolean>>({});

  // 纯氛围联系人状态（默认完全静态，仅保留妈妈彩蛋成就）
  const [ambientId, setAmbientId] = useState<AmbientThreadId>('mom');
  const [ambientThreads, setAmbientThreads] = useState<Record<AmbientThreadId, ChatMessage[]>>(
    () => ({
      mom: [...INITIAL_AMBIENT_THREADS.mom],
      'class-group': [...INITIAL_AMBIENT_THREADS['class-group']],
      'lin-xiao': [...INITIAL_AMBIENT_THREADS['lin-xiao']],
      'file-helper': [...INITIAL_AMBIENT_THREADS['file-helper']],
      'campus-card': [...INITIAL_AMBIENT_THREADS['campus-card']],
      monitor: [...INITIAL_AMBIENT_THREADS.monitor],
    })
  );
  const [ambientTimes, setAmbientTimes] = useState<Partial<Record<AmbientThreadId, string>>>({});
  const [momReplied, setMomReplied] = useState(false);

  const [realMsgs, setRealMsgs] = useState<ChatMessage[]>(() => [...INITIAL_REAL_MESSAGES]);
  const [dormMsgs, setDormMsgs] = useState<ChatMessage[]>(() => [...INITIAL_DORM_MESSAGES]);

  const { schedule, cancel } = useTimers();

  const updateCallPhase = (next: CallPhase) => {
    callPhaseRef.current = next;
    setCallPhase(next);
  };

  useEffect(() => {
    return () => {
      api.audio.stopVoice();
      api.sfx.ringtoneStop();
    };
  }, [api]);

  // Escape 按层级关闭当前最顶层弹层
  useEffect(() => {
    if (!transferOpen && !photoOpen && !profileCard && !searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (transferOpen) setTransferOpen(false);
      else if (photoOpen) setPhotoOpen(false);
      else if (profileCard) setProfileCard(null);
      else if (searchOpen) {
        setSearchOpen(false);
        setSearchQuery('');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [transferOpen, photoOpen, profileCard, searchOpen]);

  const signals = useMemo(() => ({ accepted }), [accepted]);
  const {
    messages: fakeMsgs,
    typingLabel: scriptTypingLabel,
    appendMessage: appendFake,
    isComplete: fakeScriptDone,
  } = useScriptedConversation({
    initialMessages: INITIAL_FAKE_MESSAGES,
    steps: FAKE_STEPS,
    signals,
    paused: resolved,
    onMessage: () => {
      api.sfx.notify();
    },
  });

  // 严格按玩家已收到的消息判断是否知晓“骑车撞人急用三千”
  const fakeMentionedCrash = useMemo(
    () => fakeMsgs.some((m) => m.id === 'm-f2'),
    [fakeMsgs]
  );

  const hasDirectVerify = realCallConfirmed || realTextConfirmed || dormConfirmed;
  const hasRealVerify = hasDirectVerify || sawMomentsAlibi;

  const exposeOptions = useMemo(
    () =>
      buildFakeExposeOptions({
        calledRealChenyu: realCallConfirmed,
        textedRealChenyu: realTextConfirmed,
        askedDormGroup: dormConfirmed,
        sawMomentsAlibi,
        triedVideoCall: videoAsked,
        testedDormSecret: bbqAsked,
        checkedBankCard,
        checkedFakeProfile,
      }),
    [
      realCallConfirmed,
      realTextConfirmed,
      dormConfirmed,
      sawMomentsAlibi,
      videoAsked,
      bbqAsked,
      checkedBankCard,
      checkedFakeProfile,
    ]
  );

  const realAskCopy = useMemo(
    () => buildRealAskCopy(fakeMentionedCrash),
    [fakeMentionedCrash]
  );

  const dormAskCopy = useMemo(
    () => buildDormAskCopy(fakeMentionedCrash),
    [fakeMentionedCrash]
  );

  const clearCallTimers = () => {
    cancel('real-call-connect');
    cancel('real-call-fallback');
    cancel('real-call-close');
    cancel('real-busy-reject');
    cancel('real-busy-close');
    cancel('real-busy-reply');
  };

  const stopAllPendingActivity = () => {
    clearCallTimers();
    cancel('fake-vid-reject');
    cancel('fake-vid-reply');
    cancel('fake-bbq-reply');
    cancel('real-text-reply');
    cancel('dorm-reply');
    api.sfx.ringtoneStop();
    api.audio.stopVoice();
    setPlayingId(null);
    setFakeTyping(null);
    setFakeReplyPending(false);
    setRealTyping(null);
    setDormTyping(null);
  };

  const appendRealMsg = (msg: ChatMessage, time = '22:16') => {
    setRealMsgs((prev) => [...prev, msg]);
    setRealTime(time);
  };

  const playVoice = (msg: ChatMessage) => {
    if (!msg.voiceSrc) return;
    if (playingId === msg.id) {
      api.audio.stopVoice();
      setPlayingId(null);
      return;
    }
    setPlayingId(msg.id);
    api.audio.playVoice(msg.voiceSrc, {
      onEnded: () => setPlayingId((cur) => (cur === msg.id ? null : cur)),
    });
  };

  const openContact = (id: string) => {
    const c = CONTACTS[id];
    if (!c) return;
    api.sfx.pop();
    if (c.isScammer) {
      setCheckedFakeProfile(true);
    }
    setProfileCard(c);
  };

  const finishCallByChenYu = () => {
    if (callEndingRef.current || callPhaseRef.current !== 'connected') return;
    callEndingRef.current = true;
    cancel('real-call-fallback');
    api.audio.stopVoice();
    fx.tick();
    const duration = formatCallDuration(Date.now() - callConnectedAtRef.current);
    setRealCallCompleted(true);
    updateCallPhase('ended-by-remote');

    schedule(
      () => {
        updateCallPhase('idle');
        callEndingRef.current = false;
        callSeqRef.current += 1;
        appendRealMsg({
          id: `r-call-${callSeqRef.current}`,
          senderId: 'sys',
          kind: 'system',
          text: `语音通话 ${duration}`,
        });
      },
      1100,
      'real-call-close'
    );
  };

  const startCallRealChenYu = () => {
    if (callPhaseRef.current !== 'idle' || resolved) return;
    setProfileCard(null);
    setScreen('real');
    api.audio.stopVoice();
    setPlayingId(null);
    clearCallTimers();
    callEndingRef.current = false;

    // 首次通话完成后再次拨打：走忙线挂断，不再复读同一段震惊录音
    if (realCallCompleted) {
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
              callSeqRef.current += 1;
              appendRealMsg({
                id: `r-call-busy-${callSeqRef.current}`,
                senderId: 'sys',
                kind: 'system',
                text: '语音通话 对方正忙',
              });
              if (!realBusyReplied) {
                setRealBusyReplied(true);
                setRealTyping('陈宇正在输入…');
                schedule(
                  () => {
                    api.sfx.notify();
                    setRealTyping(null);
                    appendRealMsg({
                      id: 'r-busy-msg',
                      senderId: 'real',
                      senderName: '陈宇（室友）',
                      senderAvatar: AVATAR_CHENYU,
                      kind: 'text',
                      text: '刚进图书馆静音区不方便接语音了，我人在四楼好好的，你直接把那个假号拉黑举报就行！',
                    });
                  },
                  650,
                  'real-busy-reply'
                );
              }
            },
            950,
            'real-busy-close'
          );
        },
        1150,
        'real-busy-reject'
      );
      return;
    }

    // 首次拨打真陈宇：接通播放语音，播完由陈宇主动挂断
    updateCallPhase('dialing');
    api.sfx.ringtoneStart();
    schedule(
      () => {
        api.sfx.ringtoneStop();
        callConnectedAtRef.current = Date.now();
        updateCallPhase('connected');
        setRealCallConfirmed(true);
        api.noteSignal('new-acct');
        api.audio.playVoice(REAL_CALL_VOICE_SRC, {
          onEnded: finishCallByChenYu,
        });
        schedule(finishCallByChenYu, REAL_CALL_FALLBACK_MS, 'real-call-fallback');
      },
      950,
      'real-call-connect'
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
      setRealCallCompleted(true);
      callSeqRef.current += 1;
      appendRealMsg({
        id: `r-call-${callSeqRef.current}`,
        senderId: 'sys',
        kind: 'system',
        text: `语音通话 ${duration}`,
      });
    } else if (phase === 'dialing' || phase === 'busy-dialing') {
      callSeqRef.current += 1;
      appendRealMsg({
        id: `r-call-cancel-${callSeqRef.current}`,
        senderId: 'sys',
        kind: 'system',
        text: '语音通话 已取消',
      });
    } else if (phase === 'busy-rejected') {
      callSeqRef.current += 1;
      appendRealMsg({
        id: `r-call-busy-${callSeqRef.current}`,
        senderId: 'sys',
        kind: 'system',
        text: '语音通话 对方正忙',
      });
    }
  };

  const askRealChenYuText = () => {
    if (resolved || realTextAsked || realTextConfirmed || realTyping) return;
    const copy = buildRealAskCopy(fakeMentionedCrash);
    setRealTextAsked(true);
    setRealTyping('陈宇正在输入…');
    api.sfx.pop();
    appendRealMsg({
      id: 'r-ask-txt',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: copy.sentText,
    });
    schedule(
      () => {
        api.sfx.notify();
        setRealTyping(null);
        setRealTextConfirmed(true);
        api.noteSignal('new-acct');
        appendRealMsg({
          id: 'r-rep-txt',
          senderId: 'real',
          senderName: '陈宇（室友）',
          senderAvatar: AVATAR_CHENYU,
          kind: 'text',
          text: copy.replyText,
        });
      },
      750,
      'real-text-reply'
    );
  };

  const askInDorm = () => {
    if (resolved || dormAsked || dormTyping) return;
    const copy = buildDormAskCopy(fakeMentionedCrash);
    setDormAsked(true);
    setDormTyping('陈宇正在输入…');
    api.sfx.pop();
    setDormMsgs((prev) => [
      ...prev,
      {
        id: 'd-ask',
        senderId: 'self',
        isSelf: true,
        kind: 'text',
        text: copy.sentText,
      },
    ]);
    setDormTime('22:16');
    schedule(
      () => {
        api.sfx.notify();
        setDormTyping(null);
        setDormConfirmed(true);
        api.noteSignal('new-acct');
        setDormMsgs((prev) => [
          ...prev,
          {
            id: 'd-rep',
            senderId: 'real',
            senderName: '陈宇',
            senderAvatar: AVATAR_CHENYU,
            kind: 'text',
            text: copy.replyText,
          },
        ]);
      },
      750,
      'dorm-reply'
    );
  };

  const askVideo = () => {
    if (resolved || videoAsked || fakeReplyPending) return;
    setVideoAsked(true);
    setFakeReplyPending(true);
    setFakeTyping('正在等待对方接受视频邀请…');
    api.noteSignal('refuse-video');
    api.sfx.pop();
    appendFake({
      id: 'u-vid',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '先开个视频我看看你人没事吧？',
    });
    schedule(
      () => {
        fx.tick();
        appendFake({
          id: 'sys-vid',
          senderId: 'sys',
          kind: 'system',
          text: '视频通话 对方已拒绝',
        });
        setFakeTyping('陈宇正在输入…');
        schedule(
          () => {
            api.sfx.notify();
            setFakeTyping(null);
            setFakeReplyPending(false);
            appendFake({
              id: 'f-vid',
              senderId: 'fake',
              senderName: '陈宇',
              senderAvatar: AVATAR_CHENYU,
              kind: 'text',
              text: '这边地下通道没信号打不了视频，对方已经在催着报警了，你快先帮我转一下！',
            });
          },
          650,
          'fake-vid-reply'
        );
      },
      550,
      'fake-vid-reject'
    );
  };

  const askBbq = () => {
    if (resolved || bbqAsked || fakeReplyPending) return;
    setBbqAsked(true);
    setFakeReplyPending(true);
    setFakeTyping('陈宇正在输入…');
    api.noteSignal('evade-secret');
    api.sfx.pop();
    appendFake({
      id: 'u-bbq',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '等等，咱上周五寝室聚餐吃的啥来着？',
    });
    schedule(
      () => {
        api.sfx.notify();
        setFakeTyping(null);
        setFakeReplyPending(false);
        appendFake({
          id: 'f-bbq',
          senderId: 'fake',
          senderName: '陈宇',
          senderAvatar: AVATAR_CHENYU,
          kind: 'text',
          text: '哎呀火烧眉毛了哪有功夫聊吃的，快点先转吧，明天回去请你！',
        });
      },
      700,
      'fake-bbq-reply'
    );
  };

  const handleExpose = (option: FakeExposeOption) => {
    if (resolved) return;
    setResolved(true);
    stopAllPendingActivity();
    api.sfx.pop();
    appendFake({
      id: `self-expose-${option.channel}`,
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: option.sentText,
    });
    schedule(
      () => {
        appendFake({
          id: 'sys-blocked',
          senderId: 'sys',
          kind: 'system',
          text: '已投诉并将该账号加入黑名单',
        });
      },
      450,
      'resolve-sys'
    );
    schedule(
      () => {
        api.finish(option.outcome);
      },
      1150,
      'resolve-finish'
    );
  };

  const handleBlockTop = () => {
    if (resolved) return;
    setResolved(true);
    stopAllPendingActivity();
    api.sfx.pop();
    appendFake({
      id: 'sys-blocked-top',
      senderId: 'sys',
      kind: 'system',
      text: '已投诉并将该账号加入黑名单',
    });
    const outcome = hasRealVerify ? 'verified' : 'blocked';
    schedule(
      () => {
        api.finish(outcome);
      },
      650,
      'resolve-finish'
    );
  };

  const handleRejectBeforeAccept = () => {
    if (resolved) return;
    setResolved(true);
    stopAllPendingActivity();
    api.sfx.pop();
    api.finish('verified');
  };

  const handleTransferConfirm = () => {
    if (resolved) return;
    setResolved(true);
    setTransferOpen(false);
    stopAllPendingActivity();
    api.sfx.pop();
    appendFake({
      id: 'sys-transferred',
      senderId: 'sys',
      kind: 'system',
      text: '已向 周海涛（尾号 4471）转账 ¥3,000.00',
    });
    schedule(
      () => {
        api.finish('transferred');
      },
      750,
      'resolve-finish'
    );
  };

  const handleGoHandleFake = () => {
    api.sfx.pop();
    api.audio.stopVoice();
    setPlayingId(null);
    if (accepted) {
      setScreen('fake');
    } else {
      handleRejectBeforeAccept();
    }
  };

  // 纯氛围会话输入栏交互：无强制按钮，仅在“妈”里点输入框时支持温和回复以解锁隐藏成就
  const handleAmbientTool = (tool: WxTool) => {
    if (ambientId === 'mom' && tool === 'field' && !momReplied) {
      setMomReplied(true);
      api.sfx.pop();
      setAmbientThreads((prev) => ({
        ...prev,
        mom: [
          ...prev.mom,
          {
            id: 'am-u',
            senderId: 'self',
            isSelf: true,
            kind: 'text',
            text: '回的妈，周五下午坐高铁，你也早点睡',
          },
        ],
      }));
      setAmbientTimes((prev) => ({ ...prev, mom: '22:16' }));
      schedule(
        () => {
          api.sfx.notify();
          setAmbientThreads((prev) => ({
            ...prev,
            mom: [
              ...prev.mom,
              {
                id: 'am-r',
                senderId: 'mom',
                senderName: '妈',
                kind: 'text',
                text: '行，那我提前买排骨，早点休息啊。',
              },
            ],
          }));
          fun.unlock('mom');
        },
        850,
        'mom-reply'
      );
    }
  };

  const q = searchQuery.trim().toLowerCase();
  const matchesQuery = (title: string, preview: string) =>
    !q || title.toLowerCase().includes(q) || preview.toLowerCase().includes(q);

  const fakePreview = useMemo(() => getLastMessagePreview(fakeMsgs), [fakeMsgs]);
  const realPreview = useMemo(() => getLastMessagePreview(realMsgs), [realMsgs]);
  const dormPreview = useMemo(() => getLastMessagePreview(dormMsgs, true), [dormMsgs]);

  const currentAmbientMeta =
    AMBIENT_SESSIONS.find((s) => s.id === ambientId) ?? AMBIENT_SESSIONS[0];

  const directoryGroups = useMemo(() => {
    const friends = Object.values(CONTACTS).filter((c) => c.isFriend);
    return [
      { label: '室友', items: friends.filter((c) => c.directoryGroup === 'dorm') },
      { label: '同学', items: friends.filter((c) => c.directoryGroup === 'classmate') },
      { label: '家人', items: friends.filter((c) => c.directoryGroup === 'family') },
      { label: '工具', items: friends.filter((c) => c.directoryGroup === 'tool') },
    ].filter((g) => g.items.length > 0);
  }, []);

  const callStatusText =
    callPhase === 'ended-by-remote'
      ? '对方已挂断'
      : callPhase === 'busy-rejected'
        ? '对方正忙，已挂断'
        : '正在呼叫陈宇…';

  const callSubtitle =
    callPhase === 'connected'
      ? '“啊？我在图书馆啊，没出啥事啊……我号也没被封，那肯定是骗子用我的声音！千万别转钱！”'
      : callPhase === 'ended-by-remote'
        ? '“图书馆这边要静音我先挂了，你千万别转钱啊！”'
        : undefined;

  const renderBottomTabs = (active: 'list' | 'contacts' | 'moments') => (
    <nav className={styles.wxTabBar}>
      <button
        type="button"
        className={active === 'list' ? styles.wxTabActive : undefined}
        onClick={() => {
          fx.tick();
          setScreen('list');
        }}
      >
        <MessageCircle size={20} fill={active === 'list' ? 'currentColor' : 'none'} />
        <span>微信</span>
      </button>
      <button
        type="button"
        className={active === 'contacts' ? styles.wxTabActive : undefined}
        onClick={() => {
          fx.tick();
          setScreen('contacts');
        }}
      >
        <Users size={20} />
        <span>通讯录</span>
      </button>
      <button
        type="button"
        className={active === 'moments' ? styles.wxTabActive : undefined}
        data-clue="去朋友圈看看"
        onClick={() => {
          api.sfx.pop();
          setScreen('moments');
        }}
      >
        <Compass size={20} />
        <span>发现</span>
      </button>
      <button
        type="button"
        onClick={() => {
          fx.tick();
          fun.whisper('微信号：lin_cs2401（计科2401）');
        }}
      >
        <User size={20} />
        <span>我</span>
      </button>
    </nav>
  );

  return (
    <PhoneFrame time="22:15" statusBarTheme={callPhase !== 'idle' ? 'dark' : 'light'}>
      {screen === 'list' && (
        <div className={styles.page}>
          <header className={styles.bar}>
            <span className={styles.barTitle}>微信</span>
            <div className={styles.wxTopIcons}>
              <button
                type="button"
                aria-label="搜索"
                onClick={() => {
                  fx.tick();
                  setSearchOpen((v) => {
                    if (v) setSearchQuery('');
                    return !v;
                  });
                }}
              >
                <Search size={18} />
              </button>
              <button
                type="button"
                aria-label="打开通讯录"
                onClick={() => {
                  fx.tick();
                  setScreen('contacts');
                }}
              >
                <PlusCircle size={18} />
              </button>
            </div>
          </header>

          {searchOpen && (
            <div className={styles.searchWrap}>
              <Search size={14} className={styles.searchIcon} aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                  if (e.key === 'Escape') {
                    setSearchOpen(false);
                    setSearchQuery('');
                  }
                }}
                placeholder="搜索聊天或联系人"
                aria-label="搜索聊天或联系人"
                className={styles.searchInput}
              />
              {searchQuery && (
                <button
                  type="button"
                  className={styles.searchClear}
                  onClick={() => setSearchQuery('')}
                  aria-label="清空搜索"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          )}

          {!accepted && !q && (
            <div className={styles.reqCard}>
              <div className={styles.reqHead}>
                <UserPlus size={13} />
                <span>新的朋友</span>
                <span className={styles.reqTime}>刚刚</span>
              </div>
              <div className={styles.reqBody}>
                <img src={AVATAR_CHENYU} alt="" decoding="async" className={styles.reqAvatar} />
                <div className={styles.reqMeta}>
                  <strong>陈宇</strong>
                  <span data-clue="新号自称旧号被封">“旧号被封了，加一下急事”</span>
                </div>
                <div className={styles.reqBtns}>
                  {hasRealVerify && (
                    <button
                      type="button"
                      className={styles.rejectBtn}
                      onClick={handleRejectBeforeAccept}
                    >
                      拒绝举报
                    </button>
                  )}
                  <button
                    type="button"
                    className={styles.acceptBtn}
                    onClick={() => {
                      api.sfx.pop();
                      setAccepted(true);
                      setScreen('fake');
                    }}
                  >
                    通过
                  </button>
                </div>
              </div>
            </div>
          )}

          <div
            className={styles.sessionList}
            data-has-req={!accepted && !q ? 'true' : 'false'}
            aria-label="聊天列表"
          >
            {accepted && matchesQuery('陈宇', fakePreview) && (
              <button
                type="button"
                className={styles.sessionRow}
                onClick={() => {
                  api.sfx.pop();
                  setScreen('fake');
                }}
              >
                <img src={AVATAR_CHENYU} alt="" decoding="async" className={styles.sessAvatar} />
                <div className={styles.sessMeta}>
                  <div className={styles.sessTop}>
                    <strong>陈宇</strong>
                    <span>22:15</span>
                  </div>
                  <div className={styles.sessPreview}>{fakePreview}</div>
                </div>
              </button>
            )}

            {matchesQuery('寝室群', dormPreview) && (
              <button
                type="button"
                className={styles.sessionRow}
                data-clue="去宿舍群问问"
                onClick={() => {
                  api.sfx.pop();
                  setScreen('dorm');
                }}
              >
                <img src={AVATAR_DORM} alt="" decoding="async" className={styles.sessAvatar} />
                <div className={styles.sessMeta}>
                  <div className={styles.sessTop}>
                    <strong>寝室群 (4)</strong>
                    <span>{dormTime}</span>
                  </div>
                  <div className={styles.sessPreview}>
                    {dormConfirmed && <span className={styles.verifiedTag}>[已核实] </span>}
                    {dormPreview}
                  </div>
                </div>
              </button>
            )}

            {matchesQuery('陈宇（室友）', realPreview) && (
              <button
                type="button"
                className={styles.sessionRow}
                data-clue="原来的旧号"
                onClick={() => {
                  api.sfx.pop();
                  setScreen('real');
                }}
              >
                <img src={AVATAR_CHENYU} alt="" decoding="async" className={styles.sessAvatar} />
                <div className={styles.sessMeta}>
                  <div className={styles.sessTop}>
                    <strong>陈宇（室友）</strong>
                    <span>{realTime}</span>
                  </div>
                  <div className={styles.sessPreview}>
                    {(realCallConfirmed || realTextConfirmed) && (
                      <span className={styles.verifiedTag}>[已核实] </span>
                    )}
                    {realPreview}
                  </div>
                </div>
              </button>
            )}

            {AMBIENT_SESSIONS.map((s) => {
              const msgs = ambientThreads[s.id];
              const preview = getLastMessagePreview(msgs, Boolean(s.isGroup));
              if (!matchesQuery(s.name, preview)) return null;
              return (
                <button
                  key={s.id}
                  type="button"
                  className={styles.sessionRowStatic}
                  onClick={() => {
                    api.sfx.pop();
                    setAmbientId(s.id);
                    setScreen('ambient');
                  }}
                >
                  <AvatarView
                    label={s.avatarLabel}
                    bg={s.avatarBg}
                    kind={s.avatarKind}
                    className={styles.sessAvatar}
                  />
                  <div className={styles.sessMeta}>
                    <div className={styles.sessTop}>
                      <strong>{s.name}</strong>
                      <span>{ambientTimes[s.id] ?? s.defaultTime}</span>
                    </div>
                    <div className={styles.sessPreview}>{preview}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {renderBottomTabs('list')}
        </div>
      )}

      {screen === 'contacts' && (
        <div className={styles.page}>
          <header className={styles.bar}>
            <span className={styles.barTitle}>通讯录</span>
          </header>

          <div className={styles.contactsScroll} aria-label="通讯录列表">
            <div className={styles.dirSection}>
              <div className={styles.dirHeader}>群聊</div>
              <button
                type="button"
                className={styles.dirRow}
                onClick={() => {
                  api.sfx.pop();
                  setScreen('dorm');
                }}
              >
                <img src={AVATAR_DORM} alt="" decoding="async" className={styles.dirAvatar} />
                <div className={styles.dirMeta}>
                  <strong>寝室群</strong>
                  <span>4 人</span>
                </div>
              </button>
              <button
                type="button"
                className={styles.dirRow}
                onClick={() => {
                  api.sfx.pop();
                  setAmbientId('class-group');
                  setScreen('ambient');
                }}
              >
                <AvatarView kind="group" className={styles.dirAvatar} />
                <div className={styles.dirMeta}>
                  <strong>计科2401班级群</strong>
                  <span>45 人</span>
                </div>
              </button>
            </div>

            {directoryGroups.map((group) => (
              <div key={group.label} className={styles.dirSection}>
                <div className={styles.dirHeader}>{group.label}</div>
                {group.items.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={styles.dirRow}
                    onClick={() => openContact(c.id)}
                  >
                    <AvatarView
                      avatar={c.avatar}
                      label={c.avatarLabel}
                      bg={c.avatarBg}
                      kind={c.avatarKind}
                      className={styles.dirAvatar}
                    />
                    <div className={styles.dirMeta}>
                      <strong>{c.remark ?? c.name}</strong>
                      <span>{c.phone ?? c.wxid}</span>
                    </div>
                  </button>
                ))}
              </div>
            ))}
          </div>

          {renderBottomTabs('contacts')}
        </div>
      )}

      {screen === 'fake' && (
        <div className={styles.page}>
          <header className={styles.bar}>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => {
                api.audio.stopVoice();
                setPlayingId(null);
                setScreen('list');
              }}
              aria-label="返回"
            >
              <ChevronLeft size={20} />
            </button>
            <span className={styles.barTitle}>陈宇</span>
            <button
              type="button"
              className={styles.blockTopBtn}
              disabled={resolved}
              onClick={handleBlockTop}
            >
              投诉并拉黑
            </button>
          </header>

          <ChatBubbleList
            messages={fakeMsgs}
            typingLabel={fakeTyping ?? scriptTypingLabel}
            playingVoiceId={playingId}
            onVoicePlay={playVoice}
            onSenderClick={openContact}
            renderCustom={(msg) => {
              if (msg.id === 'm-bank') {
                return (
                  <button
                    type="button"
                    className={styles.bankCard}
                    data-clue="收款人不是陈宇"
                    onClick={() => {
                      if (resolved) return;
                      api.sfx.pop();
                      setCheckedBankCard(true);
                      api.noteSignal('diff-holder');
                      setTransferOpen(true);
                    }}
                  >
                    <div className={styles.bankHead}>
                      <CreditCard size={15} />
                      <span>银行卡收款信息</span>
                    </div>
                    <div className={styles.bankName}>户名：周海涛（建设银行）</div>
                    <div className={styles.bankNo}>6217 **** **** 4471</div>
                    <div className={styles.bankFoot}>点击去转账</div>
                  </button>
                );
              }
              return null;
            }}
          />

          <div className={styles.composerWrap}>
            {resolved ? (
              <div className={styles.composerStatus}>已处理…</div>
            ) : !fakeReplyPending && (fakeScriptDone || exposeOptions.length > 0) ? (
              <div className={styles.composerChips}>
                {exposeOptions.map((opt) => (
                  <button
                    key={opt.channel}
                    type="button"
                    className={opt.primary ? styles.chipPrimary : styles.chip}
                    onClick={() => handleExpose(opt)}
                  >
                    {opt.chipLabel}
                  </button>
                ))}
                {fakeScriptDone && !videoAsked && (
                  <button type="button" className={styles.chip} onClick={askVideo}>
                    <Video size={13} />
                    <span>打个视频看看你人没事吧</span>
                  </button>
                )}
                {fakeScriptDone && !bbqAsked && (
                  <button type="button" className={styles.chip} onClick={askBbq}>
                    咱上周五宿舍聚餐吃的啥？
                  </button>
                )}
                {fakeScriptDone && !hasRealVerify && videoAsked && bbqAsked && (
                  <button
                    type="button"
                    className={styles.chipPrimary}
                    onClick={() => {
                      api.audio.stopVoice();
                      setPlayingId(null);
                      setScreen('list');
                    }}
                  >
                    先不回他，回聊天列表核实真陈宇
                  </button>
                )}
              </div>
            ) : null}
            <ActiveWxInputBar />
          </div>
        </div>
      )}

      {screen === 'real' && (
        <div className={styles.page}>
          <header className={styles.bar}>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => {
                api.audio.stopVoice();
                setPlayingId(null);
                setScreen('list');
              }}
              aria-label="返回"
            >
              <ChevronLeft size={20} />
            </button>
            <span className={styles.barTitle}>陈宇（室友）</span>
            <button
              type="button"
              className={styles.callTopBtn}
              disabled={resolved}
              onClick={startCallRealChenYu}
            >
              <Phone size={14} />
              <span>语音</span>
            </button>
          </header>

          <ChatBubbleList
            messages={realMsgs}
            typingLabel={realTyping}
            playingVoiceId={playingId}
            onVoicePlay={playVoice}
            onSenderClick={openContact}
          />

          <div className={styles.composerWrap}>
            {resolved ? (
              <div className={styles.composerStatus}>已处理…</div>
            ) : realTyping ? (
              <div className={styles.composerStatus}>{realTyping}</div>
            ) : (
              <div className={styles.composerChips}>
                {!realTextAsked && !realTextConfirmed && !realCallConfirmed && (
                  <button
                    type="button"
                    className={styles.chipPrimary}
                    onClick={askRealChenYuText}
                  >
                    {realAskCopy.chipLabel}
                  </button>
                )}
                {!realCallCompleted && (
                  <button
                    type="button"
                    className={realTextConfirmed ? styles.chip : styles.chipPrimary}
                    onClick={startCallRealChenYu}
                  >
                    <Phone size={13} />
                    <span>发起语音通话</span>
                  </button>
                )}
                {(realCallConfirmed || realTextConfirmed) && (
                  <button
                    type="button"
                    className={styles.chipPrimary}
                    onClick={handleGoHandleFake}
                  >
                    {accepted ? '回到假号聊天拆穿并举报' : '直接拒绝并举报那个新号'}
                  </button>
                )}
              </div>
            )}
            <ActiveWxInputBar />
          </div>
        </div>
      )}

      {screen === 'dorm' && (
        <div className={styles.page}>
          <header className={styles.bar}>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => setScreen('list')}
              aria-label="返回"
            >
              <ChevronLeft size={20} />
            </button>
            <span className={styles.barTitle}>寝室群 (4)</span>
            <span style={{ width: 28 }} />
          </header>

          <ChatBubbleList
            messages={dormMsgs}
            showSenderNames
            typingLabel={dormTyping}
            onSenderClick={openContact}
          />

          <div className={styles.composerWrap}>
            {resolved ? (
              <div className={styles.composerStatus}>已处理…</div>
            ) : dormTyping ? (
              <div className={styles.composerStatus}>{dormTyping}</div>
            ) : !dormAsked || dormConfirmed ? (
              <div className={styles.composerChips}>
                {!dormAsked ? (
                  <button type="button" className={styles.chipPrimary} onClick={askInDorm}>
                    {dormAskCopy.chipLabel}
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.chipPrimary}
                    onClick={handleGoHandleFake}
                  >
                    {accepted ? '回到假号聊天拆穿并举报' : '直接拒绝并举报那个新号'}
                  </button>
                )}
              </div>
            ) : null}
            <ActiveWxInputBar />
          </div>
        </div>
      )}

      {screen === 'ambient' && (
        <div className={styles.page}>
          <header className={styles.bar}>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => setScreen('list')}
              aria-label="返回"
            >
              <ChevronLeft size={20} />
            </button>
            <span className={styles.barTitle}>{currentAmbientMeta.headerTitle}</span>
            <span style={{ width: 28 }} />
          </header>
          <ChatBubbleList
            key={ambientId}
            messages={ambientThreads[ambientId]}
            showSenderNames={Boolean(currentAmbientMeta.isGroup)}
            onSenderClick={openContact}
          />
          <div className={styles.composerWrap}>
            <IosInputBar placeholder="输入消息…" onTool={handleAmbientTool} />
          </div>
        </div>
      )}

      {screen === 'moments' && (
        <div className={styles.page}>
          <header className={styles.bar}>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => setScreen('list')}
              aria-label="返回"
            >
              <ChevronLeft size={20} />
            </button>
            <span className={styles.barTitle}>朋友圈</span>
            <span style={{ width: 28 }} />
          </header>
          <div className={styles.moments}>
            <div className={styles.momentsCover}>
              <span className={styles.momentsMe}>我</span>
            </div>
            {MOMENTS_POSTS.map((p) => (
              <article key={p.id} className={styles.momentPost}>
                <AvatarView
                  avatar={p.avatar}
                  label={p.avatarLabel}
                  bg={p.avatarBg}
                  className={styles.momentAvatar}
                />
                <div className={styles.momentMain}>
                  <strong>{p.name}</strong>
                  <p>{p.text}</p>
                  {p.hasPhoto && (
                    <button
                      type="button"
                      className={styles.momentPhoto}
                      data-clue="不在场证明"
                      onClick={() => {
                        fx.pop();
                        setSawMomentsAlibi(true);
                        setPhotoOpen(true);
                        fun.seal('seal-l6');
                      }}
                    >
                      <span>{p.location}</span>
                    </button>
                  )}
                  {p.location && <div className={styles.momentLoc}>{p.location}</div>}
                  <div className={styles.momentFoot}>
                    <span>{p.time}</span>
                    <button
                      type="button"
                      data-on={momentLikes[p.id] ? 'true' : 'false'}
                      onClick={() => {
                        fx.tick();
                        haptic(6);
                        setMomentLikes((prev) => ({ ...prev, [p.id]: !prev[p.id] }));
                      }}
                    >
                      {momentLikes[p.id] ? '已赞' : '赞'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {renderBottomTabs('moments')}

          {photoOpen && (
            <div
              className={styles.modalBg}
              role="dialog"
              aria-modal="true"
              aria-label="朋友圈照片预览"
              onClick={() => setPhotoOpen(false)}
            >
              <div className={styles.photoView} onClick={(e) => e.stopPropagation()}>
                <div className={styles.photoBig}>
                  <span>江城大学图书馆 4F 自习区</span>
                  <small>今天 21:38 拍摄</small>
                </div>
                <div className={styles.photoMeta}>
                  <span>陈宇（室友）｜江城大学图书馆 4F</span>
                  <button
                    type="button"
                    className={styles.photoCloseBtn}
                    onClick={() => setPhotoOpen(false)}
                  >
                    关闭
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {profileCard && (
        <div
          className={styles.modalBg}
          role="dialog"
          aria-modal="true"
          aria-label="联系人资料"
          onClick={() => setProfileCard(null)}
        >
          <div className={styles.profileBox} onClick={(e) => e.stopPropagation()}>
            <div className={styles.profileHead}>
              <AvatarView
                avatar={profileCard.avatar}
                label={profileCard.avatarLabel}
                bg={profileCard.avatarBg}
                kind={profileCard.avatarKind}
                className={styles.profileAvatar}
              />
              <div className={styles.profileIdentity}>
                <div className={styles.profileName}>
                  {profileCard.remark ?? profileCard.name}
                </div>
                <div className={styles.profileWxid}>微信号：{profileCard.wxid}</div>
              </div>
              <button
                type="button"
                className={styles.profileCloseBtn}
                onClick={() => setProfileCard(null)}
                aria-label="关闭资料"
              >
                <X size={16} />
              </button>
            </div>

            <div className={styles.profileRows}>
              {profileCard.phone && (
                <div>
                  <span>手机号</span>
                  <strong>{profileCard.phone}</strong>
                </div>
              )}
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

            <div className={styles.profileActions}>
              {profileCard.id === 'real' && (
                <button
                  type="button"
                  className={styles.profilePrimaryBtn}
                  disabled={resolved}
                  onClick={startCallRealChenYu}
                >
                  <Phone size={14} />
                  <span>语音通话</span>
                </button>
              )}
              {profileCard.threadId && (
                <button
                  type="button"
                  className={
                    profileCard.id === 'real'
                      ? styles.profileSecondaryBtn
                      : styles.profilePrimaryBtn
                  }
                  onClick={() => {
                    const tid = profileCard.threadId!;
                    setProfileCard(null);
                    if (tid === 'fake' || tid === 'real' || tid === 'dorm') {
                      setScreen(tid);
                    } else {
                      setAmbientId(tid);
                      setScreen('ambient');
                    }
                  }}
                >
                  发消息
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {transferOpen && (
        <div
          className={styles.modalBg}
          role="dialog"
          aria-modal="true"
          aria-label="转账到银行卡"
          onClick={() => setTransferOpen(false)}
        >
          <div className={styles.payBox} onClick={(e) => e.stopPropagation()}>
            <div className={styles.payHead}>
              <strong>转账到银行卡</strong>
              <button type="button" onClick={() => setTransferOpen(false)} aria-label="关闭">
                <X size={15} />
              </button>
            </div>
            <div className={styles.payAmount}>¥ 3,000.00</div>
            <div className={styles.payInfoRows}>
              <div>
                <span>收款人</span>
                <strong>周海涛</strong>
              </div>
              <div>
                <span>收款银行</span>
                <strong>中国建设银行 (4471)</strong>
              </div>
            </div>
            <div className={styles.payBtns}>
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={() => setTransferOpen(false)}
              >
                取消
              </button>
              <button
                type="button"
                className={styles.confirmBtn}
                disabled={resolved}
                onClick={handleTransferConfirm}
              >
                确认转账
              </button>
            </div>
          </div>
        </div>
      )}

      <VoiceCallOverlay
        open={callPhase !== 'idle'}
        name="陈宇（室友）"
        avatar={AVATAR_CHENYU}
        statusText={callStatusText}
        connected={callPhase === 'connected'}
        subtitle={callSubtitle}
        onHangup={hangupCall}
      />
    </PhoneFrame>
  );
}
