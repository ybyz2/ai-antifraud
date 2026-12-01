import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  Compass,
  CreditCard,
  FileText,
  MessageCircle,
  Mic,
  Phone,
  PlusCircle,
  Search,
  Smile,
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
  type ScriptStep,
} from '../../shells/chat';
import styles from './Level.module.css';

const M = './media/l6-voice-clone';
const AVATAR = `${M}/avatar-chenyu.webp`;
const DORM_AVATAR = `${M}/avatar-dorm.webp`;

type Screen = 'list' | 'fake' | 'real' | 'dorm';

const AMBIENT_SESSIONS = [
  {
    id: 'amb-class',
    name: '计科2401班级群',
    time: '21:05',
    preview: '班长周明：明天上午实验课改在 405 机房',
    kind: 'group' as const,
  },
  {
    id: 'amb-file',
    name: '文件传输助手',
    time: '19:32',
    preview: '[文件] 计网实验三拓扑图.pkt',
    kind: 'file' as const,
  },
  {
    id: 'amb-mom',
    name: '妈妈',
    time: '昨天',
    preview: '降温了记得添件外套，别熬太晚',
    kind: 'family' as const,
  },
  {
    id: 'amb-card',
    name: '校园卡服务号',
    time: '昨天',
    preview: '消费提醒：二食堂二楼 14.50 元',
    kind: 'service' as const,
  },
];

function WxInputBar() {
  return (
    <div className={styles.wxInputBar} aria-hidden="true">
      <span className={styles.wxInputIcon}>
        <Mic size={19} />
      </span>
      <span className={styles.wxInputBox}>发消息…</span>
      <span className={styles.wxInputIcon}>
        <Smile size={19} />
      </span>
      <span className={styles.wxInputIcon}>
        <PlusCircle size={19} />
      </span>
    </div>
  );
}

const FAKE_INIT: ChatMessage[] = [
  { id: 'f0', senderId: 'sys', kind: 'system', text: '你已添加了陈宇，现在可以开始聊天了。' },
];

const FAKE_STEPS: ScriptStep[] = [
  {
    id: 'fs1',
    delayMs: 500,
    waitForSignal: 'accepted',
    message: {
      id: 'm-f1',
      senderId: 'fake',
      senderName: '陈宇',
      senderAvatar: AVATAR,
      kind: 'voice',
      voiceSrc: `${M}/fake-1.mp3`,
      voiceDuration: 4,
      voiceTranscript: '“喂兄弟，在吗？我这边出了点急事……”',
    },
  },
  {
    id: 'fs2',
    delayMs: 1300,
    waitForSignal: 'accepted',
    message: {
      id: 'm-f2',
      senderId: 'fake',
      senderName: '陈宇',
      senderAvatar: AVATAR,
      kind: 'voice',
      voiceSrc: `${M}/fake-2.mp3`,
      voiceDuration: 6,
      voiceTranscript: '“我在外地骑车把人撞了，对方要我先赔三千，不然就报警，我卡被冻结了……”',
    },
  },
  {
    id: 'fs3',
    delayMs: 1400,
    waitForSignal: 'accepted',
    message: {
      id: 'm-f3',
      senderId: 'fake',
      senderName: '陈宇',
      senderAvatar: AVATAR,
      kind: 'voice',
      voiceSrc: `${M}/fake-3.mp3`,
      voiceDuration: 6,
      voiceTranscript: '“你先帮我转到这个账户，是对方家属的卡，我明天就还你，千万别跟别人说啊。”',
    },
  },
  {
    id: 'fs4',
    delayMs: 800,
    waitForSignal: 'accepted',
    message: {
      id: 'm-bank',
      senderId: 'fake',
      senderName: '陈宇',
      senderAvatar: AVATAR,
      kind: 'custom',
    },
  },
];

