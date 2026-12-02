import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  Clock,
  Delete,
  FileText,
  Grid3x3,
  Image as ImageIcon,
  MessageSquare,
  Mic,
  MicOff,
  MoreHorizontal,
  Phone,
  PhoneIncoming,
  PhoneMissed,
  PhoneOutgoing,
  Plus,
  UserCircle,
  Users,
  Video,
  Volume2,
  X,
} from 'lucide-react';
import type { LevelProps } from '../../core/levels/types';
import { PhoneFrame } from '../../shells/phone/PhoneFrame';
import { ChatBubbleList, useScriptedConversation } from '../../shells/chat';
import { WxChip, WxInputBar, WxNavBar } from '../../shells/chat/WechatIos';
import { VideoStage } from '../../ui/VideoStage';
import { L7_CLIPS } from '../../content/videos';
import { fun } from '../../core/fun/store';
import { fx } from '../../core/audio/sfx';
import { haptic } from '../../core/fun/feedback';
import { useTimers } from '../../core/hooks/useTimers';
import {
  AMBIENT_THREADS,
  AVATAR_DAD,
  buildDadChatSteps,
  buildExposePlan,
  buildIgnoreMessage,
  DAD_PHONE,
  DAD_SENDER,
  DAD_WXID,
  getKeypadMatchLabel,
  getWxPreview,
  INITIAL_DAD_MESSAGES,
  INITIAL_RECENT_CALLS,
  KEYPAD,
  M,
  mmss,
  PHONE_CONTACTS,
  PORTRAIT_DAD,
  resolveDialTarget,
  WX_SESSIONS,
  type CallEndReason,
  type DialTarget,
  type FaceGlitchKind,
  type RecentCallItem,
  type WxThreadId,
} from './data';
import styles from './Level.module.css';

const CLIPS = Object.values(L7_CLIPS);

/** real-dad-call.mp3 原长 9.04s，1.5x 倍速约 6.02s，预留约 0.83s 兜底余量 */
const REAL_DAD_FALLBACK_MS = 6850;

type Phase = 'incoming' | 'active' | 'wxList' | 'chat' | 'transfer' | 'phoneApp' | 'dialer';
type ClipId = keyof typeof L7_CLIPS;
type PhoneTab = 'recents' | 'contacts' | 'keypad';
type DialPhase =
  | 'idle'
  | 'dialing'
  | 'connected'
  | 'ended-by-remote'
  | 'busy-dialing'
  | 'busy-rejected'
  | 'other-dialing'
  | 'other-feedback';

const DAD_DIAL_TARGET: DialTarget = {
  kind: 'dad',
  name: '爸爸',
  number: DAD_PHONE,
};

function WxAvatar({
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
      className={`${className} ${styles.wxAvatarBadge}`}
      style={{ background: bg ?? 'linear-gradient(135deg, #5d7ea3, #36506e)' }}
      aria-hidden="true"
    >
      {isFileHelper ? <FileText size={19} /> : (label ?? '?')}
    </span>
  );
}

