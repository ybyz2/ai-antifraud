import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import type { LevelProps } from '../../core/levels/types';
import { Clue } from '../../core/clues/Clue';
import { PhoneFrame } from '../../shells/phone/PhoneFrame';
import {
  ChatList,
  ChatView,
  ContactProfileView,
  VoiceCallOverlay,
  useScriptedConversation,
  type ChatContact,
  type ChatMessage,
  type ChatSession,
  type QuickReplyOption,
} from '../../shells/chat';
import {
  CONTACTS,
  DORM_GROUP_INITIAL_MESSAGES,
  FAKE_INITIAL_MESSAGES,
  FAKE_SCRIPT_STEPS,
  MEDIA_BASE,
  REAL_CALL_TRANSCRIPT,
  REAL_INITIAL_MESSAGES,
} from './script';
import styles from './Level.module.css';

type Screen = 'list' | 'fake-chat' | 'real-chat' | 'dorm-group' | 'profile';
type ProfileReturnScreen = 'fake-chat' | 'real-chat' | 'dorm-group';

function formatMessagePreview(messages: ChatMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const msg = messages[i];
    if (msg.kind === 'system') continue;
    if (msg.kind === 'voice') return `[语音] ${msg.voiceDuration ?? 4}″`;
    if (msg.kind === 'bank-card') {
      return `[银行卡] 户名：${msg.bankHolder ?? '收款账户'}`;
    }
    if (msg.text) return msg.text;
  }
  return '你们已成为好友，可以开始聊天了';
}