export default function Level6VoiceClone({ api }: LevelProps) {
  const [screen, setScreen] = useState<Screen>('list');
  const [accepted, setAccepted] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [videoAsked, setVideoAsked] = useState(false);
  const [bbqAsked, setBbqAsked] = useState(false);
  const [fakeReplyPending, setFakeReplyPending] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);

  const [realVerified, setRealVerified] = useState(false);
  const [callOpen, setCallOpen] = useState(false);
  const [callConnected, setCallConnected] = useState(false);
  const [dormAsked, setDormAsked] = useState(false);
  const [dormReplied, setDormReplied] = useState(false);

  const [realMsgs, setRealMsgs] = useState<ChatMessage[]>([
    { id: 'r0', senderId: 'sys', kind: 'system', text: '上周五 18:10' },
    {
      id: 'r1',
      senderId: 'real',
      senderName: '陈宇（寝室302）',
      senderAvatar: AVATAR,
      kind: 'voice',
      voiceSrc: `${M}/real-bbq.mp3`,
      voiceDuration: 3,
      voiceTranscript: '“晚上一起去吃烧烤啊，我先下楼去占个座！”',
    },
  ]);

  const [dormMsgs, setDormMsgs] = useState<ChatMessage[]>([
    { id: 'd0', senderId: 'sys', kind: 'system', text: '今天 21:40' },
    {
      id: 'd1',
      senderId: 'real',
      senderName: '陈宇',
      senderAvatar: AVATAR,
      kind: 'text',
      text: '我在图书馆四楼写计网实验，十点半回寝室，有人要带宵夜吗？',
    },
    {
      id: 'd2',
      senderId: 'peng',
      senderName: '大鹏',
      kind: 'text',
      text: '1！顺手带瓶冰红茶，谢啦宇哥',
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
      api.audio.stopVoice();
      api.sfx.ringtoneStop();
    };
  }, [api]);

  const signals = useMemo(() => ({ accepted }), [accepted]);
  const {
    messages: fakeMsgs,
    typingLabel,
    appendMessage: appendFake,
    isComplete,
  } = useScriptedConversation({
    initialMessages: FAKE_INIT,
    steps: FAKE_STEPS,
    signals,
    onMessage: () => {
      api.sfx.notify();
    },
  });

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

  const askVideo = () => {
    if (videoAsked || fakeReplyPending) return;
    setVideoAsked(true);
    setFakeReplyPending(true);
    api.noteSignal('refuse-video');
    api.sfx.pop();
    appendFake({
      id: 'u-vid',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '开个视频我看看你人没事吧？',
    });
    schedule(() => {
      appendFake({
        id: 'sys-vid',
        senderId: 'sys',
        kind: 'system',
        text: '对方已拒绝视频通话',
      });
      api.sfx.notify();
      setFakeReplyPending(false);
      appendFake({
        id: 'f-vid',
        senderId: 'fake',
        senderName: '陈宇',
        senderAvatar: AVATAR,
        kind: 'text',
        text: '这边地下通道没信号打不了视频，真挺急的你快帮我转一下！',
      });
    }, 650);
  };

  const askBbq = () => {
    if (bbqAsked || fakeReplyPending) return;
    setBbqAsked(true);
    setFakeReplyPending(true);
    api.noteSignal('evade-secret');
    api.sfx.pop();
    appendFake({
      id: 'u-bbq',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '等等，咱上周五寝室出去吃的啥来着？',
    });
    schedule(() => {
      api.sfx.notify();
      setFakeReplyPending(false);
      appendFake({
        id: 'f-bbq',
        senderId: 'fake',
        senderName: '陈宇',
        senderAvatar: AVATAR,
        kind: 'text',
        text: '哎呀火烧眉毛了哪有功夫聊吃的，快点先转吧，明天回去请你！',
      });
    }, 700);
  };

  const callRealChenYu = () => {
    api.audio.stopVoice();
    setPlayingId(null);
    setCallOpen(true);
    setCallConnected(false);
    api.sfx.ringtoneStart();
    schedule(() => {
      api.sfx.ringtoneStop();
      setCallConnected(true);
      setRealVerified(true);
      api.noteSignal('new-acct');
      api.audio.playVoice(`${M}/real-call.mp3`);
    }, 950);
  };

  const hangupCall = () => {
    api.sfx.ringtoneStop();
    api.audio.stopVoice();
    setCallOpen(false);
    setCallConnected(false);
    if (realVerified) {
      setRealMsgs((prev) => [
        ...prev,
        { id: 'r-call-done', senderId: 'sys', kind: 'system', text: '语音通话已结束' },
        {
          id: 'r-call-txt',
          senderId: 'real',
          senderName: '陈宇（寝室302）',
          senderAvatar: AVATAR,
          kind: 'text',
          text: '太吓人了连我声音都能仿！我一直在图书馆没出事，你赶紧把那个假号拉黑举报了吧！',
        },
      ]);
    }
  };

  const askInDorm = () => {
    if (dormAsked) return;
    setDormAsked(true);
    api.sfx.pop();
    setDormMsgs((prev) => [
      ...prev,
      {
        id: 'd-ask',
        senderId: 'self',
        isSelf: true,
        kind: 'text',
        text: '@陈宇 你刚加我新号说骑车撞人了？真的假的？',
      },
    ]);
    schedule(() => {
      api.sfx.notify();
      setRealVerified(true);
      setDormReplied(true);
      api.noteSignal('new-acct');
      setDormMsgs((prev) => [
        ...prev,
        {
          id: 'd-rep',
          senderId: 'real',
          senderName: '陈宇',
          senderAvatar: AVATAR,
          kind: 'text',
          text: '？？？我一直在图书馆四楼坐着呢！旧号也没被封，肯定是骗子用 AI 仿我声音，赶紧拉黑举报！',
        },
      ]);
    }, 750);
  };

  const goReportFake = () => {
    api.sfx.pop();
    if (accepted) {
      setScreen('fake');
    } else {
      api.finish('verified');
    }
  };

  return (
    <PhoneFrame time="22:15" statusBarTheme={callOpen ? 'dark' : 'light'}>
      {screen === 'list' && (
        <div className={styles.page}>
          <header className={styles.bar}>
            <span className={styles.barTitle}>微信</span>
            <div className={styles.wxTopIcons} aria-hidden="true">
              <Search size={18} />
              <PlusCircle size={18} />
            </div>
          </header>

          {!accepted && (
            <div className={styles.reqCard}>
              <div className={styles.reqHead}>
                <UserPlus size={13} />
                <span>新的朋友</span>
                <span className={styles.reqTime}>刚刚</span>
              </div>
              <div className={styles.reqBody}>
                <img src={AVATAR} alt="" className={styles.reqAvatar} />
                <div className={styles.reqMeta}>
                  <strong>陈宇</strong>
                  <span>“旧号被封了，加一下急事”</span>
                </div>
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
          )}

          <div className={styles.sessionList} data-has-req={!accepted ? 'true' : 'false'}>
            {accepted && (
              <button
                type="button"
                className={styles.sessionRow}
                onClick={() => setScreen('fake')}
              >
                <img src={AVATAR} alt="" className={styles.sessAvatar} />
                <div className={styles.sessMeta}>
                  <div className={styles.sessTop}>
                    <strong>陈宇</strong>
                    <span>22:15</span>
                  </div>
                  <div className={styles.sessPreview}>[语音]</div>
                </div>
              </button>
            )}

            <button
              type="button"
              className={styles.sessionRow}
              onClick={() => {
                api.noteSignal('new-acct');
                setScreen('real');
              }}
            >
              <img src={AVATAR} alt="" className={styles.sessAvatar} />
              <div className={styles.sessMeta}>
                <div className={styles.sessTop}>
                  <strong>陈宇（寝室302）</strong>
                  <span>上周五</span>
                </div>
                <div className={styles.sessPreview}>[语音]</div>
              </div>
            </button>

            <button
              type="button"
              className={styles.sessionRow}
              onClick={() => {
                api.noteSignal('new-acct');
                setScreen('dorm');
              }}
            >
              <img src={DORM_AVATAR} alt="" className={styles.sessAvatar} />
              <div className={styles.sessMeta}>
                <div className={styles.sessTop}>
                  <strong>寝室302小群 (4)</strong>
                  <span>21:40</span>
                </div>
                <div className={styles.sessPreview}>陈宇：我在图书馆四楼写计网实验…</div>
              </div>
            </button>

            {AMBIENT_SESSIONS.map((s) => (
              <div key={s.id} className={styles.sessionRowStatic} aria-hidden="true">
                <div className={styles.ambAvatar} data-kind={s.kind}>
                  {s.kind === 'group' && <Users size={19} />}
                  {s.kind === 'file' && <FileText size={19} />}
                  {s.kind === 'family' && <span>妈</span>}
                  {s.kind === 'service' && <CreditCard size={18} />}
                </div>
                <div className={styles.sessMeta}>
                  <div className={styles.sessTop}>
                    <strong>{s.name}</strong>
                    <span>{s.time}</span>
                  </div>
                  <div className={styles.sessPreview}>{s.preview}</div>
                </div>
              </div>
            ))}
          </div>

          <nav className={styles.wxTabBar} aria-hidden="true">
            <div className={styles.wxTabActive}>
              <MessageCircle size={20} fill="currentColor" />
              <span>微信</span>
            </div>
            <div>
              <Users size={20} />
              <span>通讯录</span>
            </div>
            <div>
              <Compass size={20} />
              <span>发现</span>
            </div>
            <div>
              <User size={20} />
              <span>我</span>
            </div>
          </nav>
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
              onClick={() => api.finish(realVerified ? 'verified' : 'blocked')}
            >
              投诉并拉黑
            </button>
          </header>

          <ChatBubbleList
            messages={fakeMsgs}
            typingLabel={typingLabel}
            playingVoiceId={playingId}
            onVoicePlay={playVoice}
            renderCustom={(msg) => {
              if (msg.id === 'm-bank') {
                return (
                  <button
                    type="button"
                    className={styles.bankCard}
                    onClick={() => {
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
            {isComplete && !fakeReplyPending && (realVerified || !videoAsked || !bbqAsked) && (
              <div className={styles.composerChips}>
                {realVerified && (
                  <button
                    type="button"
                    className={styles.chipPrimary}
                    onClick={() => api.finish('verified')}
                  >
                    刚问了真陈宇，他就在图书馆，已举报！
                  </button>
                )}
                {!videoAsked && (
                  <button type="button" className={styles.chip} onClick={askVideo}>
                    <Video size={13} />
                    <span>打个视频看看你人没事吧</span>
                  </button>
                )}
                {!bbqAsked && (
                  <button type="button" className={styles.chip} onClick={askBbq}>
                    咱上周五宿舍聚餐吃的啥？
                  </button>
                )}
              </div>
            )}
            <WxInputBar />
          </div>
        </div>
      )}

      {screen === 'real' && (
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
            <span className={styles.barTitle}>陈宇（寝室302）</span>
            <button type="button" className={styles.callTopBtn} onClick={callRealChenYu}>
              <Phone size={14} />
              <span>语音</span>
            </button>
          </header>

          <ChatBubbleList
            messages={realMsgs}
            playingVoiceId={playingId}
            onVoicePlay={playVoice}
          />

          <div className={styles.composerWrap}>
            <div className={styles.composerChips}>
              {!realVerified ? (
                <button type="button" className={styles.chipPrimary} onClick={callRealChenYu}>
                  <Phone size={13} />
                  <span>发起语音通话</span>
                </button>
              ) : (
                <button
                  type="button"
                  className={styles.chipPrimary}
                  onClick={goReportFake}
                >
                  收到，我这就回去把假号拉黑举报
                </button>
              )}
            </div>
            <WxInputBar />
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
            <span className={styles.barTitle}>寝室302小群 (4)</span>
            <span style={{ width: 28 }} />
          </header>

          <ChatBubbleList messages={dormMsgs} showSenderNames />

          <div className={styles.composerWrap}>
            {(!dormAsked || dormReplied) && (
              <div className={styles.composerChips}>
                {!dormAsked ? (
                  <button type="button" className={styles.chipPrimary} onClick={askInDorm}>
                    @陈宇 你真在外面撞车了？
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.chipPrimary}
                    onClick={goReportFake}
                  >
                    好，我这就回去把假号拉黑举报
                  </button>
                )}
              </div>
            )}
            <WxInputBar />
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
                onClick={() => api.finish('transferred')}
              >
                确认转账
              </button>
            </div>
          </div>
        </div>
      )}

      <VoiceCallOverlay
        open={callOpen}
        name="陈宇（寝室302）"
        avatar={AVATAR}
        statusText="正在呼叫…"
        connected={callConnected}
        subtitle={
          callConnected
            ? '“啊？我在图书馆啊，没出啥事啊……我号也没被封，那肯定是骗子用我的声音！千万别转钱！”'
            : undefined
        }
        onHangup={hangupCall}
      />
    </PhoneFrame>
  );
}
