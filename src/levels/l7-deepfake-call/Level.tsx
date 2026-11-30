import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CreditCard,
  Grid3x3,
  MicOff,
  Phone,
  PhoneCall,
  PhoneOff,
  Plus,
  UserCircle,
  Video,
  VideoOff,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import type { LevelProps } from '../../core/levels/types';
import { PhoneFrame } from '../../shells/phone/PhoneFrame';
import {
  ChatBubbleList,
  useScriptedConversation,
  type ChatMessage,
  type ScriptStep,
} from '../../shells/chat';
import styles from './Level.module.css';

const M = './media/l7-deepfake-call';
const AVATAR = `${M}/avatar-dad.webp`;
const PORTRAIT = `${M}/dad-portrait.webp`;

type Phase = 'incoming' | 'active' | 'chat' | 'dialer';

const CHAT_INIT: ChatMessage[] = [
  { id: 'c0', senderId: 'sys', kind: 'system', text: '22:42' },
  {
    id: 'c-drop',
    senderId: 'dad',
    senderName: '爸爸',
    senderAvatar: AVATAR,
    kind: 'custom',
  },
];

const CHAT_STEPS: ScriptStep[] = [
  {
    id: 's1',
    delayMs: 700,
    waitForSignal: 'chatActive',
    typingLabel: '爸爸正在输入…',
    typingMs: 650,
    message: {
      id: 'm-1',
      senderId: 'dad',
      senderName: '爸爸',
      senderAvatar: AVATAR,
      kind: 'text',
      text: '医院走廊信号太差断了。你奶奶刚才突然血压飙高送急诊了，住院部催着先交 5,000 块押金，我手机限额转不了。',
    },
  },
  {
    id: 's2',
    delayMs: 1100,
    waitForSignal: 'chatActive',
    message: {
      id: 'm-2',
      senderId: 'dad',
      senderName: '爸爸',
      senderAvatar: AVATAR,
      kind: 'text',
      text: '千万先别告诉你妈，免得她吓坏了！你直接转给主治医生助理的卡，我一会儿凑够就还你。',
    },
  },
  {
    id: 's3',
    delayMs: 800,
    waitForSignal: 'chatActive',
    message: {
      id: 'm-bank',
      senderId: 'dad',
      senderName: '爸爸',
      senderAvatar: AVATAR,
      kind: 'custom',
    },
  },
];