export default function Level6VoiceClone({ api }: LevelProps) {
  const [screen, setScreen] = useState<Screen>('list');
  const [returnScreen, setReturnScreen] = useState<ProfileReturnScreen>('fake-chat');
  const [selectedContact, setSelectedContact] = useState<ChatContact | null>(null);

  const [friendAccepted, setFriendAccepted] = useState(false);
  const [fakeUnread, setFakeUnread] = useState(0);
  const [fakeExtraTyping, setFakeExtraTyping] = useState<string | null>(null);
  const [videoAsked, setVideoAsked] = useState(false);
  const [bbqAsked, setBbqAsked] = useState(false);

  const [transferSheetOpen, setTransferSheetOpen] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);

  const [realMessages, setRealMessages] = useState<ChatMessage[]>(REAL_INITIAL_MESSAGES);
  const [realTyping, setRealTyping] = useState<string | null>(null);
  const [askedRealText, setAskedRealText] = useState(false);
  const [dormMessages, setDormMessages] = useState<ChatMessage[]>(DORM_GROUP_INITIAL_MESSAGES);

  const [voiceCallOpen, setVoiceCallOpen] = useState(false);
  const [callConnected, setCallConnected] = useState(false);
  const [realVerified, setRealVerified] = useState(false);

  const screenRef = useRef<Screen>(screen);
  const timersRef = useRef<number[]>([]);
  const voiceFallbackTimerRef = useRef<number | null>(null);
  const callConnectTimerRef = useRef<number | null>(null);
  const videoRefusedCountRef = useRef(0);
  const realCallLoggedRef = useRef(false);
  const finishingRef = useRef(false);

  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  };

  const clearVoiceFallback = () => {
    if (voiceFallbackTimerRef.current !== null) {
      window.clearTimeout(voiceFallbackTimerRef.current);
      voiceFallbackTimerRef.current = null;
    }
  };

  const stopPlayingVoice = () => {
    clearVoiceFallback();
    api.audio.stopVoice();
    setPlayingVoiceId(null);
  };

  useEffect(() => {
    const timers = timersRef;
    return () => {
      for (const t of timers.current) {
        window.clearTimeout(t);
      }
      timers.current = [];
      if (voiceFallbackTimerRef.current !== null) {
        window.clearTimeout(voiceFallbackTimerRef.current);
        voiceFallbackTimerRef.current = null;
      }
      if (callConnectTimerRef.current !== null) {
        window.clearTimeout(callConnectTimerRef.current);
        callConnectTimerRef.current = null;
      }
      api.audio.stopVoice();
      api.sfx.ringtoneStop();
    };
  }, [api]);

  const signals = useMemo(() => ({ accepted: friendAccepted }), [friendAccepted]);

  const {
    messages: fakeMessages,
    typingLabel: scriptTypingLabel,
    appendMessage: appendFakeMessage,
    isComplete: fakeScriptComplete,
  } = useScriptedConversation({
    initialMessages: FAKE_INITIAL_MESSAGES,
    steps: FAKE_SCRIPT_STEPS,
    signals,
    onMessage: () => {
      api.sfx.notify();
      if (screenRef.current !== 'fake-chat') {
        setFakeUnread((n) => n + 1);
      }
    },
  });

  const navigateTo = (next: Screen) => {
    stopPlayingVoice();
    if (next === 'fake-chat') {
      setFakeUnread(0);
    }
    setScreen(next);
  };

  const openProfile = (contactId: string, from: ProfileReturnScreen) => {
    const contact = CONTACTS[contactId];
    if (!contact) return;
    stopPlayingVoice();
    setSelectedContact(contact);
    setReturnScreen(from);
    setScreen('profile');
  };

  const handleAcceptFriend = () => {
    api.sfx.pop();
    setFriendAccepted(true);
    setFakeUnread(0);
    setScreen('fake-chat');
  };

  const handleVoicePlay = (msg: ChatMessage) => {
    if (!msg.voiceSrc) return;
    if (playingVoiceId === msg.id) {
      stopPlayingVoice();
      return;
    }

    clearVoiceFallback();
    setPlayingVoiceId(msg.id);
    api.audio.playVoice(msg.voiceSrc, {
      onEnded: () => {
        clearVoiceFallback();
        setPlayingVoiceId((cur) => (cur === msg.id ? null : cur));
      },
    });

    const fallbackMs = ((msg.voiceDuration ?? 5) + 2) * 1000;
    voiceFallbackTimerRef.current = window.setTimeout(() => {
      voiceFallbackTimerRef.current = null;
      setPlayingVoiceId((cur) => (cur === msg.id ? null : cur));
    }, fallbackMs);
  };

  const triggerVideoRefusal = () => {
    setScreen('fake-chat');
    setFakeUnread(0);

    videoRefusedCountRef.current += 1;
    const count = videoRefusedCountRef.current;

    if (count > 1) {
      appendFakeMessage({
        id: `m-video-reject-again-${count}`,
        senderId: 'system',
        kind: 'system',
        text: '对方再次拒绝了你的视频通话请求',
      });
      api.sfx.notify();
      api.markClue('refuse-video');
      return;
    }

    setVideoAsked(true);
    appendFakeMessage({
      id: 'm-video-reject-sys',
      senderId: 'system',
      kind: 'system',
      text: '你发起了视频通话，对方已立即拒绝',
    });
    api.sfx.notify();
    setFakeExtraTyping('陈宇正在输入…');

    schedule(() => {
      setFakeExtraTyping(null);
      appendFakeMessage({
        id: 'm-refuse-video',
        senderId: 'chenyu-fake',
        senderName: CONTACTS['chenyu-fake'].name,
        senderAvatar: CONTACTS['chenyu-fake'].avatar,
        kind: 'text',
        text: '这边地下通道信号特别差，打不了视频，你快帮我转一下吧！',
      });
      api.sfx.notify();
      api.markClue('refuse-video');
    }, 600);
  };

  const triggerBbqQuestion = () => {
    if (bbqAsked) return;
    setBbqAsked(true);
    appendFakeMessage({
      id: 'm-self-bbq-q',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '我们上周宿舍聚餐吃的啥？',
    });
    api.sfx.pop();
    setFakeExtraTyping('陈宇正在输入…');

    schedule(() => {
      setFakeExtraTyping(null);
      appendFakeMessage({
        id: 'm-evade-question',
        senderId: 'chenyu-fake',
        senderName: CONTACTS['chenyu-fake'].name,
        senderAvatar: CONTACTS['chenyu-fake'].avatar,
        kind: 'text',
        text: '哎呀现在火烧眉毛了哪有心思说这个，快点先转吧，明天回去请你吃！',
      });
      api.sfx.notify();
      api.markClue('evade-question');
    }, 700);
  };

  const handleFinishVerifiedFromFakeChat = (label: string) => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    appendFakeMessage({
      id: 'm-self-expose',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: label,
    });
    api.sfx.pop();

    schedule(() => {
      appendFakeMessage({
        id: 'm-sys-reported',
        senderId: 'system',
        kind: 'system',
        text: '你已举报该账号并提交 AI 拟声诈骗证据',
      });
    }, 450);

    schedule(() => {
      api.finish('verified');
    }, 1250);
  };

  const handleFakeQuickReply = (opt: QuickReplyOption) => {
    if (opt.id === 'refuse-video') {
      triggerVideoRefusal();
      return;
    }
    if (opt.id === 'ask-bbq') {
      triggerBbqQuestion();
      return;
    }
    if (opt.id === 'report-verified') {
      handleFinishVerifiedFromFakeChat(opt.label);
    }
  };

  const handleCallRealChenYu = () => {
    stopPlayingVoice();
    setVoiceCallOpen(true);
    setCallConnected(false);
    api.sfx.ringtoneStart();

    callConnectTimerRef.current = window.setTimeout(() => {
      callConnectTimerRef.current = null;
      api.sfx.ringtoneStop();
      setCallConnected(true);
      setRealVerified(true);
      api.audio.playVoice(`${MEDIA_BASE}/real-call.mp3`);
    }, 1050);
  };

  const handleHangupCall = () => {
    if (callConnectTimerRef.current !== null) {
      window.clearTimeout(callConnectTimerRef.current);
      callConnectTimerRef.current = null;
    }
    const wasConnected = callConnected;
    api.sfx.ringtoneStop();
    api.audio.stopVoice();
    setVoiceCallOpen(false);
    setCallConnected(false);

    if (wasConnected && !realCallLoggedRef.current) {
      realCallLoggedRef.current = true;
      setRealMessages((prev) => [
        ...prev,
        {
          id: 'real-call-ended-sys',
          senderId: 'system',
          kind: 'system',
          text: '22:17 · 语音通话已结束',
        },
        {
          id: 'real-call-followup',
          senderId: 'chenyu-real',
          senderName: CONTACTS['chenyu-real'].name,
          senderAvatar: CONTACTS['chenyu-real'].avatar,
          kind: 'text',
          text: '卧槽太吓人了，连声音都能仿得一模一样！你千万别转钱，我马上在寝室群里跟大家说一声。',
        },
      ]);
      setDormMessages((prev) => [
        ...prev,
        {
          id: 'dorm-warn-sys',
          senderId: 'system',
          kind: 'system',
          text: '22:17',
        },
        {
          id: 'dorm-warn-msg',
          senderId: 'chenyu-real',
          senderName: '陈宇',
          senderAvatar: CONTACTS['chenyu-real'].avatar,
          kind: 'text',
          text: '@所有人 大家注意！有人用 AI 克隆我的声音加新号找人借三千块，我一直在图书馆没出事，千万别转！',
        },
      ]);
      setScreen('real-chat');
    }
  };

  const handleRealQuickReply = (opt: QuickReplyOption) => {
    if (opt.id === 'call-real') {
      handleCallRealChenYu();
      return;
    }
    if (opt.id === 'ask-real-text' && !askedRealText) {
      setAskedRealText(true);
      setRealMessages((prev) => [
        ...prev,
        {
          id: 'real-ask-sys',
          senderId: 'system',
          kind: 'system',
          text: '22:16',
        },
        {
          id: 'real-ask-self',
          senderId: 'self',
          isSelf: true,
          kind: 'text',
          text: opt.label,
        },
      ]);
      api.sfx.pop();
      setRealTyping('陈宇（寝室302）正在输入…');

      schedule(() => {
        setRealTyping(null);
        setRealMessages((prev) => [
          ...prev,
          {
            id: 'real-ask-reply',
            senderId: 'chenyu-real',
            senderName: CONTACTS['chenyu-real'].name,
            senderAvatar: CONTACTS['chenyu-real'].avatar,
            kind: 'text',
            text: '？没被封啊，我在图书馆四楼自习呢。怎么了，直接打个语音说！',
          },
        ]);
        api.sfx.notify();
      }, 650);
    }
  };

  const handleDirectVerified = () => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    api.finish('verified');
  };

  const handleReportFakeContact = () => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    api.finish(realVerified ? 'verified' : 'blocked');
  };

  const handleConfirmTransfer = () => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    setTransferSheetOpen(false);
    api.finish('transferred');
  };

  const sessions: ChatSession[] = useMemo(() => {
    const list: ChatSession[] = [];
    if (friendAccepted) {
      list.push({
        id: 'fake-chat',
        title: '陈宇',
        avatar: CONTACTS['chenyu-fake'].avatar,
        lastMessage: formatMessagePreview(fakeMessages),
        time: '22:15',
        unread: fakeUnread,
      });
    }
    list.push(
      {
        id: 'real-chat',
        title: '陈宇（寝室302）',
        avatar: CONTACTS['chenyu-real'].avatar,
        lastMessage: realVerified
          ? '卧槽太吓人了，连声音都能仿得一模一样！你千万别转钱…'
          : '[语音] 3″',
        time: realVerified ? '22:17' : '上周五',
      },
      {
        id: 'dorm-group',
        title: '寝室302小群',
        avatar: `${MEDIA_BASE}/avatar-dorm.webp`,
        lastMessage: realVerified
          ? '陈宇：@所有人 大家注意！有人用 AI 克隆我的声音…'
          : '大鹏：1！顺手带瓶冰红茶，谢啦宇哥',
        time: realVerified ? '22:17' : '21:40',
        isGroup: true,
        memberCount: 4,
      }
    );
    return list;
  }, [friendAccepted, fakeMessages, fakeUnread, realVerified]);

  const fakeQuickReplies: QuickReplyOption[] = useMemo(() => {
    const options: QuickReplyOption[] = [];
    if (realVerified) {
      options.push({
        id: 'report-verified',
        label: '⚠️ 已核实你是AI拟声骗子，已举报并通知真陈宇！',
        variant: 'primary',
      });
    }
    if (fakeScriptComplete && !videoAsked) {
      options.push({
        id: 'refuse-video',
        label: '发起视频通话核实',
      });
    }
    if (fakeScriptComplete && !bbqAsked) {
      options.push({
        id: 'ask-bbq',
        label: '我们上周宿舍聚餐吃的啥？',
      });
    }
    return options;
  }, [realVerified, fakeScriptComplete, videoAsked, bbqAsked]);

  const realQuickReplies: QuickReplyOption[] = useMemo(() => {
    if (realVerified) return [];
    const options: QuickReplyOption[] = [
      {
        id: 'call-real',
        label: '语音通话核实',
        variant: 'primary',
      },
    ];
    if (!askedRealText) {
      options.push({
        id: 'ask-real-text',
        label: '老陈你现在在哪？旧号真被封了？',
      });
    }
    return options;
  }, [realVerified, askedRealText]);

  const allCluesFound = api.foundClueIds.length >= 5;

  const listBanner = !friendAccepted ? (
    <div className={styles.friendReqCard} role="region" aria-label="新的朋友验证请求">
      <div className={styles.friendReqHead}>
        <span className={styles.friendReqBadge}>
          <span className={styles.friendReqDot} aria-hidden="true" />
          <UserPlus size={13} aria-hidden="true" />
          <span>新的朋友 · 好友验证</span>
        </span>
        <span className={styles.friendReqTime}>刚刚</span>
      </div>
      <div className={styles.friendReqBody}>
        <img
          className={styles.friendReqAvatar}
          src={CONTACTS['chenyu-fake'].avatar}
          alt="陈宇"
        />
        <div className={styles.friendReqMeta}>
          <div className={styles.friendReqNameRow}>
            <span className={styles.friendReqName}>陈宇</span>
            <span className={styles.friendReqSub}>请求添加你为好友</span>
          </div>
          <div className={styles.friendReqNote}>“旧号被封了，加一下急事”</div>
        </div>
        <button
          type="button"
          className={styles.acceptBtn}
          onClick={handleAcceptFriend}
        >
          通过验证
        </button>
      </div>
    </div>
  ) : realVerified ? (
    <div className={styles.verifiedBannerCard}>
      <div className={styles.verifiedInfo}>
        <ShieldCheck size={16} aria-hidden="true" />
        <span>已向真陈宇核实，新号系 AI 拟声诈骗</span>
      </div>
      <div className={styles.verifiedActions}>
        <button
          type="button"
          className={styles.verifiedPrimaryBtn}
          onClick={handleDirectVerified}
        >
          <CheckCircle2 size={15} aria-hidden="true" />
          <span>已向真陈宇核实，立即举报骗子</span>
        </button>
      </div>
    </div>
  ) : undefined;

  const realChatVerifiedFooter = realVerified ? (
    <div className={styles.verifiedBanner}>
      <div className={styles.verifiedInfo}>
        <ShieldCheck size={16} aria-hidden="true" />
        <span>真陈宇本人正在图书馆自习，新号声音为 AI 克隆伪造</span>
      </div>
      <div className={styles.verifiedActions}>
        <button
          type="button"
          className={styles.verifiedPrimaryBtn}
          onClick={handleDirectVerified}
        >
          <CheckCircle2 size={15} aria-hidden="true" />
          <span>已向真陈宇核实，立即举报骗子</span>
        </button>
        {!allCluesFound && friendAccepted && (
          <button
            type="button"
            className={styles.verifiedSecondaryBtn}
            onClick={() => navigateTo('fake-chat')}
          >
            回假号查线索
          </button>
        )}
      </div>
    </div>
  ) : undefined;

  return (
    <PhoneFrame time="22:15" statusBarTheme={voiceCallOpen ? 'dark' : 'light'}>
      {screen === 'list' && (
        <ChatList
          title="消息"
          sessions={sessions}
          banner={listBanner}
          onSelectSession={(sessionId) => {
            if (sessionId === 'fake-chat') navigateTo('fake-chat');
            else if (sessionId === 'real-chat') navigateTo('real-chat');
            else if (sessionId === 'dorm-group') navigateTo('dorm-group');
          }}
        />
      )}

      {screen === 'fake-chat' && (
        <ChatView
          title="陈宇"
          subtitle="新添加的好友"
          messages={fakeMessages}
          typingLabel={fakeExtraTyping ?? scriptTypingLabel}
          quickReplies={fakeQuickReplies}
          playingVoiceId={playingVoiceId}
          onBack={() => navigateTo('list')}
          onMoreClick={() => openProfile('chenyu-fake', 'fake-chat')}
          onSenderClick={(senderId) => openProfile(senderId, 'fake-chat')}
          onVoicePlay={handleVoicePlay}
          onCardClick={(msg) => {
            if (msg.id === 'm-fake-bank') {
              api.markClue('third-party-account');
              setTransferSheetOpen(true);
            }
          }}
          onQuickReply={handleFakeQuickReply}
          renderMessageBody={(msg, defaultNode) => {
            if (msg.id === 'm-fake-3') {
              return (
                <Clue id="secrecy" passive>
                  {defaultNode}
                </Clue>
              );
            }
            if (msg.id === 'm-fake-bank') {
              return (
                <Clue id="third-party-account" passive>
                  {defaultNode}
                </Clue>
              );
            }
            if (msg.id === 'm-refuse-video') {
              return <Clue id="refuse-video">{defaultNode}</Clue>;
            }
            if (msg.id === 'm-evade-question') {
              return <Clue id="evade-question">{defaultNode}</Clue>;
            }
            return defaultNode;
          }}
        />
      )}

      {screen === 'real-chat' && (
        <ChatView
          title="陈宇（寝室302）"
          subtitle="好友 · 寝室302"
          messages={realMessages}
          typingLabel={realTyping}
          quickReplies={realQuickReplies}
          footerExtra={realChatVerifiedFooter}
          playingVoiceId={playingVoiceId}
          onBack={() => navigateTo('list')}
          onMoreClick={() => openProfile('chenyu-real', 'real-chat')}
          onSenderClick={(senderId) => openProfile(senderId, 'real-chat')}
          onVoicePlay={handleVoicePlay}
          onQuickReply={handleRealQuickReply}
        />
      )}

      {screen === 'dorm-group' && (
        <ChatView
          title="寝室302小群"
          subtitle="4人"
          showSenderNames
          messages={dormMessages}
          footerExtra={realChatVerifiedFooter}
          onBack={() => navigateTo('list')}
          onSenderClick={(senderId) => {
            if (senderId === 'chenyu-real') {
              openProfile('chenyu-real', 'dorm-group');
            }
          }}
        />
      )}

      {screen === 'profile' && selectedContact && (
        <ContactProfileView
          contact={selectedContact}
          onBack={() => navigateTo(returnScreen)}
          onMessage={() => {
            if (selectedContact.id === 'chenyu-fake') navigateTo('fake-chat');
            else if (selectedContact.id === 'chenyu-real') navigateTo('real-chat');
          }}
          onVoiceCall={
            selectedContact.id === 'chenyu-real'
              ? handleCallRealChenYu
              : undefined
          }
          onVideoCall={
            selectedContact.id === 'chenyu-fake'
              ? triggerVideoRefusal
              : undefined
          }
          onReport={
            selectedContact.id === 'chenyu-fake'
              ? handleReportFakeContact
              : undefined
          }
          renderSourceField={(defaultNode) =>
            selectedContact.id === 'chenyu-fake' ? (
              <Clue id="new-account">{defaultNode}</Clue>
            ) : (
              defaultNode
            )
          }
          renderMomentsField={(defaultNode) =>
            selectedContact.id === 'chenyu-fake' ? (
              <Clue id="new-account">{defaultNode}</Clue>
            ) : (
              defaultNode
            )
          }
        />
      )}

      {transferSheetOpen && (
        <div
          className={styles.payBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="确认向银行卡转账"
        >
          <div className={styles.paySheet}>
            <div className={styles.payHeader}>
              <span className={styles.payTitle}>转账到银行卡</span>
              <button
                type="button"
                className={styles.payCloseBtn}
                aria-label="关闭转账窗口"
                onClick={() => setTransferSheetOpen(false)}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className={styles.payWarnPill}>
              <ShieldAlert size={14} aria-hidden="true" />
              <span>收款户名“周海涛”与联系人“陈宇”姓名不一致</span>
            </div>

            <div className={styles.payDetailCard}>
              <div className={styles.payDetailRow}>
                <span className={styles.payDetailLabel}>收款户名</span>
                <span className={styles.payDetailVal}>周海涛</span>
              </div>
              <div className={styles.payDetailRow}>
                <span className={styles.payDetailLabel}>收款银行</span>
                <span className={styles.payDetailVal}>中国建设银行</span>
              </div>
              <div className={styles.payDetailRow}>
                <span className={styles.payDetailLabel}>银行卡号</span>
                <span className={styles.payDetailMono}>6217 **** **** 4471</span>
              </div>
            </div>

            <div className={styles.payAmountBlock}>
              <div className={styles.payAmountSub}>向 周海涛 转账</div>
              <div className={styles.payAmount}>¥ 3,000.00</div>
            </div>

            <div className={styles.payBtns}>
              <button
                type="button"
                className={styles.payCancel}
                onClick={() => setTransferSheetOpen(false)}
              >
                取消
              </button>
              <button
                type="button"
                className={styles.payConfirm}
                onClick={handleConfirmTransfer}
              >
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>确认转账</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <VoiceCallOverlay
        open={voiceCallOpen}
        name="陈宇（寝室302）"
        avatar={CONTACTS['chenyu-real'].avatar}
        statusText="正在呼叫陈宇（旧号）…"
        connected={callConnected}
        subtitle={callConnected ? REAL_CALL_TRANSCRIPT : undefined}
        onHangup={handleHangupCall}
      />
    </PhoneFrame>
  );
}
