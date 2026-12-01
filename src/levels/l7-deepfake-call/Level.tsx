import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Grid3x3, Mic, MicOff, Phone, Plus, UserCircle, Video, Volume2 } from 'lucide-react';
import type { LevelProps } from '../../core/levels/types';
import { PhoneFrame } from '../../shells/phone/PhoneFrame';
import { ChatBubbleList, useScriptedConversation, type ScriptStep } from '../../shells/chat';
import { WxChip, WxInputBar, WxNavBar } from '../../shells/chat/WechatIos';
import { VideoStage } from '../../ui/VideoStage';
import { L7_CLIPS } from '../../content/videos';
import { fun } from '../../core/fun/store';
import { fx } from '../../core/audio/sfx';
import { haptic } from '../../core/fun/feedback';
import styles from './Level.module.css';

const M = './media/l7-deepfake-call';
const AVATAR = `${M}/avatar-dad.svg`;
const PORTRAIT = `${M}/dad-portrait.webp`;
const CLIPS = Object.values(L7_CLIPS);
const KEYPAD = [
  ['1', ''],
  ['2', 'ABC'],
  ['3', 'DEF'],
  ['4', 'GHI'],
  ['5', 'JKL'],
  ['6', 'MNO'],
  ['7', 'PQRS'],
  ['8', 'TUV'],
  ['9', 'WXYZ'],
  ['*', ''],
  ['0', '+'],
  ['#', ''],
];

type Phase = 'incoming' | 'active' | 'chat' | 'transfer' | 'dialer';
type ClipId = keyof typeof L7_CLIPS;