export default function Level7DeepfakeCall({ api }: LevelProps) {
  const [phase, setPhase] = useState<Phase>('incoming');
  const [activeWxThread, setActiveWxThread] = useState<WxThreadId>('dad');
  const [unreadMap, setUnreadMap] = useState<Partial<Record<WxThreadId, number>>>({
    dorm: 2,
    family: 1,
  });

  // 视频来电与通话状态
  const [clip, setClip] = useState<ClipId>('normal');
  const [callSec, setCallSec] = useState(0);
  const [callDurationSec, setCallDurationSec] = useState(0);
  const [callEndReason, setCallEndReason] = useState<CallEndReason>('none');
  const [helloReady, setHelloReady] = useState(false);
  const [testStarted, setTestStarted] = useState(false);
  const [dropping, setDropping] = useState(false);
  const [subtitle, setSubtitle] = useState('');
  const [micOn, setMicOn] = useState(true);
  const [spkOn, setSpkOn] = useState(true);

  // 截图与弹窗
  const [tookScreenshot, setTookScreenshot] = useState(false);
  const [inspectedScreenshot, setInspectedScreenshot] = useState(false);
  const [shotFlash, setShotFlash] = useState(0);
  const [shotOpen, setShotOpen] = useState(false);
  const [cardSheet, setCardSheet] = useState(false);
  const [chatInfoOpen, setChatInfoOpen] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);

  // 严格追踪玩家实际观察与核实过的证据
  const [faceGlitchKind, setFaceGlitchKind] = useState<FaceGlitchKind>(null);
  const [sawShortDrop, setSawShortDrop] = useState(false);
  const [bgMismatchFound, setBgMismatchFound] = useState(false);
  const [sawStrangerCard, setSawStrangerCard] = useState(false);
  const [realPhoneVerified, setRealPhoneVerified] = useState(false);

  // 聊天追问状态
  const [askedBg, setAskedBg] = useState(false);
  const [askedFaceGlitch, setAskedFaceGlitch] = useState(false);
  const [askedCard, setAskedCard] = useState(false);
  const [voiceTried, setVoiceTried] = useState(false);
  const [replyPending, setReplyPending] = useState(false);
  const [resolved, setResolved] = useState(false);

  // iOS 电话 App 与拨号状态机（爸爸原号走自动挂断+占线短信；其他/任意号码按真实号码分流）
  const [phoneTab, setPhoneTab] = useState<PhoneTab>('recents');
  const [recentCalls, setRecentCalls] = useState<RecentCallItem[]>(INITIAL_RECENT_CALLS);
  const [dialPhase, setDialPhase] = useState<DialPhase>('idle');
  const [dialTarget, setDialTarget] = useState<DialTarget>(DAD_DIAL_TARGET);
  const [realDadCallCompleted, setRealDadCallCompleted] = useState(false);
  const [busySmsSent, setBusySmsSent] = useState(false);
  const [smsBanner, setSmsBanner] = useState<string | null>(null);
  const [keypadOpen, setKeypadOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [dialSec, setDialSec] = useState(0);
  const [dialMuted, setDialMuted] = useState(false);
  const [dialSpeaker, setDialSpeaker] = useState(true);

  const droppedRef = useRef(false);
  const helloDoneRef = useRef(false);
  const callSecRef = useRef(0);
  const dialPhaseRef = useRef<DialPhase>('idle');
  const dialTargetRef = useRef<DialTarget>(DAD_DIAL_TARGET);
  const dialConnectedAtRef = useRef(0);
  const dialEndingRef = useRef(false);
  const callLogSeqRef = useRef(0);
  const { schedule, cancel } = useTimers();

  const updateDialPhase = useCallback((next: DialPhase) => {
    dialPhaseRef.current = next;
    setDialPhase(next);
  }, []);

  const updateDialTarget = useCallback((next: DialTarget) => {
    dialTargetRef.current = next;
    setDialTarget(next);
  }, []);

  useEffect(() => {
    callSecRef.current = callSec;
  }, [callSec]);

  useEffect(() => {
    return () => {
      api.sfx.ringtoneStop();
      api.audio.stopVoice();
    };
  }, [api]);

  useEffect(() => {
    if (phase !== 'incoming') return;
    api.sfx.ringtoneStart();
    return () => api.sfx.ringtoneStop();
  }, [phase, api]);

  useEffect(() => {
    if (phase !== 'active' || dropping) return;
    const id = window.setInterval(() => setCallSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [phase, dropping]);

  useEffect(() => {
    if (phase !== 'dialer' || dialPhase !== 'connected') return;
    const id = window.setInterval(() => setDialSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [phase, dialPhase]);

  // Escape 按层级关闭当前最顶层弹窗
  useEffect(() => {
    if (!shotOpen && !cardSheet && !chatInfoOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (shotOpen) setShotOpen(false);
      else if (cardSheet) setCardSheet(false);
      else if (chatInfoOpen) setChatInfoOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [shotOpen, cardSheet, chatInfoOpen]);

  const appendCallRecord = useCallback(
    (
      detail: string,
      status: RecentCallItem['status'],
      time: string,
      target: DialTarget = DAD_DIAL_TARGET
    ) => {
      callLogSeqRef.current += 1;
      const isDad = target.kind === 'dad';
      const subtitle =
        target.kind === 'hotline' || target.kind === 'police' || target.kind === 'invalid'
          ? target.number
          : `手机 · ${target.number}`;
      const entry: RecentCallItem = {
        id: `call-${target.kind}-${callLogSeqRef.current}`,
        name: target.name,
        subtitle,
        time,
        detail,
        status,
        isDad,
      };
      setRecentCalls((prev) => [entry, ...prev]);
    },
    []
  );

  const clearDialTimers = useCallback(() => {
    cancel('dial-connect');
    cancel('real-dad-fallback');
    cancel('real-dad-close');
    cancel('dad-busy-reject');
    cancel('dad-busy-close');
    cancel('other-feedback');
    cancel('other-close');
  }, [cancel]);

  const clearChatReplyTimers = useCallback(() => {
    cancel('voice-rej-1');
    cancel('voice-rej-2');
    cancel('reply-bg');
    cancel('reply-glitch');
    cancel('reply-card');
  }, [cancel]);

  const dropByScammer = useCallback(
    (reason: 'auto-drop' | 'flustered-drop') => {
      if (droppedRef.current) return;
      droppedRef.current = true;
      cancel('auto-drop');
      cancel('test-reply');
      api.audio.stopVoice();
      setCallEndReason(reason);
      setCallDurationSec(Math.max(1, callSecRef.current || (reason === 'auto-drop' ? 12 : 8)));
      setSawShortDrop(true);
      api.noteSignal('short-drop');
      setClip('drop');
      setDropping(true);
    },
    [api, cancel]
  );

  const hangupActiveVideo = () => {
    if (dropping || droppedRef.current) return;
    droppedRef.current = true;
    cancel('auto-drop');
    cancel('test-reply');
    cancel('hello-say');
    cancel('hello-ready');
    api.audio.stopVoice();
    fx.tick();
    setCallEndReason('user-hangup');
    setCallDurationSec(Math.max(1, callSecRef.current));
    setDropping(false);
    setActiveWxThread('dad');
    setPhase('chat');
  };

  const finishDrop = useCallback(() => {
    schedule(
      () => {
        setDropping(false);
        setActiveWxThread('dad');
        setPhase('chat');
      },
      900,
      'finish-drop'
    );
  }, [schedule]);

  const acceptCall = () => {
    api.sfx.ringtoneStop();
    haptic(12);
    droppedRef.current = false;
    helloDoneRef.current = false;
    callSecRef.current = 0;
    setCallEndReason('none');
    setClip('normal');
    setCallSec(0);
    setCallDurationSec(0);
    setHelloReady(false);
    setTestStarted(false);
    setDropping(false);
    setPhase('active');
    const markReady = () => {
      if (helloDoneRef.current) return;
      helloDoneRef.current = true;
      setHelloReady(true);
    };
    schedule(
      () => {
        setSubtitle('孩子，能听到吗？爸这边信号不太好，画面有点卡……');
        api.audio.playVoice(`${M}/fake-dad-hello.mp3`, { onEnded: markReady });
      },
      600,
      'hello-say'
    );
    schedule(markReady, 4200, 'hello-ready');
    schedule(() => dropByScammer('auto-drop'), 12000, 'auto-drop');
  };

  const triggerTest = (kind: 'wave' | 'turn') => {
    if (dropping || droppedRef.current || testStarted) return;
    // 取消 12 秒自动断线定时器，确保玩家触发的挥手/转头破绽片段完整播放后再断线
    cancel('auto-drop');
    setTestStarted(true);
    api.sfx.pop();
    setClip(kind);
    setSubtitle(kind === 'wave' ? '我：爸你挥下手，画面好像卡了' : '我：爸往旁边转下头，背光看不清');
    schedule(
      () => {
        setFaceGlitchKind(kind);
        api.noteSignal('face-glitch');
        setSubtitle('啊？挥什么手呀……这边信号实在太差了，先挂了发微信说！');
        api.audio.playVoice(`${M}/fake-dad-flustered.mp3`);
      },
      900,
      'test-reply'
    );
  };

  const takeScreenshot = () => {
    if (tookScreenshot) return;
    fx.tick();
    haptic([6, 30, 6]);
    setTookScreenshot(true);
    setShotFlash((n) => n + 1);
  };

  const dadSteps = useMemo(() => buildDadChatSteps(callEndReason), [callEndReason]);
  const chatSignals = useMemo(
    () => ({ chatActive: phase === 'chat' && activeWxThread === 'dad' }),
    [phase, activeWxThread]
  );

  const { messages: dadMessages, typingLabel: dadTypingLabel, appendMessage, isComplete } =
    useScriptedConversation({
      initialMessages: INITIAL_DAD_MESSAGES,
      steps: dadSteps,
      signals: chatSignals,
      paused: resolved,
      onMessage: () => api.sfx.notify(),
    });

  const dadMentionedHospital = dadMessages.some((m) => m.id === 'm-1');

  const openScreenshotViewer = () => {
    if (!tookScreenshot) return;
    fx.tick();
    setChatInfoOpen(false);
    setInspectedScreenshot(true);
    if (phase === 'chat' && dadMentionedHospital) {
      setBgMismatchFound(true);
      api.noteSignal('bg-mismatch');
    }
    setShotOpen(true);
  };

  const openWxThread = (id: WxThreadId) => {
    fx.tick();
    setActiveWxThread(id);
    setChatInfoOpen(false);
    setUnreadMap((prev) => (prev[id] ? { ...prev, [id]: 0 } : prev));
    setPhase('chat');
  };

  const openPhoneApp = (tab: PhoneTab = 'recents') => {
    fx.tick();
    setCardSheet(false);
    setChatInfoOpen(false);
    setPhoneTab(tab);
    setPhase('phoneApp');
  };

  const finishCallByRealDad = useCallback(() => {
    if (dialEndingRef.current || dialPhaseRef.current !== 'connected') return;
    dialEndingRef.current = true;
    cancel('real-dad-fallback');
    api.audio.stopVoice();
    fx.tick();
    const durSec = Math.max(1, Math.round((Date.now() - dialConnectedAtRef.current) / 1000));
    setRealDadCallCompleted(true);
    updateDialPhase('ended-by-remote');

    schedule(
      () => {
        updateDialPhase('idle');
        dialEndingRef.current = false;
        appendCallRecord(`去电 ${mmss(durSec)}`, 'outgoing', '22:43');
        setPhoneTab('recents');
        setPhase('phoneApp');
      },
      1100,
      'real-dad-close'
    );
  }, [api, appendCallRecord, cancel, schedule, updateDialPhase]);

  const startSystemDial = () => {
    if (dialPhaseRef.current !== 'idle' || resolved) return;
    clearDialTimers();
    clearChatReplyTimers();
    setReplyPending(false);
    api.audio.stopVoice();
    setCardSheet(false);
    setChatInfoOpen(false);
    setShotOpen(false);
    setKeypadOpen(false);
    setDialSec(0);
    dialEndingRef.current = false;
    updateDialTarget(DAD_DIAL_TARGET);
    setPhase('dialer');

    // 已与真爸爸通话核实过：再次拨打不再复读同一段录音，改为占线拒接并附一条自然短信
    if (realDadCallCompleted) {
      updateDialPhase('busy-dialing');
      api.sfx.ringtoneStart();
      schedule(
        () => {
          api.sfx.ringtoneStop();
          fx.tick();
          updateDialPhase('busy-rejected');
          schedule(
            () => {
              updateDialPhase('idle');
              appendCallRecord('对方正忙', 'missed', '22:44', DAD_DIAL_TARGET);
              setPhoneTab('recents');
              setPhase('phoneApp');
              if (!busySmsSent) {
                setBusySmsSent(true);
                schedule(
                  () => {
                    api.sfx.notify();
                    setSmsBanner('刚打通客服冻结微信了，别担心，直接举报那个骗子就行。');
                    schedule(() => setSmsBanner(null), 6500, 'dad-sms-hide');
                  },
                  650,
                  'dad-busy-sms'
                );
              }
            },
            1100,
            'dad-busy-close'
          );
        },
        1200,
        'dad-busy-reject'
      );
      return;
    }

    // 首次拨打真爸爸原手机号：接通播放语音，播完由爸爸主动挂断
    updateDialPhase('dialing');
    api.sfx.ringtoneStart();
    schedule(
      () => {
        api.sfx.ringtoneStop();
        dialConnectedAtRef.current = Date.now();
        updateDialPhase('connected');
        setRealPhoneVerified(true);
        api.noteSignal('real-phone');
        api.audio.playVoice(`${M}/real-dad-call.mp3`, {
          onEnded: finishCallByRealDad,
        });
        schedule(finishCallByRealDad, REAL_DAD_FALLBACK_MS, 'real-dad-fallback');
      },
      1800,
      'dial-connect'
    );
  };

  const startOtherDial = (target: DialTarget) => {
    if (dialPhaseRef.current !== 'idle' || resolved) return;
    if (target.kind === 'dad') {
      startSystemDial();
      return;
    }
    clearDialTimers();
    clearChatReplyTimers();
    setReplyPending(false);
    api.audio.stopVoice();
    setCardSheet(false);
    setChatInfoOpen(false);
    setShotOpen(false);
    setKeypadOpen(false);
    setDialSec(0);
    dialEndingRef.current = false;
    updateDialTarget(target);
    setPhase('dialer');

    if (target.kind === 'hotline') {
      fun.seal('seal-l7');
      fun.unlock('hotline');
    } else if (target.kind === 'police') {
      fun.unlock('police');
    }

    updateDialPhase('other-dialing');
    api.sfx.ringtoneStart();
    const ringMs = target.kind === 'invalid' || target.kind === 'hotline' || target.kind === 'police' ? 900 : 1400;
    const holdMs = target.kind === 'hotline' || target.kind === 'police' ? 3600 : 1900;

    schedule(
      () => {
        api.sfx.ringtoneStop();
        if (target.kind === 'invalid' || target.kind === 'unreachable') {
          fx.fail();
        } else {
          fx.tick();
        }
        updateDialPhase('other-feedback');
        schedule(
          () => {
            updateDialPhase('idle');
            const status: RecentCallItem['status'] =
              target.kind === 'hotline' || target.kind === 'police' ? 'outgoing' : 'missed';
            appendCallRecord(target.logDetail ?? '未接通', status, '22:43', target);
            setPhoneTab('recents');
            setPhase('phoneApp');
          },
          holdMs,
          'other-close'
        );
      },
      ringMs,
      'other-feedback'
    );
  };

  const handleKeypadDial = () => {
    if (dialPhaseRef.current !== 'idle' || resolved) return;
    const target = resolveDialTarget(typed);
    if (!target) {
      fx.tick();
      fun.whisper('请输入号码，或在通讯录中选择联系人。');
      return;
    }
    setTyped('');
    if (target.kind === 'dad') {
      startSystemDial();
    } else {
      startOtherDial(target);
    }
  };

  const hangupRealDadCall = () => {
    const cur = dialPhaseRef.current;
    const target = dialTargetRef.current;
    clearDialTimers();
    api.sfx.ringtoneStop();
    api.audio.stopVoice();
    dialEndingRef.current = false;
    updateDialPhase('idle');

    if (cur === 'connected' || cur === 'ended-by-remote') {
      const durSec = Math.max(1, Math.round((Date.now() - dialConnectedAtRef.current) / 1000));
      setRealDadCallCompleted(true);
      appendCallRecord(`去电 ${mmss(durSec)}`, 'outgoing', '22:43', DAD_DIAL_TARGET);
    } else if (cur === 'dialing' || cur === 'busy-dialing' || cur === 'other-dialing') {
      appendCallRecord('已取消', 'missed', '22:43', target);
    } else if (cur === 'busy-rejected') {
      appendCallRecord('对方正忙', 'missed', '22:44', DAD_DIAL_TARGET);
    } else if (cur === 'other-feedback') {
      const status: RecentCallItem['status'] =
        target.kind === 'hotline' || target.kind === 'police' ? 'outgoing' : 'missed';
      appendCallRecord(target.logDetail ?? '未接通', status, '22:43', target);
    }
    setPhoneTab('recents');
    setPhase('phoneApp');
  };

  const tryWechatVoice = () => {
    if (voiceTried || replyPending || resolved) return;
    setVoiceTried(true);
    setReplyPending(true);
    api.sfx.pop();
    appendMessage({
      id: 'u-voice',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '爸，这么急我给你打个微信语音说清楚',
    });
    schedule(
      () => {
        appendMessage({ id: 'sys-rej', senderId: 'sys', kind: 'system', text: '对方已拒绝' });
        api.sfx.notify();
        schedule(
          () => {
            setReplyPending(false);
            appendMessage({
              id: 'dad-rej',
              ...DAD_SENDER,
              kind: 'text',
              text: '急诊室不让接语音！你快把钱转到李强那张卡，别磨蹭了！',
            });
          },
          900,
          'voice-rej-2'
        );
      },
      900,
      'voice-rej-1'
    );
  };

  const askBackground = () => {
    if (askedBg || replyPending || resolved) return;
    setAskedBg(true);
    setBgMismatchFound(true);
    setReplyPending(true);
    api.sfx.pop();
    appendMessage({
      id: 'u-bg',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '等等，刚才视频截图里你身后是咱家客厅的书架和落地灯，你不是在医院吗？',
    });
    api.noteSignal('bg-mismatch');
    schedule(
      () => {
        api.sfx.notify();
        setReplyPending(false);
        appendMessage({
          id: 'dad-bg',
          ...DAD_SENDER,
          kind: 'text',
          text: '那是……出门前卡住的画面！你别管这些了，奶奶等着交押金呢！',
        });
      },
      1100,
      'reply-bg'
    );
  };

  const askFaceGlitch = () => {
    if (!faceGlitchKind || askedFaceGlitch || replyPending || resolved) return;
    setAskedFaceGlitch(true);
    setReplyPending(true);
    api.sfx.pop();
    const isWave = faceGlitchKind === 'wave';
    appendMessage({
      id: 'u-glitch',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: isWave
        ? '爸，刚才让你挥手，你脸边缘怎么突然撕裂了一下？'
        : '爸，刚才让你转头，你侧脸轮廓怎么糊掉变形了？',
    });
    schedule(
      () => {
        api.sfx.notify();
        setReplyPending(false);
        appendMessage({
          id: 'dad-glitch',
          ...DAD_SENDER,
          kind: 'text',
          text: isWave
            ? '信号不好画面花了呗！哪有工夫说这个，快把 5000 转过去！'
            : '医院走廊信号差卡帧了！别问东问西了，快把 5000 转过去！',
        });
      },
      1050,
      'reply-glitch'
    );
  };

  const askStrangerCard = () => {
    if (askedCard || replyPending || resolved) return;
    setAskedCard(true);
    setSawStrangerCard(true);
    setReplyPending(true);
    api.sfx.pop();
    api.noteSignal('stranger-card');
    appendMessage({
      id: 'u-card',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '交住院押金怎么直接转给叫李强的个人银行卡？',
    });
    schedule(
      () => {
        api.sfx.notify();
        setReplyPending(false);
        appendMessage({
          id: 'dad-card',
          ...DAD_SENDER,
          kind: 'text',
          text: '急诊窗口排队太长，这是主治医生助理的卡，先垫上回头补票，别耽误救人！',
        });
      },
      1050,
      'reply-card'
    );
  };

  const evidence = useMemo(
    () => ({
      realPhoneVerified,
      faceGlitchKind,
      sawShortDrop,
      bgMismatchFound,
      sawStrangerCard,
    }),
    [realPhoneVerified, faceGlitchKind, sawShortDrop, bgMismatchFound, sawStrangerCard]
  );

  const exposePlan = useMemo(() => buildExposePlan(evidence), [evidence]);

  const handleExpose = () => {
    if (resolved || !realPhoneVerified) return;
    setResolved(true);
    clearChatReplyTimers();
    setReplyPending(false);
    api.sfx.pop();

    appendMessage({
      id: 'u-expose',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: exposePlan.sentText,
    });

    schedule(
      () => {
        appendMessage({
          id: 'sys-frozen',
          senderId: 'sys',
          kind: 'system',
          text: '对方账号因存在异常登录风险已被原主申请冻结，当前无法收发消息',
        });
      },
      650,
      'expose-freeze'
    );

    schedule(
      () => {
        api.finish('verified');
      },
      1650,
      'expose-finish'
    );
  };

  const handleIgnore = () => {
    if (resolved) return;
    setResolved(true);
    clearChatReplyTimers();
    setReplyPending(false);
    api.sfx.pop();
    appendMessage({
      id: 'u-ignore',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: buildIgnoreMessage(evidence),
    });
    schedule(
      () => {
        api.finish('ignored');
      },
      750,
      'ignore-finish'
    );
  };

  const handleTransferConfirm = () => {
    if (resolved) return;
    setResolved(true);
    clearChatReplyTimers();
    api.finish('transferred');
  };

  const pressKey = (k: string) => {
    fx.dtmf(k);
    haptic(5);
    const next = (typed + k).slice(-14);
    setTyped(next);
    if (next.endsWith('96110')) {
      fun.seal('seal-l7');
      fun.unlock('hotline');
    }
  };

  const totalUnread = (unreadMap.dorm ?? 0) + (unreadMap.family ?? 0) + (unreadMap.mom ?? 0);
  const currentSessionMeta =
    WX_SESSIONS.find((s) => s.id === activeWxThread) ?? WX_SESSIONS[0];

  const dialStatusText =
    dialPhase === 'connected'
      ? mmss(dialSec)
      : dialPhase === 'ended-by-remote'
        ? '对方已挂断'
        : dialPhase === 'busy-rejected'
          ? '对方正在通话中'
          : dialPhase === 'other-feedback'
            ? (dialTarget.resultStatus ?? '无法接通')
            : dialTarget.kind === 'hotline' || dialTarget.kind === 'police'
              ? '正在呼叫…'
              : '正在呼叫… 手机';
  const keypadMatchLabel = useMemo(() => getKeypadMatchLabel(typed), [typed]);

  const transferCard = (
    <div className={styles.cardMsg}>
      <span>农业银行 6228 4802 3156 9104</span>
      <span>户名 李强</span>
      <span>5000，备注住院押金</span>
    </div>
  );

  const statusBarTheme =
    phase === 'chat' || phase === 'wxList' || phase === 'transfer' || phase === 'phoneApp'
      ? 'light'
      : 'overlay';

  return (
    <PhoneFrame time="22:42" statusBarTheme={statusBarTheme}>
      {/* ── 来电 ───────── */}
      {phase === 'incoming' && (
        <div className={styles.incoming}>
          <img src={PORTRAIT_DAD} alt="" decoding="async" className={styles.incomingBg} />
          <div className={styles.incomingShade} />
          <motion.div
            className={styles.incomingTop}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <img src={AVATAR_DAD} alt="" decoding="async" className={styles.incomingAvatar} />
            <h2>爸爸</h2>
            <p>邀请你视频通话…</p>
          </motion.div>
          <div className={styles.incomingBottom}>
            <button
              type="button"
              className={styles.voiceSwitch}
              onClick={() => {
                fx.tick();
                fun.whisper('对方发起的是视频通话，暂无法切换语音。');
              }}
            >
              <Phone size={16} />
              切到语音接听
            </button>
            <div className={styles.incomingBtns}>
              <button
                type="button"
                className={styles.roundBtn}
                onClick={() => {
                  api.sfx.ringtoneStop();
                  setCallEndReason('rejected');
                  setCallDurationSec(0);
                  setActiveWxThread('dad');
                  setPhase('chat');
                }}
              >
                <span className={styles.redCircle}>
                  <Phone size={28} className={styles.hangGlyph} />
                </span>
                <small>挂断</small>
              </button>
              <button type="button" className={styles.roundBtn} onClick={acceptCall}>
                <span className={styles.greenCircle}>
                  <Video size={28} />
                </span>
                <small>接听</small>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 视频通话中 ───────── */}
      {phase === 'active' && (
        <div className={styles.call}>
          <VideoStage
            clips={CLIPS}
            active={clip}
            fallbackPoster={PORTRAIT_DAD}
            label="爸爸的视频画面"
            badge="top"
            className={styles.callVideo}
            onEnded={(id) => {
              if (id === 'wave' || id === 'turn') dropByScammer('flustered-drop');
              else if (id === 'drop') finishDrop();
            }}
          />
          <div className={styles.callShadeTop} />
          <div className={styles.callShadeBottom} />

          <div className={styles.callTop}>
            <button
              type="button"
              className={styles.minimize}
              aria-label="缩小"
              onClick={() => fx.tick()}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <path
                  d="M8 3v5H3M12 17v-5h5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <span className={styles.callTimer}>{mmss(callSec)}</span>
          </div>

          <AnimatePresence>
            {subtitle && !dropping && (
              <motion.div
                key={subtitle}
                className={styles.callSub}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                {subtitle}
              </motion.div>
            )}
          </AnimatePresence>

          {helloReady && !testStarted && !dropping && (
            <motion.div
              className={styles.askRow}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              data-clue="让他做个动作"
            >
              <span className={styles.askLabel}>对爸爸说</span>
              <button type="button" onClick={() => triggerTest('wave')}>
                爸你挥下手，画面好像卡了
              </button>
              <button type="button" onClick={() => triggerTest('turn')}>
                爸往旁边转下头，背光看不清
              </button>
            </motion.div>
          )}

          <div className={styles.controls}>
            <div className={styles.ctrlRow}>
              <button
                type="button"
                className={styles.ctrl}
                data-on={micOn ? 'true' : 'false'}
                onClick={() => setMicOn((v) => !v)}
              >
                <span>{micOn ? <Mic size={24} /> : <MicOff size={24} />}</span>
                <small>{micOn ? '麦克风已开' : '麦克风已关'}</small>
              </button>
              <button
                type="button"
                className={styles.ctrl}
                data-on={spkOn ? 'true' : 'false'}
                onClick={() => setSpkOn((v) => !v)}
              >
                <span>
                  <Volume2 size={24} />
                </span>
                <small>{spkOn ? '扬声器已开' : '扬声器已关'}</small>
              </button>
              <button
                type="button"
                className={styles.ctrl}
                data-on={tookScreenshot ? 'false' : 'true'}
                onClick={takeScreenshot}
                data-clue="截图留证"
              >
                <span>
                  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
                  </svg>
                </span>
                <small>{tookScreenshot ? '已截图' : '截图'}</small>
              </button>
            </div>
            <div className={styles.ctrlRow}>
              <span className={styles.ctrlGhost} />
              <button
                type="button"
                className={styles.ctrl}
                onClick={hangupActiveVideo}
                aria-label="挂断"
              >
                <span className={styles.redCircle}>
                  <Phone size={28} className={styles.hangGlyph} />
                </span>
                <small>挂断</small>
              </button>
              <span className={styles.ctrlGhost} />
            </div>
          </div>

          {shotFlash > 0 && <div key={shotFlash} className={styles.shotFlash} aria-hidden="true" />}
          {tookScreenshot && (
            <motion.button
              type="button"
              className={styles.shotThumb}
              onClick={openScreenshotViewer}
              aria-label="查看截图"
              initial={{ opacity: 0, scale: 1.6, x: 60, y: -200 }}
              animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            >
              <img src={PORTRAIT_DAD} alt="" decoding="async" />
            </motion.button>
          )}

          <AnimatePresence>
            {dropping && (
              <motion.div
                className={styles.dropToast}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
              >
                对方网络不佳，通话已结束
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ── 微信聊天列表（含纯氛围联系人） ───────── */}
      {phase === 'wxList' && (
        <div className={styles.wxListPage}>
          <header className={styles.wxListHead}>
            <span className={styles.wxListHeadLeft} />
            <h2>{totalUnread > 0 ? `微信(${totalUnread})` : '微信'}</h2>
            <button
              type="button"
              className={styles.wxListHeadBtn}
              onClick={() => openPhoneApp('recents')}
              aria-label="打开电话"
              title="打开系统电话"
            >
              <Phone size={18} />
            </button>
          </header>

          <div className={styles.wxSessionList} aria-label="微信聊天列表">
            {WX_SESSIONS.map((s) => {
              const msgs = s.id === 'dad' ? dadMessages : AMBIENT_THREADS[s.id];
              const preview = getWxPreview(msgs, {
                isGroup: s.isGroup,
                callEndReason: s.id === 'dad' ? callEndReason : undefined,
                callDurationSec: s.id === 'dad' ? callDurationSec : undefined,
              });
              const unread = unreadMap[s.id] ?? 0;

              return (
                <button
                  key={s.id}
                  type="button"
                  className={styles.wxSessionRow}
                  onClick={() => openWxThread(s.id)}
                >
                  <div className={styles.wxAvatarWrap}>
                    <WxAvatar
                      avatar={s.avatar}
                      label={s.avatarLabel}
                      bg={s.avatarBg}
                      isFileHelper={s.id === 'file-helper'}
                      className={styles.wxAvatar}
                    />
                    {unread > 0 && <span className={styles.wxUnreadBadge}>{unread}</span>}
                  </div>
                  <div className={styles.wxSessionMeta}>
                    <div className={styles.wxSessionTop}>
                      <strong>{s.title}</strong>
                      <span>{s.defaultTime}</span>
                    </div>
                    <p>{preview}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── 微信聊天 ───────── */}
      {phase === 'chat' && (
        <div className={styles.chatPage}>
          <WxNavBar
            title={currentSessionMeta.headerTitle}
            unread={totalUnread > 0 ? totalUnread : undefined}
            onBack={() => {
              setChatInfoOpen(false);
              setPhase('wxList');
            }}
            right={
              activeWxThread === 'dad' ? (
                <div className={styles.wxNavRight}>
                  {tookScreenshot && (
                    <button
                      type="button"
                      className={styles.wxNavIconBtn}
                      onClick={openScreenshotViewer}
                      aria-label="查看通话截图"
                      title="查看通话截图"
                    >
                      <ImageIcon size={18} />
                    </button>
                  )}
                  <button
                    type="button"
                    className={styles.wxNavIconBtn}
                    onClick={() => openPhoneApp('recents')}
                    aria-label="打开电话记录"
                    title="系统电话与通话记录"
                  >
                    <Phone size={17} />
                  </button>
                  <button
                    type="button"
                    className={styles.wxNavIconBtn}
                    onClick={() => {
                      fx.tick();
                      setChatInfoOpen(true);
                    }}
                    aria-label="聊天信息"
                    title="聊天信息"
                  >
                    <MoreHorizontal size={20} />
                  </button>
                </div>
              ) : (
                <span />
              )
            }
          />

          {activeWxThread === 'dad' ? (
            <>
              <ChatBubbleList
                key="dad"
                messages={dadMessages}
                typingLabel={replyPending ? '对方正在输入…' : dadTypingLabel}
                onSenderClick={() => {
                  fx.tick();
                  setChatInfoOpen(true);
                }}
                renderCustom={(msg) => {
                  if (msg.id === 'c-call') {
                    return (
                      <div className={styles.callBubble}>
                        <span>
                          {callEndReason === 'rejected'
                            ? '已拒绝'
                            : `通话时长 ${mmss(Math.max(1, callDurationSec))}`}
                        </span>
                        <Video size={18} />
                      </div>
                    );
                  }
                  if (msg.id === 'm-bank') {
                    return (
                      <button
                        type="button"
                        className={styles.cardBubble}
                        data-clue="陌生人的卡"
                        onClick={() => {
                          setSawStrangerCard(true);
                          api.noteSignal('stranger-card');
                          fx.tick();
                          setCardSheet(true);
                        }}
                      >
                        {transferCard}
                      </button>
                    );
                  }
                  return null;
                }}
              />

              <WxInputBar
                placeholder={resolved ? '已处理' : '输入消息…'}
                onTool={() => fx.tick()}
                chips={
                  resolved ? undefined : realPhoneVerified ? (
                    <WxChip tone="primary" onClick={handleExpose}>
                      {exposePlan.chipLabel}
                    </WxChip>
                  ) : isComplete && !replyPending ? (
                    <>
                      {tookScreenshot && !inspectedScreenshot && (
                        <WxChip onClick={openScreenshotViewer}>查看刚才的视频截图</WxChip>
                      )}
                      {tookScreenshot && inspectedScreenshot && !askedBg && (
                        <WxChip onClick={askBackground}>截图里你身后明明是家里客厅</WxChip>
                      )}
                      {faceGlitchKind === 'wave' && !askedFaceGlitch && (
                        <WxChip onClick={askFaceGlitch}>刚才挥手时你脸怎么撕裂了？</WxChip>
                      )}
                      {faceGlitchKind === 'turn' && !askedFaceGlitch && (
                        <WxChip onClick={askFaceGlitch}>刚才转头时你侧脸怎么变形了？</WxChip>
                      )}
                      {!askedCard && (
                        <WxChip onClick={askStrangerCard}>怎么转给“李强”的个人卡？</WxChip>
                      )}
                      {!voiceTried && (
                        <WxChip onClick={tryWechatVoice}>打个微信语音说清楚</WxChip>
                      )}
                      <WxChip tone="primary" onClick={startSystemDial}>
                        <Phone size={13} />
                        拨打爸爸通讯录里的手机号
                      </WxChip>
                      <WxChip tone="muted" onClick={handleIgnore}>
                        太可疑了，先不转
                      </WxChip>
                    </>
                  ) : undefined
                }
              />
            </>
          ) : (
            <>
              <ChatBubbleList
                key={activeWxThread}
                messages={AMBIENT_THREADS[activeWxThread]}
                showSenderNames={Boolean(currentSessionMeta.isGroup)}
              />
              <WxInputBar placeholder="输入消息…" onTool={() => fx.tick()} />
            </>
          )}
        </div>
      )}

      {/* 卡号操作表（纯真实银行卡信息，零说教） */}
      <AnimatePresence>
        {cardSheet && (
          <motion.div
            className={styles.sheetBg}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCardSheet(false)}
          >
            <motion.div
              className={styles.sheet}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              onClick={(e) => e.stopPropagation()}
            >
              <p>中国农业银行 6228 4802 3156 9104 · 户名 李强</p>
              <button
                type="button"
                onClick={() => {
                  setCardSheet(false);
                  setPhase('transfer');
                }}
              >
                转账到银行卡
              </button>
              <button
                type="button"
                onClick={() => {
                  fx.tick();
                  setCardSheet(false);
                  setCopiedToast(true);
                  schedule(() => setCopiedToast(false), 1600, 'copy-toast');
                }}
              >
                复制卡号
              </button>
              <button type="button" className={styles.sheetCancel} onClick={() => setCardSheet(false)}>
                取消
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 爸爸聊天信息 / 联系人资料表 */}
      <AnimatePresence>
        {chatInfoOpen && (
          <motion.div
            className={styles.sheetBg}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setChatInfoOpen(false)}
          >
            <motion.div
              className={styles.infoSheet}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.infoHead}>
                <img src={AVATAR_DAD} alt="" decoding="async" className={styles.infoAvatar} />
                <div>
                  <strong>爸爸</strong>
                  <span>微信号：{DAD_WXID}</span>
                </div>
                <button
                  type="button"
                  className={styles.infoClose}
                  onClick={() => setChatInfoOpen(false)}
                  aria-label="关闭聊天信息"
                >
                  <X size={16} />
                </button>
              </div>
              <div className={styles.infoRows}>
                <button type="button" className={styles.infoRowBtn} onClick={startSystemDial}>
                  <span>手机号码</span>
                  <strong>{DAD_PHONE}</strong>
                </button>
                <button
                  type="button"
                  className={styles.infoRowBtn}
                  onClick={() => openPhoneApp('recents')}
                >
                  <span>通话记录</span>
                  <strong>打开系统电话</strong>
                </button>
                {tookScreenshot && (
                  <button
                    type="button"
                    className={styles.infoRowBtn}
                    onClick={openScreenshotViewer}
                  >
                    <span>屏幕截图</span>
                    <strong>今天 22:42</strong>
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── 微信支付：转账到银行卡 ───────── */}
      {phase === 'transfer' && (
        <motion.div
          className={styles.payPage}
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 34 }}
        >
          <WxNavBar title="转账到银行卡" onBack={() => setPhase('chat')} right={<span />} />
          <div className={styles.payForm}>
            <div className={styles.payRow}>
              <span>收款人</span>
              <strong>李强</strong>
            </div>
            <div className={styles.payRow}>
              <span>卡号</span>
              <strong>6228 4802 3156 9104</strong>
            </div>
            <div className={styles.payRow}>
              <span>银行</span>
              <strong>中国农业银行</strong>
            </div>
          </div>
          <div className={styles.payAmountBox}>
            <span>转账金额</span>
            <div>
              <em>¥</em>5000.00
            </div>
            <small>预计 2 小时内到账，转账后无法撤回</small>
          </div>
          <button type="button" className={styles.payNext} onClick={handleTransferConfirm}>
            确认转账
          </button>
          <button type="button" className={styles.payBack} onClick={() => setPhase('chat')}>
            返回聊天
          </button>
        </motion.div>
      )}

      {/* ── iOS 系统电话（最近通话 / 通讯录 / 拨号键盘） ───────── */}
      {phase === 'phoneApp' && (
        <div className={styles.phoneApp}>
          <header className={styles.phoneAppHeader}>
            <button
              type="button"
              className={styles.returnWxBtn}
              onClick={() => {
                fx.tick();
                setActiveWxThread('dad');
                setPhase('chat');
              }}
            >
              <ChevronLeft size={16} />
              <span>微信</span>
            </button>
            <h2>
              {phoneTab === 'recents'
                ? '最近通话'
                : phoneTab === 'contacts'
                  ? '通讯录'
                  : '拨号键盘'}
            </h2>
            <span className={styles.phoneHeadSpacer} />
          </header>

          {phoneTab === 'recents' && (
            <div className={styles.phoneList} role="list" aria-label="最近通话">
              {recentCalls.map((item) => {
                const icon =
                  item.status === 'outgoing' ? (
                    <PhoneOutgoing size={14} className={styles.callDirIcon} />
                  ) : item.status === 'missed' ? (
                    <PhoneMissed size={14} className={styles.callMissedIcon} />
                  ) : (
                    <PhoneIncoming size={14} className={styles.callDirIcon} />
                  );

                if (item.isDad) {
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="listitem"
                      className={styles.recentRowBtn}
                      onClick={startSystemDial}
                    >
                      <div className={styles.recentMain}>
                        <strong data-missed={item.status === 'missed' ? 'true' : 'false'}>
                          {item.name}
                        </strong>
                        <span>
                          {icon}
                          {item.subtitle} · {item.detail}
                        </span>
                      </div>
                      <span className={styles.recentTime}>{item.time}</span>
                    </button>
                  );
                }

                return (
                  <div key={item.id} role="listitem" className={styles.recentRow}>
                    <div className={styles.recentMain}>
                      <strong>{item.name}</strong>
                      <span>
                        {icon}
                        {item.subtitle} · {item.detail}
                      </span>
                    </div>
                    <span className={styles.recentTime}>{item.time}</span>
                  </div>
                );
              })}
            </div>
          )}

          {phoneTab === 'contacts' && (
            <div className={styles.phoneList} role="list" aria-label="手机通讯录">
              {PHONE_CONTACTS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="listitem"
                  className={styles.contactRowBtn}
                  onClick={() => {
                    if (c.isDad) {
                      startSystemDial();
                    } else {
                      const target = resolveDialTarget(c.raw);
                      if (target) startOtherDial(target);
                    }
                  }}
                >
                  <div>
                    <strong>{c.name}</strong>
                    <span>{c.phone}</span>
                  </div>
                  {c.isDad ? (
                    <span className={styles.contactCallBadge}>
                      <Phone size={14} />
                      呼叫
                    </span>
                  ) : (
                    <span className={styles.contactRel}>{c.relation}</span>
                  )}
                </button>
              ))}
            </div>
          )}

          {phoneTab === 'keypad' && (
            <div className={styles.phoneKeypadPane}>
              <div className={styles.phoneKeypadDisplay}>{typed || '\u00a0'}</div>
              <div className={styles.phoneKeypadHint}>{keypadMatchLabel ?? '\u00a0'}</div>
              <div className={styles.phoneKeypadGrid} role="group" aria-label="拨号数字键盘">
                {KEYPAD.map(([k, sub]) => (
                  <button key={k} type="button" onClick={() => pressKey(k)}>
                    <strong>{k}</strong>
                    {sub && <small>{sub}</small>}
                  </button>
                ))}
              </div>
              <div className={styles.phoneKeypadActions}>
                <span className={styles.phoneKeypadGhost} />
                <button
                  type="button"
                  className={styles.phoneDialCircle}
                  onClick={handleKeypadDial}
                  aria-label="拨号"
                >
                  <Phone size={26} />
                </button>
                <button
                  type="button"
                  className={styles.phoneBackspace}
                  onClick={() => setTyped((s) => s.slice(0, -1))}
                  aria-label="删除"
                >
                  <Delete size={22} />
                </button>
              </div>
            </div>
          )}

          <nav className={styles.phoneTabBar} aria-label="电话导航">
            <button
              type="button"
              data-active={phoneTab === 'recents' ? 'true' : 'false'}
              onClick={() => {
                fx.tick();
                setPhoneTab('recents');
              }}
            >
              <Clock size={20} />
              <span>最近通话</span>
            </button>
            <button
              type="button"
              data-active={phoneTab === 'contacts' ? 'true' : 'false'}
              onClick={() => {
                fx.tick();
                setPhoneTab('contacts');
              }}
            >
              <Users size={20} />
              <span>通讯录</span>
            </button>
            <button
              type="button"
              data-active={phoneTab === 'keypad' ? 'true' : 'false'}
              onClick={() => {
                fx.tick();
                setPhoneTab('keypad');
              }}
            >
              <Grid3x3 size={20} />
              <span>拨号键盘</span>
            </button>
          </nav>
        </div>
      )}

      {/* ── iOS 电话通话中 ───────── */}
      {phase === 'dialer' && (
        <div className={styles.dialer}>
          <div className={styles.dialTop}>
            <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              {dialTarget.name}
            </motion.h2>
            <span>{dialStatusText}</span>
          </div>

          {dialPhase === 'connected' && !keypadOpen && (
            <motion.div
              className={styles.realDad}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <span className={styles.liveWave} aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
                <i />
              </span>
              <p>
                啊？我在家呢，你奶奶好好的刚吃完晚饭！刚才那个视频肯定不是我，你千万别转钱，我马上冻结微信账号！
              </p>
            </motion.div>
          )}

          {dialPhase === 'ended-by-remote' && !keypadOpen && (
            <motion.div
              className={styles.realDad}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p>通话已结束 · 爸爸正在联系客服冻结被盗微信</p>
            </motion.div>
          )}

          {dialPhase === 'busy-rejected' && !keypadOpen && (
            <motion.div
              className={styles.realDad}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p>对方正在通话中，已挂断</p>
            </motion.div>
          )}

          {dialPhase === 'other-feedback' && !keypadOpen && dialTarget.resultBody && (
            <motion.div
              className={styles.realDad}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p>{dialTarget.resultBody}</p>
            </motion.div>
          )}

          {keypadOpen ? (
            <div className={styles.keypad}>
              <div className={styles.keypadDisplay}>{typed || '\u00a0'}</div>
              <div className={styles.keypadGrid}>
                {KEYPAD.map(([k, sub]) => (
                  <button key={k} type="button" onClick={() => pressKey(k)}>
                    <strong>{k}</strong>
                    {sub && <small>{sub}</small>}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className={styles.hideKeypad}
                onClick={() => setKeypadOpen(false)}
              >
                隐藏
              </button>
            </div>
          ) : (
            <div className={styles.dialGrid}>
              {[
                [
                  'mute',
                  dialMuted ? <MicOff key="i" size={30} /> : <Mic key="i" size={30} />,
                  '静音',
                  dialMuted,
                ],
                ['pad', <Grid3x3 key="i" size={30} />, '拨号键盘', false],
                ['spk', <Volume2 key="i" size={30} />, '免提', dialSpeaker],
                ['add', <Plus key="i" size={30} />, '添加通话', false],
                ['ft', <Video key="i" size={30} />, 'FaceTime', false],
                ['book', <UserCircle key="i" size={30} />, '通讯录', false],
              ].map(([id, icon, label, on]) => (
                <button
                  key={id as string}
                  type="button"
                  className={styles.dialBtn}
                  data-on={on ? 'true' : 'false'}
                  data-clue={id === 'pad' ? '拨号键盘里藏着一个号码' : undefined}
                  onClick={() => {
                    fx.tick();
                    if (id === 'pad') setKeypadOpen(true);
                    if (id === 'mute') setDialMuted((v) => !v);
                    if (id === 'spk') setDialSpeaker((v) => !v);
                    if (id === 'book') fun.whisper(`通讯录：爸爸 ${DAD_PHONE}`);
                  }}
                >
                  <span>{icon}</span>
                  <small>{label as string}</small>
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            className={styles.endCall}
            onClick={hangupRealDadCall}
            aria-label="挂断"
          >
            <Phone size={32} className={styles.hangGlyph} />
          </button>
        </div>
      )}

      {/* 屏幕截图大图预览（无说教标注，让客厅背景自然说话） */}
      {shotOpen && (
        <div
          className={styles.shotBackdrop}
          role="dialog"
          aria-label="屏幕截图"
          onClick={() => setShotOpen(false)}
        >
          <div className={styles.shotMeta}>今天 22:42 · 屏幕截图</div>
          <img
            src={PORTRAIT_DAD}
            alt="通话截图"
            decoding="async"
            className={styles.shotBig}
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            className={styles.shotCloseBtn}
            onClick={() => setShotOpen(false)}
          >
            关闭
          </button>
        </div>
      )}

      {/* 复制卡号轻提示 */}
      <AnimatePresence>
        {copiedToast && (
          <motion.div
            className={styles.copyToast}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            已复制卡号
          </motion.div>
        )}
      </AnimatePresence>

      {/* 真爸爸重拨占线后的短信通知横幅 */}
      <AnimatePresence>
        {smsBanner && (
          <motion.button
            type="button"
            className={styles.smsBanner}
            initial={{ opacity: 0, y: -32 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            onClick={() => {
              cancel('dad-sms-hide');
              setSmsBanner(null);
              if (phase === 'phoneApp') {
                setActiveWxThread('dad');
                setPhase('chat');
              }
            }}
          >
            <span className={styles.smsIcon} aria-hidden="true">
              <MessageSquare size={16} />
            </span>
            <div className={styles.smsBody}>
              <div className={styles.smsTop}>
                <strong>爸爸</strong>
                <span>信息 · 刚刚</span>
              </div>
              <p>{smsBanner}</p>
            </div>
          </motion.button>
        )}
      </AnimatePresence>
    </PhoneFrame>
  );
}