export default function Level7DeepfakeCall({ api }: LevelProps) {
  const [phase, setPhase] = useState<Phase>('incoming');
  const [hasVideo, setHasVideo] = useState(true);
  const [glitching, setGlitching] = useState(false);
  const [dropping, setDropping] = useState(false);
  const [subtitle, setSubtitle] = useState('“孩子，能听到吗？爸这边信号不太好，画面有点卡……”');
  const [wechatVoiceTried, setWechatVoiceTried] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);

  // Native dialer state
  const [dialConnected, setDialConnected] = useState(false);

  const timersRef = useRef<number[]>([]);
  const droppedRef = useRef(false);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      api.sfx.ringtoneStop();
      api.audio.stopVoice();
    };
  }, [api, clearTimers]);

  // Ringtone on incoming call
  useEffect(() => {
    if (phase !== 'incoming') return;
    api.sfx.ringtoneStart();
    return () => api.sfx.ringtoneStop();
  }, [phase, api]);

  const dropToChat = useCallback(() => {
    if (droppedRef.current) return;
    droppedRef.current = true;
    api.audio.stopVoice();
    api.sfx.glitch();
    api.noteSignal('short-drop');
    setGlitching(false);
    setDropping(true);
    schedule(() => {
      setDropping(false);
      setPhase('chat');
    }, 1150);
  }, [api, schedule]);

  const acceptCall = () => {
    api.sfx.ringtoneStop();
    droppedRef.current = false;
    setPhase('active');
    api.audio.playVoice(`${M}/fake-dad-hello.mp3`);
    api.setWhisper('仔细看屏幕里的画面——也可以顺口让他挥挥手或转个头。');
    schedule(() => {
      dropToChat();
    }, 10500);
  };

  const triggerTest = (kind: 'wave' | 'turn') => {
    if (dropping || droppedRef.current) return;
    api.noteSignal('face-glitch');
    setGlitching(true);
    api.sfx.glitch();
    setSubtitle('“啊？挥什么手呀……这边信号实在太差了，先挂了发微信说！”');
    api.audio.playVoice(`${M}/fake-dad-flustered.mp3`);
    api.setWhisper(
      kind === 'wave'
        ? '注意看他挥手瞬间，脸部边缘明显出现撕裂与错位！'
        : '转头瞬间五官贴图发生漂移，对方立刻慌着挂断了。'
    );
    schedule(() => setGlitching(false), 2200);
    schedule(() => dropToChat(), 3600);
  };

  const { messages, typingLabel, appendMessage, isComplete } = useScriptedConversation({
    initialMessages: CHAT_INIT,
    steps: CHAT_STEPS,
    signals: { chatActive: phase === 'chat' },
    onMessage: () => api.sfx.notify(),
  });

  const tryWechatVoice = () => {
    if (wechatVoiceTried) return;
    setWechatVoiceTried(true);
    api.sfx.pop();
    appendMessage({
      id: 'u-wx-voice',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '爸，这么急我给你打个微信语音说清楚',
    });
    schedule(() => {
      appendMessage({
        id: 'sys-rej',
        senderId: 'sys',
        kind: 'system',
        text: '对方已拒绝语音通话',
      });
      api.sfx.notify();
      appendMessage({
        id: 'dad-rej',
        senderId: 'dad',
        senderName: '爸爸',
        senderAvatar: AVATAR,
        kind: 'text',
        text: '急诊室不让接语音，你快把钱转到李强那张卡，别磨蹭了！',
      });
    }, 650);
  };

  const startSystemDial = () => {
    clearTimers();
    api.audio.stopVoice();
    setTransferOpen(false);
    setDialConnected(false);
    setPhase('dialer');
    api.sfx.ringtoneStart();
    schedule(() => {
      api.sfx.ringtoneStop();
      setDialConnected(true);
      api.noteSignal('real-phone');
      api.audio.playVoice(`${M}/real-dad-call.mp3`);
    }, 1050);
  };

  return (
    <PhoneFrame
      time="22:42"
      statusBarTheme={phase === 'chat' ? 'light' : 'dark'}
    >
      {phase === 'incoming' && (
        <div className={styles.callScreen}>
          <img src={PORTRAIT} alt="" className={styles.callBgBlur} />
          <div className={styles.callDarkMask} />
          <div className={styles.incomingTop}>
            <img src={AVATAR} alt="" className={styles.incomingAvatar} />
            <h2>爸爸</h2>
            <p>邀请你视频通话…</p>
          </div>
          <div className={styles.incomingBtns}>
            <button
              type="button"
              className={styles.declineBtn}
              onClick={() => {
                api.sfx.ringtoneStop();
                setPhase('chat');
              }}
            >
              <PhoneOff size={24} />
              <span>挂断</span>
            </button>
            <button type="button" className={styles.acceptBtn} onClick={acceptCall}>
              <Video size={24} />
              <span>接听</span>
            </button>
          </div>
        </div>
      )}

      {phase === 'active' && (
        <div className={styles.callScreen}>
          <div className={styles.videoBox} data-glitch={glitching ? 'true' : undefined}>
            {hasVideo ? (
              <video
                src={`${M}/dad-call.mp4`}
                poster={PORTRAIT}
                autoPlay
                loop
                muted
                playsInline
                className={styles.videoFeed}
                onError={() => setHasVideo(false)}
              />
            ) : (
              <img src={PORTRAIT} alt="爸爸视频画面" className={`${styles.videoFeed} ${styles.sway}`} />
            )}

            {glitching && (
              <div className={styles.glitchFx} aria-hidden="true">
                <div className={styles.tearA} />
                <div className={styles.tearB} />
                <div className={styles.glitchTag}>面部轮廓撕裂 · RGB 色差异常</div>
              </div>
            )}
          </div>

          <div className={styles.activeTop}>
            <span className={styles.netPill}>
              {glitching ? '画面帧率骤降 · 边缘错位' : '爸爸 · 信号较弱 420ms'}
            </span>
          </div>

          <div className={styles.activeBottom}>
            <div className={styles.callSub}>{subtitle}</div>
            {!dropping && (
              <div className={styles.testChips}>
                <button type="button" className={styles.testChip} onClick={() => triggerTest('wave')}>
                  “爸你挥下手，画面好像卡了”
                </button>
                <button type="button" className={styles.testChip} onClick={() => triggerTest('turn')}>
                  “爸往旁边转下头，背光看不清”
                </button>
              </div>
            )}
            <button type="button" className={styles.hangupSmall} onClick={dropToChat}>
              <PhoneOff size={20} />
            </button>
          </div>

          {dropping && (
            <div className={styles.dropCurtain}>
              <WifiOff size={28} />
              <strong>对方网络异常，通话已中断</strong>
              <span>正在切回微信聊天…</span>
            </div>
          )}
        </div>
      )}

      {phase === 'chat' && (
        <div className={styles.chatPage}>
          <header className={styles.chatBar}>
            <span className={styles.chatTitle}>爸爸</span>
            <button
              type="button"
              className={styles.dialTopBtn}
              onClick={startSystemDial}
            >
              <Phone size={13} />
              <span>拨打原手机号</span>
            </button>
          </header>

          <ChatBubbleList
            messages={messages}
            typingLabel={typingLabel}
            renderCustom={(msg) => {
              if (msg.id === 'c-drop') {
                return (
                  <div className={styles.dropBubble}>
                    <VideoOff size={15} />
                    <span>视频通话 00:12（已中断）</span>
                  </div>
                );
              }
              if (msg.id === 'm-bank') {
                return (
                  <button
                    type="button"
                    className={styles.bankCard}
                    onClick={() => {
                      api.noteSignal('stranger-card');
                      setTransferOpen(true);
                    }}
                  >
                    <div className={styles.bankHead}>
                      <CreditCard size={15} />
                      <span>住院押金收款卡</span>
                    </div>
                    <div className={styles.bankName}>户名：李强 · 个人储蓄卡</div>
                    <div className={styles.bankNo}>6228 **** **** 9104</div>
                    <div className={styles.bankFoot}>点击向对方转账 ¥5,000</div>
                  </button>
                );
              }
              return null;
            }}
          />

          <div className={styles.composer}>
            {isComplete && !wechatVoiceTried && (
              <button type="button" className={styles.chip} onClick={tryWechatVoice}>
                打个微信语音说清楚
              </button>
            )}
            {isComplete && (
              <>
                <button type="button" className={styles.chipPrimary} onClick={startSystemDial}>
                  <PhoneCall size={13} />
                  <span>直接拨打爸爸通讯录原手机号</span>
                </button>
                <button
                  type="button"
                  className={styles.chipMuted}
                  onClick={() => api.finish('ignored')}
                >
                  太可疑了，先不转
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {phase === 'dialer' && (
        <div className={styles.dialerScreen}>
          <div className={styles.dialTop}>
            <h2>爸爸</h2>
            <div className={styles.dialNum}>138 **** 6219 · 移动</div>
            <div className={styles.dialStatus}>
              {dialConnected ? '00:08' : '正在呼叫…'}
            </div>
          </div>

          {dialConnected ? (
            <div className={styles.realDadBox}>
              “啊？我在家呢，你奶奶好好的刚吃完晚饭！刚才那个视频肯定不是我，你千万别转钱，我马上冻结微信账号！”
            </div>
          ) : (
            <div className={styles.iosCallGrid} aria-hidden="true">
              <div><span><MicOff size={22} /></span><small>静音</small></div>
              <div><span><Grid3x3 size={22} /></span><small>拨号键盘</small></div>
              <div><span><Volume2 size={22} /></span><small>免提</small></div>
              <div><span><Plus size={22} /></span><small>添加通话</small></div>
              <div><span><Video size={22} /></span><small>视频通话</small></div>
              <div><span><UserCircle size={22} /></span><small>通讯录</small></div>
            </div>
          )}

          <div className={styles.dialBottom}>
            {dialConnected ? (
              <button
                type="button"
                className={styles.confirmSafeBtn}
                onClick={() => api.finish('verified')}
              >
                挂断电话
              </button>
            ) : (
              <button
                type="button"
                className={styles.hangupSmall}
                onClick={() => {
                  api.sfx.ringtoneStop();
                  setPhase('chat');
                }}
                aria-label="挂断"
              >
                <PhoneOff size={22} />
              </button>
            )}
          </div>
        </div>
      )}

      {transferOpen && (
        <div className={styles.modalBg} onClick={() => setTransferOpen(false)}>
          <div className={styles.payBox} onClick={(e) => e.stopPropagation()}>
            <div className={styles.payHead}>
              <strong>转账到银行卡</strong>
              <button type="button" onClick={() => setTransferOpen(false)}>
                <X size={15} />
              </button>
            </div>
            <div className={styles.payAmount}>¥ 5,000.00</div>
            <div className={styles.payInfoRows}>
              <div>
                <span>收款人</span>
                <strong>李强</strong>
              </div>
              <div>
                <span>收款银行</span>
                <strong>中国农业银行 (9104)</strong>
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
                onClick={() => api.finish('transferred')}
              >
                确认转账
              </button>
            </div>
          </div>
        </div>
      )}
    </PhoneFrame>
  );
}