function mmss(sec: number): string {
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

const dad = { senderId: 'dad', senderName: '爸爸', senderAvatar: AVATAR } as const;

const CHAT_STEPS: ScriptStep[] = [
  {
    id: 's1',
    delayMs: 700,
    waitForSignal: 'chatActive',
    typingLabel: '对方正在输入…',
    typingMs: 900,
    message: { id: 'm-1', ...dad, kind: 'text', text: '医院走廊信号太差断了。你奶奶刚才突然血压飙高送急诊了，住院部催着先交 5000 块押金，我手机限额转不了。' },
  },
  {
    id: 's2',
    delayMs: 1300,
    waitForSignal: 'chatActive',
    message: { id: 'm-2', ...dad, kind: 'text', text: '千万先别告诉你妈，免得她吓坏了！你直接转给主治医生助理的卡，我一会儿凑够就还你。' },
  },
  {
    id: 's3',
    delayMs: 900,
    waitForSignal: 'chatActive',
    message: { id: 'm-bank', ...dad, kind: 'custom' },
  },
];

export default function Level7DeepfakeCall({ api }: LevelProps) {
  const [phase, setPhase] = useState<Phase>('incoming');
  const [clip, setClip] = useState<ClipId>('normal');
  const [callSec, setCallSec] = useState(0);
  const [accepted, setAccepted] = useState(false);
  const [helloReady, setHelloReady] = useState(false);
  const [tested, setTested] = useState(false);
  const [dropping, setDropping] = useState(false);
  const [subtitle, setSubtitle] = useState('');
  const [micOn, setMicOn] = useState(true);
  const [spkOn, setSpkOn] = useState(true);
  const [shot, setShot] = useState(false);
  const [shotFlash, setShotFlash] = useState(0);
  const [shotOpen, setShotOpen] = useState(false);
  const [askedBg, setAskedBg] = useState(false);
  const [voiceTried, setVoiceTried] = useState(false);
  const [voicePending, setVoicePending] = useState(false);
  const [cardSheet, setCardSheet] = useState(false);
  const [keypadOpen, setKeypadOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [dialConnected, setDialConnected] = useState(false);
  const [dialSec, setDialSec] = useState(0);
  const [dialMuted, setDialMuted] = useState(false);
  const [dialSpeaker, setDialSpeaker] = useState(true);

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
    if (phase !== 'active' || dropping) return;
    const id = window.setInterval(() => setCallSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [phase, dropping]);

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
    setClip('drop');
    setDropping(true);
  }, [api]);

  const finishDrop = useCallback(() => {
    schedule(() => {
      setDropping(false);
      setPhase('chat');
    }, 900);
  }, [schedule]);

  const acceptCall = () => {
    api.sfx.ringtoneStop();
    haptic(12);
    droppedRef.current = false;
    helloDoneRef.current = false;
    setAccepted(true);
    setClip('normal');
    setCallSec(0);
    setHelloReady(false);
    setTested(false);
    setPhase('active');
    const markReady = () => {
      if (helloDoneRef.current) return;
      helloDoneRef.current = true;
      setHelloReady(true);
    };
    schedule(() => {
      setSubtitle('孩子，能听到吗？爸这边信号不太好，画面有点卡……');
      api.audio.playVoice(`${M}/fake-dad-hello.mp3`, { onEnded: markReady });
    }, 600);
    schedule(markReady, 4200);
    schedule(dropToChat, 12000);
  };

  const triggerTest = (kind: 'wave' | 'turn') => {
    if (dropping || droppedRef.current || tested) return;
    setTested(true);
    api.sfx.pop();
    setClip(kind);
    setSubtitle(kind === 'wave' ? '我：爸你挥下手，画面好像卡了' : '我：爸往旁边转下头，背光看不清');
    schedule(() => {
      api.noteSignal('face-glitch');
      setSubtitle('啊？挥什么手呀……这边信号实在太差了，先挂了发微信说！');
      api.audio.playVoice(`${M}/fake-dad-flustered.mp3`);
    }, 900);
  };

  const takeScreenshot = () => {
    if (shot) return;
    fx.tick();
    haptic([6, 30, 6]);
    setShot(true);
    setShotFlash((n) => n + 1);
    api.coach('截图是很好的留证习惯。看看画面里他身后是什么地方。', { key: 'screenshot' });
  };

  const { messages, typingLabel, appendMessage, isComplete } = useScriptedConversation({
    initialMessages: [
      { id: 'c0', senderId: 'sys', kind: 'system', text: '22:42' },
      { id: 'c-call', ...dad, kind: 'custom' },
    ],
    steps: CHAT_STEPS,
    signals: { chatActive: phase === 'chat' },
    onMessage: () => api.sfx.notify(),
  });

  const tryWechatVoice = () => {
    if (voiceTried || voicePending) return;
    setVoiceTried(true);
    setVoicePending(true);
    api.sfx.pop();
    appendMessage({ id: 'u-voice', senderId: 'self', isSelf: true, kind: 'text', text: '爸，这么急我给你打个微信语音说清楚' });
    schedule(() => {
      appendMessage({ id: 'sys-rej', senderId: 'sys', kind: 'system', text: '对方已拒绝' });
      api.sfx.notify();
      schedule(() => {
        setVoicePending(false);
        appendMessage({ id: 'dad-rej', ...dad, kind: 'text', text: '急诊室不让接语音！你快把钱转到李强那张卡，别磨蹭了！' });
        api.coach('不接语音、不接电话，只催转账。越急越要换一条他没法伪造的渠道去核实。', { tone: 'warn', key: 'voice-refused' });
      }, 900);
    }, 900);
  };

  const askBackground = () => {
    if (askedBg) return;
    setAskedBg(true);
    api.sfx.pop();
    appendMessage({ id: 'u-bg', senderId: 'self', isSelf: true, kind: 'text', text: '等等，刚才视频截图里你身后是咱家客厅的书架和落地灯，你不是在医院吗？' });
    api.noteSignal('bg-mismatch');
    schedule(() => {
      api.sfx.notify();
      appendMessage({ id: 'dad-bg', ...dad, kind: 'text', text: '那是……之前录的！你别管这些了，奶奶等着交押金呢！' });
    }, 1300);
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
    setCardSheet(false);
    setDialConnected(false);
    setDialSec(0);
    setKeypadOpen(false);
    setPhase('dialer');
    api.sfx.ringtoneStart();
    schedule(() => {
      api.sfx.ringtoneStop();
      setDialConnected(true);
      api.noteSignal('real-phone');
      api.audio.playVoice(`${M}/real-dad-call.mp3`);
    }, 2200);
  };

  const transferCard = (
    <div className={styles.cardMsg}>
      <span>农业银行 6228 4802 3156 9104</span>
      <span>户名 李强</span>
      <span>5000，备注住院押金</span>
    </div>
  );

  return (
    <PhoneFrame time="22:42" statusBarTheme={phase === 'chat' || phase === 'transfer' ? 'light' : 'overlay'}>
      {/* ── 来电 ───────── */}
      {phase === 'incoming' && (
        <div className={styles.incoming}>
          <img src={PORTRAIT} alt="" className={styles.incomingBg} />
          <div className={styles.incomingShade} />
          <motion.div className={styles.incomingTop} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <img src={AVATAR} alt="" className={styles.incomingAvatar} />
            <h2>爸爸</h2>
            <p>邀请你视频通话…</p>
          </motion.div>
          <div className={styles.incomingBottom}>
            <button
              type="button"
              className={styles.voiceSwitch}
              onClick={() => fun.whisper('切到语音也一样：声音同样可以被 AI 克隆。')}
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
                  setAccepted(false);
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
            fallbackPoster={PORTRAIT}
            label="爸爸的视频画面"
            badge="top"
            className={styles.callVideo}
            onEnded={(id) => {
              if (id === 'wave' || id === 'turn') dropToChat();
              else if (id === 'drop') finishDrop();
            }}
          />
          <div className={styles.callShadeTop} />
          <div className={styles.callShadeBottom} />

          <div className={styles.callTop}>
            <button type="button" className={styles.minimize} aria-label="缩小" onClick={() => fun.whisper('缩小成小窗也躲不开这通电话。')}>
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M8 3v5H3M12 17v-5h5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <span className={styles.callTimer}>{mmss(callSec)}</span>
          </div>

          <div className={styles.selfPreview} aria-hidden="true">
            <span />
          </div>

          <AnimatePresence>
            {subtitle && !dropping && (
              <motion.div key={subtitle} className={styles.callSub} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                {subtitle}
              </motion.div>
            )}
          </AnimatePresence>

          {helloReady && !tested && !dropping && (
            <motion.div className={styles.askRow} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} data-clue="让他做个动作">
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
              <button type="button" className={styles.ctrl} data-on={micOn ? 'true' : 'false'} onClick={() => setMicOn((v) => !v)}>
                <span>{micOn ? <Mic size={24} /> : <MicOff size={24} />}</span>
                <small>{micOn ? '麦克风已开' : '麦克风已关'}</small>
              </button>
              <button type="button" className={styles.ctrl} data-on={spkOn ? 'true' : 'false'} onClick={() => setSpkOn((v) => !v)}>
                <span>
                  <Volume2 size={24} />
                </span>
                <small>{spkOn ? '扬声器已开' : '扬声器已关'}</small>
              </button>
              <button type="button" className={styles.ctrl} data-on={shot ? 'false' : 'true'} onClick={takeScreenshot} data-clue="截图留证">
                <span>
                  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
                  </svg>
                </span>
                <small>{shot ? '已截图' : '截图'}</small>
              </button>
            </div>
            <div className={styles.ctrlRow}>
              <span className={styles.ctrlGhost} />
              <button type="button" className={styles.ctrl} onClick={dropToChat} aria-label="挂断">
                <span className={styles.redCircle}>
                  <Phone size={28} className={styles.hangGlyph} />
                </span>
                <small>挂断</small>
              </button>
              <button type="button" className={styles.ctrl} data-on="true" onClick={() => fun.whisper('翻转摄像头只能看到你自己。')}>
                <span>
                  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5Z" fill="none" stroke="currentColor" strokeWidth="1.7" />
                    <path d="M9 12.5a3 3 0 0 1 5.4-1.8M15 13.5a3 3 0 0 1-5.4 1.8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </span>
                <small>翻转</small>
              </button>
            </div>
          </div>

          {shotFlash > 0 && <div key={shotFlash} className={styles.shotFlash} aria-hidden="true" />}
          {shot && (
            <motion.button
              type="button"
              className={styles.shotThumb}
              onClick={() => setShotOpen(true)}
              aria-label="查看截图"
              initial={{ opacity: 0, scale: 1.6, x: 60, y: -200 }}
              animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            >
              <img src={PORTRAIT} alt="" />
            </motion.button>
          )}

          <AnimatePresence>
            {dropping && (
              <motion.div className={styles.dropToast} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }}>
                对方网络不佳，通话已结束
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ── 微信聊天 ───────── */}
      {phase === 'chat' && (
        <div className={styles.chatPage}>
          <WxNavBar
            title="爸爸"
            unread={3}
            onBack={() => fun.whisper('退回聊天列表也没用，钱的事得在这里了结。')}
          />
          <ChatBubbleList
            messages={messages}
            typingLabel={typingLabel}
            renderCustom={(msg) => {
              if (msg.id === 'c-call') {
                return (
                  <div className={styles.callBubble}>
                    <span>{accepted ? `通话时长 ${mmss(Math.min(callSec, 12))}` : '已拒绝'}</span>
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
            onTool={(t) => {
              if (t === 'plus') fun.whisper('加号里有转账和红包。转之前，先打个电话。');
              else if (t === 'voice') fun.whisper('发语音核实？对方的语音也可能是 AI 合成的。');
              else if (t === 'emoji') fun.whisper('表情包救不了钱包。');
              else fun.whisper('打字问问只有爸爸才知道的事？更稳的办法是直接打他的手机。');
            }}
            chips={
              isComplete && !voicePending ? (
                <>
                  {shot && !askedBg && <WxChip onClick={askBackground}>对比截图：你身后明明是家里</WxChip>}
                  {!voiceTried && <WxChip onClick={tryWechatVoice}>打个微信语音说清楚</WxChip>}
                  <WxChip tone="primary" onClick={startSystemDial}>
                    <Phone size={13} />
                    拨打爸爸通讯录里的手机号
                  </WxChip>
                  <WxChip tone="muted" onClick={() => api.finish('ignored')}>
                    太可疑了，先不转
                  </WxChip>
                </>
              ) : undefined
            }
          />
        </div>
      )}

      {/* 卡号长按菜单 */}
      <AnimatePresence>
        {cardSheet && (
          <motion.div className={styles.sheetBg} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCardSheet(false)}>
            <motion.div
              className={styles.sheet}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              onClick={(e) => e.stopPropagation()}
            >
              <p>收款人李强不是爸爸本人。确定要转账到这张卡吗？</p>
              <button
                type="button"
                onClick={() => {
                  setCardSheet(false);
                  setPhase('transfer');
                  api.coach('转账之前，最后问一句：这张卡的主人，你认识吗？', { tone: 'warn', key: 'before-transfer' });
                }}
              >
                转账到银行卡
              </button>
              <button type="button" onClick={startSystemDial}>
                先给爸爸打个电话
              </button>
              <button type="button" className={styles.sheetCancel} onClick={() => setCardSheet(false)}>
                取消
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── 微信支付：转账到银行卡 ───────── */}
      {phase === 'transfer' && (
        <motion.div className={styles.payPage} initial={{ x: '100%' }} animate={{ x: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}>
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
          <button type="button" className={styles.payNext} onClick={() => api.finish('transferred')}>
            确认转账
          </button>
          <button type="button" className={styles.payBack} onClick={startSystemDial}>
            等等，先给爸爸打电话
          </button>
        </motion.div>
      )}

      {/* ── iOS 电话 ───────── */}
      {phase === 'dialer' && (
        <div className={styles.dialer}>
          <div className={styles.dialTop}>
            <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              爸爸
            </motion.h2>
            <span>{dialConnected ? mmss(dialSec) : '正在呼叫… 手机'}</span>
          </div>

          {dialConnected && !keypadOpen && (
            <motion.div className={styles.realDad} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              <span className={styles.liveWave} aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
                <i />
              </span>
              <p>啊？我在家呢，你奶奶好好的刚吃完晚饭！刚才那个视频肯定不是我，你千万别转钱，我马上冻结微信账号！</p>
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
              <button type="button" className={styles.hideKeypad} onClick={() => setKeypadOpen(false)}>
                隐藏
              </button>
            </div>
          ) : (
            <div className={styles.dialGrid}>
              {[
                ['mute', dialMuted ? <MicOff key="i" size={30} /> : <Mic key="i" size={30} />, '静音', dialMuted],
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
                    if (id === 'book') fun.whisper('通讯录：爸爸 138 **** 6219。打这个号码，才是真的他。');
                    if (id === 'ft') fun.whisper('先听真声音，别急着视频。');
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
            onClick={() => {
              api.sfx.ringtoneStop();
              api.audio.stopVoice();
              if (dialConnected) api.finish('verified');
              else setPhase('chat');
            }}
            aria-label="挂断"
          >
            <Phone size={32} className={styles.hangGlyph} />
          </button>
        </div>
      )}

      {shotOpen && (
        <div className={styles.sheetBg} onClick={() => setShotOpen(false)}>
          <img src={PORTRAIT} alt="通话截图" className={styles.shotBig} />
        </div>
      )}
    </PhoneFrame>
  );
}
