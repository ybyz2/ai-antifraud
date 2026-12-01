import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CreditCard,
  Grid3x3,
  Mic,
  MicOff,
  Phone,
  PhoneCall,
  PhoneOff,
  Plus,
  PlusCircle,
  Smile,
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
import { fun } from '../../core/fun/store';
import { fx } from '../../core/audio/sfx';
import { haptic } from '../../core/fun/feedback';
import styles from './Level.module.css';

const KEYPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

function Keypad({ typed, onKey }: { typed: string; onKey: (k: string) => void }) {
  return (
    <div className={styles.keypad}>
      <div className={styles.keypadDisplay}>{typed || '\u00a0'}</div>
      <div className={styles.keypadGrid}>
        {KEYPAD.map((k) => (
          <button key={k} type="button" onClick={() => onKey(k)}>
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}

const M = './media/l7-deepfake-call';
const AVATAR = `${M}/avatar-dad.svg`;
const PORTRAIT = `${M}/dad-portrait.webp`;

type Phase = 'incoming' | 'active' | 'chat' | 'dialer';
type VideoClip = 'normal' | 'wave' | 'turn';

function formatCallTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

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
  const [videoClip, setVideoClip] = useState<VideoClip>('normal');
  const [keypadOpen, setKeypadOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [dialMuted, setDialMuted] = useState(false);
  const [dialSpeaker, setDialSpeaker] = useState(true);
  const [helloReady, setHelloReady] = useState(false);
  const [tested, setTested] = useState(false);
  const [dropping, setDropping] = useState(false);
  const [subtitle, setSubtitle] = useState('“孩子，能听到吗？爸这边信号不太好，画面有点卡……”');
  const [wechatVoiceTried, setWechatVoiceTried] = useState(false);
  const [wechatVoicePending, setWechatVoicePending] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);

  const [dialConnected, setDialConnected] = useState(false);
  const [dialSec, setDialSec] = useState(0);

  const timersRef = useRef<number[]>([]);
  const droppedRef = useRef(false);
  const helloDoneRef = useRef(false);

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

  useEffect(() => {
    if (phase !== 'incoming') return;
    api.sfx.ringtoneStart();
    return () => api.sfx.ringtoneStop();
  }, [phase, api]);

  useEffect(() => {
    if (phase !== 'dialer' || !dialConnected) return;
    const id = window.setInterval(() => setDialSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [phase, dialConnected]);

  const dropToChat = useCallback(() => {
    if (droppedRef.current) return;
    droppedRef.current = true;
    api.audio.stopVoice();
    api.noteSignal('short-drop');
    setDropping(true);
    schedule(() => {
      setDropping(false);
      setPhase('chat');
    }, 1150);
  }, [api, schedule]);

  const acceptCall = () => {
    api.sfx.ringtoneStop();
    droppedRef.current = false;
    helloDoneRef.current = false;
    setVideoClip('normal');
    setHelloReady(false);
    setTested(false);
    setPhase('active');
    const markHelloReady = () => {
      if (helloDoneRef.current) return;
      helloDoneRef.current = true;
      setHelloReady(true);
    };
    api.audio.playVoice(`${M}/fake-dad-hello.mp3`, { onEnded: markHelloReady });
    schedule(markHelloReady, 3600);
    schedule(() => {
      dropToChat();
    }, 12000);
  };

  const triggerTest = (kind: 'wave' | 'turn') => {
    if (dropping || droppedRef.current || tested) return;
    setTested(true);
    api.sfx.pop();
    api.noteSignal('face-glitch');
    setVideoClip(kind);
    setSubtitle('“啊？挥什么手呀……这边信号实在太差了，先挂了发微信说！”');
    api.audio.playVoice(`${M}/fake-dad-flustered.mp3`, {
      onEnded: () => schedule(() => dropToChat(), 500),
    });
    schedule(() => dropToChat(), 4200);
  };

  const { messages, typingLabel, appendMessage, isComplete } = useScriptedConversation({
    initialMessages: CHAT_INIT,
    steps: CHAT_STEPS,
    signals: { chatActive: phase === 'chat' },
    onMessage: () => api.sfx.notify(),
  });

  const tryWechatVoice = () => {
    if (wechatVoiceTried || wechatVoicePending) return;
    setWechatVoiceTried(true);
    setWechatVoicePending(true);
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
      setWechatVoicePending(false);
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

  const pressKey = (k: string) => {
    fx.dtmf(k);
    haptic(5);
    setTyped((prev) => {
      const next = (prev + k).slice(-14);
      if (next.endsWith('96110')) {
        fun.seal('seal-l7');
        fun.unlock('hotline');
      }
      return next;
    });
  };

  const startSystemDial = () => {
    clearTimers();
    api.audio.stopVoice();
    setTransferOpen(false);
    setDialConnected(false);
    setDialSec(0);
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
          <div className={styles.videoBox} data-clip={videoClip}>
            <img src={PORTRAIT} alt="爸爸视频画面" className={`${styles.videoFeed} ${styles.feedMain}`} />
            <img src={PORTRAIT} alt="" aria-hidden="true" className={`${styles.videoFeed} ${styles.ghostR}`} />
            <img src={PORTRAIT} alt="" aria-hidden="true" className={`${styles.videoFeed} ${styles.ghostC}`} />
            <span className={styles.tearBand} aria-hidden="true" />
            <span className={styles.faceEdge} aria-hidden="true" />
            {videoClip !== 'normal' && <span className={styles.tearLabel}>面部边缘撕裂</span>}
          </div>

          <div className={styles.activeTop}>
            <span className={styles.netPill}>
              {tested ? '当前网络状况不佳' : '当前对方网络信号较弱'}
            </span>
          </div>

          <div className={styles.activeBottom}>
            <div className={styles.callSub}>{subtitle}</div>
            {helloReady && !tested && !dropping && (
              <div className={styles.testChips} data-clue="让他做个动作">
                <button type="button" className={styles.testChip} onClick={() => triggerTest('wave')}>
                  “爸你挥下手，画面好像卡了”
                </button>
                <button type="button" className={styles.testChip} onClick={() => triggerTest('turn')}>
                  “爸往旁边转下头，背光看不清”
                </button>
              </div>
            )}
            <button
              type="button"
              className={styles.hangupSmall}
              onClick={dropToChat}
              aria-label="挂断"
            >
              <PhoneOff size={20} />
            </button>
          </div>

          {dropping && (
            <div className={styles.dropCurtain}>
              <WifiOff size={28} />
              <strong>对方网络异常，通话已中断</strong>
              <span>正在返回聊天…</span>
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
              data-clue="打原来的手机号"
              onClick={startSystemDial}
            >
              <Phone size={13} />
              <span>拨打手机</span>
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
                    data-clue="陌生人的卡"
                    onClick={() => {
                      api.noteSignal('stranger-card');
                      setTransferOpen(true);
                    }}
                  >
                    <div className={styles.bankHead}>
                      <CreditCard size={15} />
                      <span>银行卡收款信息</span>
                    </div>
                    <div className={styles.bankName}>户名：李强（中国农业银行）</div>
                    <div className={styles.bankNo}>6228 **** **** 9104</div>
                    <div className={styles.bankFoot}>点击去转账</div>
                  </button>
                );
              }
              return null;
            }}
          />

          <div className={styles.composerWrap}>
            {isComplete && !wechatVoicePending && (
              <div className={styles.composerChips}>
                {!wechatVoiceTried && (
                  <button type="button" className={styles.chip} onClick={tryWechatVoice}>
                    打个微信语音说清楚
                  </button>
                )}
                <button type="button" className={styles.chipPrimary} onClick={startSystemDial}>
                  <PhoneCall size={13} />
                  <span>直接拨打爸爸通讯录手机号</span>
                </button>
                <button
                  type="button"
                  className={styles.chipMuted}
                  onClick={() => api.finish('ignored')}
                >
                  太可疑了，先不转
                </button>
              </div>
            )}
            <div className={styles.wxInputBar}>
              {[
                ['mic', <Mic key="i" size={19} />, '想发语音？对方的语音也可能是 AI 合成的。'],
                ['box', '发消息…', '打字问问只有爸爸才知道的事？更好的办法是直接打他的手机。'],
                ['smile', <Smile key="i" size={19} />, '表情包救不了钱包。'],
                ['plus', <PlusCircle key="i" size={19} />, '转账在这里。但转账之前，先打个电话。'],
              ].map(([id, content, note]) => (
                <button
                  key={id as string}
                  type="button"
                  className={id === 'box' ? styles.wxInputBox : styles.wxInputIcon}
                  onClick={() => {
                    fx.tick();
                    fun.whisper(note as string);
                  }}
                >
                  {content}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {phase === 'dialer' && (
        <div className={styles.dialerScreen}>
          <div className={styles.dialTop}>
            <h2>爸爸</h2>
            <div className={styles.dialNum}>138 **** 6219 中国移动</div>
            <div className={styles.dialStatus}>
              {dialConnected ? formatCallTime(dialSec) : '正在呼叫…'}
            </div>
          </div>

          {dialConnected ? (
            <div className={styles.dialConnectedWrap}>
              <div className={styles.realDadBox}>
                <div className={styles.liveVoiceTag} aria-hidden="true">
                  <span className={styles.liveWave}>
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                  <span>免提通话中</span>
                </div>
                <p>
                  “啊？我在家呢，你奶奶好好的刚吃完晚饭！刚才那个视频肯定不是我，你千万别转钱，我马上冻结微信账号！”
                </p>
              </div>

              {keypadOpen && <Keypad typed={typed} onKey={pressKey} />}
              <div className={styles.iosCompactRow}>
                <button
                  type="button"
                  className={dialMuted ? styles.iosActiveBtn : undefined}
                  onClick={() => {
                    fx.tick();
                    setDialMuted((v) => !v);
                  }}
                >
                  <span>
                    <MicOff size={20} />
                  </span>
                  <small>静音</small>
                </button>
                <button
                  type="button"
                  className={keypadOpen ? styles.iosActiveBtn : undefined}
                  data-clue="拨号键盘里藏着一个号码"
                  onClick={() => {
                    fx.tick();
                    setKeypadOpen((v) => !v);
                  }}
                >
                  <span>
                    <Grid3x3 size={20} />
                  </span>
                  <small>拨号键盘</small>
                </button>
                <button
                  type="button"
                  className={dialSpeaker ? styles.iosActiveBtn : undefined}
                  onClick={() => {
                    fx.tick();
                    setDialSpeaker((v) => !v);
                  }}
                >
                  <span>
                    <Volume2 size={20} />
                  </span>
                  <small>免提</small>
                </button>
              </div>
            </div>
          ) : (
            <div className={styles.iosCallGrid}>
              {[
                ['mute', <MicOff key="i" size={22} />, '静音'],
                ['pad', <Grid3x3 key="i" size={22} />, '拨号键盘'],
                ['spk', <Volume2 key="i" size={22} />, '免提'],
                ['add', <Plus key="i" size={22} />, '添加通话'],
                ['vid', <Video key="i" size={22} />, '视频通话'],
                ['book', <UserCircle key="i" size={22} />, '通讯录'],
              ].map(([id, icon, label]) => (
                <button
                  key={id as string}
                  type="button"
                  onClick={() => {
                    fx.tick();
                    if (id === 'pad') setKeypadOpen((v) => !v);
                    if (id === 'book') fun.whisper('通讯录：爸爸 138 **** 6219。打这个号码，才是真的他。');
                    if (id === 'vid') fun.whisper('别急着视频，先等电话接通听听真声音。');
                  }}
                >
                  <span>{icon}</span>
                  <small>{label as string}</small>
                </button>
              ))}
            </div>
          )}

          <div className={styles.dialBottom}>
            <button
              type="button"
              className={styles.hangupDialBtn}
              onClick={() => {
                api.sfx.ringtoneStop();
                api.audio.stopVoice();
                if (dialConnected) {
                  api.finish('verified');
                } else {
                  setPhase('chat');
                }
              }}
              aria-label="挂断"
            >
              <span className={styles.hangupCircle}>
                <PhoneOff size={24} />
              </span>
              <span>挂断</span>
            </button>
          </div>
        </div>
      )}

      {transferOpen && (
        <div className={styles.modalBg} onClick={() => setTransferOpen(false)}>
          <div className={styles.payBox} onClick={(e) => e.stopPropagation()}>
            <div className={styles.payHead}>
              <strong>转账到银行卡</strong>
              <button type="button" onClick={() => setTransferOpen(false)} aria-label="关闭">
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
