import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  LogOut,
  Phone,
  ShieldAlert,
  Video,
  VideoOff,
  WifiOff,
} from 'lucide-react';
import clsx from 'clsx';
import type { LevelProps } from '../../core/levels/types';
import { Clue } from '../../core/clues/Clue';
import { PhoneFrame } from '../../shells/phone/PhoneFrame';
import { VideoCall, type VideoCallActionChip } from '../../shells/videocall';
import {
  ChatView,
  useScriptedConversation,
  type ChatMessage,
  type QuickReplyOption,
} from '../../shells/chat';
import { SystemPhoneView } from './SystemPhoneView';
import {
  AUDIO_FAKE_FLUSTERED,
  AUDIO_FAKE_HELLO,
  BANK_TRANSFER_INFO,
  CHAT_SCRIPT_STEPS,
  DAD_AVATAR,
  DAD_PORTRAIT,
  DAD_PROFILE,
  INITIAL_CHAT_MESSAGES,
  SUBTITLE_FAKE_FLUSTERED,
  SUBTITLE_FAKE_HELLO,
  VERIFY_CHIPS,
} from './script';
import styles from './Level.module.css';

type CallPhase = 'incoming' | 'active' | 'chat' | 'system-phone';

const AUTO_DROP_MS = 12000;
const GLITCH_DURATION_MS = 2600;
const DROP_AFTER_GLITCH_MS = 3000;
const DROP_BANNER_MS = 1350;

export default function Level7DeepfakeCall({ api }: LevelProps) {
  const [phase, setPhase] = useState<CallPhase>('incoming');
  const [hadVideoCall, setHadVideoCall] = useState(false);

  // Phase B (active video call) state
  const [glitchActive, setGlitchActive] = useState(false);
  const [faceGlitchExposed, setFaceGlitchExposed] = useState(false);
  const [testedAction, setTestedAction] = useState<string | null>(null);
  const [callSubtitle, setCallSubtitle] = useState(SUBTITLE_FAKE_HELLO);
  const [callNetworkStatus, setCallNetworkStatus] = useState(
    '对方网络信号较弱 · 延迟 420ms'
  );
  const [dropOverlayVisible, setDropOverlayVisible] = useState(false);

  // Phase C (chat) state
  const [wechatVoiceTried, setWechatVoiceTried] = useState(false);
  const [extraTyping, setExtraTyping] = useState<string | null>(null);
  const [transferSheetOpen, setTransferSheetOpen] = useState(false);
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);
  const [snapshotOpen, setSnapshotOpen] = useState(false);

  // Keep a stable ref to api so clue updates never re-trigger phase lifecycle effects
  const apiRef = useRef(api);
  useEffect(() => {
    apiRef.current = api;
  }, [api]);

  // Timer refs to keep transitions clean and race-free
  const droppedRef = useRef(false);
  const autoDropTimerRef = useRef<number | null>(null);
  const glitchEndTimerRef = useRef<number | null>(null);
  const glitchBurstTimerRef = useRef<number | null>(null);
  const dropTransitionTimerRef = useRef<number | null>(null);
  const voiceRejectTimerRef = useRef<number | null>(null);
  const voiceReplyTimerRef = useRef<number | null>(null);

  const clearVideoTimers = useCallback(() => {
    if (autoDropTimerRef.current !== null) {
      window.clearTimeout(autoDropTimerRef.current);
      autoDropTimerRef.current = null;
    }
    if (glitchEndTimerRef.current !== null) {
      window.clearTimeout(glitchEndTimerRef.current);
      glitchEndTimerRef.current = null;
    }
    if (glitchBurstTimerRef.current !== null) {
      window.clearTimeout(glitchBurstTimerRef.current);
      glitchBurstTimerRef.current = null;
    }
    if (dropTransitionTimerRef.current !== null) {
      window.clearTimeout(dropTransitionTimerRef.current);
      dropTransitionTimerRef.current = null;
    }
  }, []);

  const clearChatExtraTimers = useCallback(() => {
    if (voiceRejectTimerRef.current !== null) {
      window.clearTimeout(voiceRejectTimerRef.current);
      voiceRejectTimerRef.current = null;
    }
    if (voiceReplyTimerRef.current !== null) {
      window.clearTimeout(voiceReplyTimerRef.current);
      voiceReplyTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearVideoTimers();
      clearChatExtraTimers();
      apiRef.current.sfx.ringtoneStop();
      apiRef.current.audio.stopVoice();
    };
  }, [clearVideoTimers, clearChatExtraTimers]);

  // Phase A: incoming ringtone lifecycle
  useEffect(() => {
    if (phase !== 'incoming') return;
    apiRef.current.sfx.ringtoneStart();
    return () => {
      apiRef.current.sfx.ringtoneStop();
    };
  }, [phase]);

  const triggerCallDrop = useCallback(() => {
    if (droppedRef.current) return;
    droppedRef.current = true;
    clearVideoTimers();
    apiRef.current.audio.stopVoice();
    apiRef.current.sfx.glitch();
    setGlitchActive(false);
    setDropOverlayVisible(true);

    dropTransitionTimerRef.current = window.setTimeout(() => {
      setDropOverlayVisible(false);
      setPhase('chat');
    }, DROP_BANNER_MS);
  }, [clearVideoTimers]);

  // Phase B: active call audio & 12-second auto-drop
  useEffect(() => {
    if (phase !== 'active') return;
    droppedRef.current = false;
    apiRef.current.audio.playVoice(AUDIO_FAKE_HELLO);

    autoDropTimerRef.current = window.setTimeout(() => {
      triggerCallDrop();
    }, AUTO_DROP_MS);

    return () => {
      clearVideoTimers();
      apiRef.current.audio.stopVoice();
    };
  }, [phase, clearVideoTimers, triggerCallDrop]);

  const enterActiveCall = () => {
    api.sfx.ringtoneStop();
    droppedRef.current = false;
    setHadVideoCall(true);
    setGlitchActive(false);
    setFaceGlitchExposed(false);
    setTestedAction(null);
    setDropOverlayVisible(false);
    setCallSubtitle(SUBTITLE_FAKE_HELLO);
    setCallNetworkStatus('对方网络信号较弱 · 延迟 420ms');
    setPhase('active');
  };

  const handleDeclineIncoming = () => {
    api.sfx.ringtoneStop();
    setHadVideoCall(false);
    setPhase('chat');
  };

  const handleVerifyChip = (chip: VideoCallActionChip) => {
    if (dropOverlayVisible || droppedRef.current) return;

    setTestedAction(chip.id);
    setFaceGlitchExposed(true);
    setGlitchActive(true);
    setCallSubtitle(SUBTITLE_FAKE_FLUSTERED);
    setCallNetworkStatus('画面渲染异常 · 脸部帧率骤降');

    api.sfx.glitch();
    if (glitchBurstTimerRef.current !== null) {
      window.clearTimeout(glitchBurstTimerRef.current);
    }
    glitchBurstTimerRef.current = window.setTimeout(() => {
      apiRef.current.sfx.glitch();
    }, 420);

    api.audio.playVoice(AUDIO_FAKE_FLUSTERED);

    if (glitchEndTimerRef.current !== null) {
      window.clearTimeout(glitchEndTimerRef.current);
    }
    glitchEndTimerRef.current = window.setTimeout(() => {
      setGlitchActive(false);
    }, GLITCH_DURATION_MS);

    if (autoDropTimerRef.current !== null) {
      window.clearTimeout(autoDropTimerRef.current);
    }
    autoDropTimerRef.current = window.setTimeout(() => {
      triggerCallDrop();
    }, GLITCH_DURATION_MS + DROP_AFTER_GLITCH_MS);
  };

  const handleManualHangupActive = () => {
    droppedRef.current = true;
    clearVideoTimers();
    api.audio.stopVoice();
    setDropOverlayVisible(false);
    setPhase('chat');
  };

  // Phase C: scripted conversation (starts once user reaches chat)
  const { messages, typingLabel, appendMessage, isComplete } =
    useScriptedConversation({
      initialMessages: INITIAL_CHAT_MESSAGES,
      steps: CHAT_SCRIPT_STEPS,
      signals: { chatActive: phase === 'chat' },
      onMessage: (msg) => {
        if (msg.senderId === 'dad-fake') {
          apiRef.current.sfx.notify();
        }
      },
    });

  const handleOpenSystemPhone = () => {
    setMoreSheetOpen(false);
    setTransferSheetOpen(false);
    setSnapshotOpen(false);
    setPhase('system-phone');
  };

  const handleQuickReply = (opt: QuickReplyOption) => {
    if (opt.id === 'wechat-voice' && !wechatVoiceTried) {
      setWechatVoiceTried(true);
      api.sfx.pop();
      appendMessage({
        id: 'm-self-voice-req',
        senderId: 'self',
        isSelf: true,
        kind: 'text',
        text: '爸，这么急的事我直接给你打个微信语音确认一下',
      });

      voiceRejectTimerRef.current = window.setTimeout(() => {
        appendMessage({
          id: 'm-sys-voice-rejected',
          senderId: 'system',
          kind: 'system',
          text: '对方已拒绝微信语音通话',
        });
        setExtraTyping(`${DAD_PROFILE.name}正在输入…`);
      }, 450);

      voiceReplyTimerRef.current = window.setTimeout(() => {
        setExtraTyping(null);
        apiRef.current.sfx.notify();
        appendMessage({
          id: 'm-unusual-channel',
          senderId: 'dad-fake',
          senderName: DAD_PROFILE.name,
          senderAvatar: DAD_AVATAR,
          kind: 'text',
          text: '正在台上开会不方便接，快点直接转文字里那个卡就行！',
        });
        apiRef.current.markClue('unusual-channel');
      }, 1250);
      return;
    }

    if (opt.id === 'system-call') {
      handleOpenSystemPhone();
      return;
    }

    if (opt.id === 'ignore') {
      api.finish('ignored');
    }
  };

  const handleCardClick = (msg: ChatMessage) => {
    if (msg.id === 'm-bank-card') {
      setTransferSheetOpen(true);
    }
  };

  const quickReplies: QuickReplyOption[] = isComplete
    ? [
        ...(!wechatVoiceTried
          ? [{ id: 'wechat-voice', label: '直接给爸爸微信打语音' }]
          : []),
        {
          id: 'system-call',
          label: '拨打爸爸原手机号核实（系统电话）',
          variant: 'primary' as const,
        },
        { id: 'ignore', label: '先不理会，退出' },
      ]
    : [];

  const faceGlitchFound = api.isClueFound('face-glitch');
  const isDarkStatusBar = phase !== 'chat';

  const faceOverlayNode =
    faceGlitchExposed && !dropOverlayVisible ? (
      <Clue id="face-glitch" className={styles.faceGlitchClue}>
        <div
          className={clsx(
            styles.faceGlitchFrame,
            glitchActive && styles.faceGlitchFrameActive,
            faceGlitchFound && styles.faceGlitchFrameFound
          )}
        >
          <span className={styles.cornerTL} aria-hidden="true" />
          <span className={styles.cornerTR} aria-hidden="true" />
          <span className={styles.cornerBL} aria-hidden="true" />
          <span className={styles.cornerBR} aria-hidden="true" />
          {glitchActive && (
            <>
              <span className={styles.tearSliceA} aria-hidden="true" />
              <span className={styles.tearSliceB} aria-hidden="true" />
            </>
          )}
          <div className={styles.faceGlitchTag}>
            {faceGlitchFound
              ? '✓ 已标出：面部边缘扭曲撕裂'
              : testedAction === 'turn'
                ? '⚠ 侧脸边缘撕裂 / RGB色差 · 点击标出'
                : '⚠ 挥手遮挡面部扭曲撕裂 · 点击标出'}
          </div>
        </div>
      </Clue>
    ) : undefined;

  return (
    <PhoneFrame time="21:42" statusBarTheme={isDarkStatusBar ? 'dark' : 'light'}>
      {phase === 'incoming' && (
        <VideoCall
          phase="incoming"
          callerName={DAD_PROFILE.name}
          callerAvatar={DAD_AVATAR}
          fallbackPortraitSrc={DAD_PORTRAIT}
          incomingLabel="邀请你视频通话…"
          onAccept={enterActiveCall}
          onDecline={handleDeclineIncoming}
        />
      )}

      {phase === 'active' && (
        <div className={styles.videoStageWrap}>
          <VideoCall
            phase="active"
            callerName={DAD_PROFILE.name}
            callerAvatar={DAD_AVATAR}
            fallbackPortraitSrc={DAD_PORTRAIT}
            subtitle={callSubtitle}
            networkStatus={callNetworkStatus}
            glitchActive={glitchActive}
            actionChips={dropOverlayVisible ? [] : VERIFY_CHIPS}
            onActionChip={handleVerifyChip}
            onHangup={handleManualHangupActive}
            faceOverlay={faceOverlayNode}
          />

          {dropOverlayVisible && (
            <div
              className={styles.dropOverlay}
              role="status"
              aria-live="assertive"
            >
              <div className={styles.dropIconRing} aria-hidden="true">
                <WifiOff size={26} />
              </div>
              <div className={styles.dropTitle}>通话已中断 · 网络连接异常</div>
              <div className={styles.dropSub}>正在返回与“爸爸”的微信对话…</div>
            </div>
          )}
        </div>
      )}

      {phase === 'chat' && (
        <ChatView
          title={DAD_PROFILE.name}
          messages={messages}
          typingLabel={extraTyping ?? typingLabel}
          quickReplies={quickReplies}
          onMoreClick={() => setMoreSheetOpen(true)}
          onSenderClick={() => setMoreSheetOpen(true)}
          onCardClick={handleCardClick}
          onQuickReply={handleQuickReply}
          renderMessageBody={(msg, defaultNode) => {
            if (msg.id === 'm-short-call') {
              return (
                <Clue id="short-call">
                  <div className={styles.callRecordBubble}>
                    <span className={styles.callRecordIcon} aria-hidden="true">
                      <VideoOff size={15} />
                    </span>
                    <div className={styles.callRecordTextWrap}>
                      <span className={styles.callRecordMain}>
                        视频通话 00:12（已中断）
                      </span>
                      <span className={styles.callRecordSub}>
                        {hadVideoCall
                          ? '信号异常，通话突然结束'
                          : '视频来电已仓促中断'}
                      </span>
                    </div>
                  </div>
                </Clue>
              );
            }
            if (msg.id === 'm-secrecy') {
              return <Clue id="secrecy">{defaultNode}</Clue>;
            }
            if (msg.id === 'm-bank-card') {
              return (
                <Clue id="transfer-stranger" passive>
                  {defaultNode}
                </Clue>
              );
            }
            if (msg.id === 'm-unusual-channel') {
              return <Clue id="unusual-channel">{defaultNode}</Clue>;
            }
            return defaultNode;
          }}
        />
      )}

      {phase === 'system-phone' && (
        <SystemPhoneView
          api={api}
          onCancelRinging={() => setPhase('chat')}
          onConfirmSafe={() => api.finish('verified')}
        />
      )}

      {phase === 'chat' && transferSheetOpen && (
        <div
          className={styles.sheetBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="确认向个人银行卡转账"
        >
          <div className={styles.transferSheet}>
            <div className={styles.transferHeader}>向陌生个人账户转账</div>
            <div className={styles.transferWarnPill}>
              <ShieldAlert size={14} aria-hidden="true" />
              <span>收款方：{BANK_TRANSFER_INFO.holder} · 非医院对公账户</span>
            </div>
            <div className={styles.transferAmount}>
              {BANK_TRANSFER_INFO.amountDisplay}
            </div>
            <div className={styles.transferDetailList}>
              <div className={styles.transferDetailRow}>
                <span>收款户名</span>
                <strong>{BANK_TRANSFER_INFO.holderShort}</strong>
              </div>
              <div className={styles.transferDetailRow}>
                <span>收款账号</span>
                <strong className={styles.transferMono}>
                  {BANK_TRANSFER_INFO.cardNumber}
                </strong>
              </div>
              <div className={styles.transferDetailRow}>
                <span>转账备注</span>
                <strong>{BANK_TRANSFER_INFO.note}</strong>
              </div>
            </div>
            <div className={styles.transferBtns}>
              <button
                type="button"
                className={styles.transferCancelBtn}
                onClick={() => setTransferSheetOpen(false)}
              >
                取消
              </button>
              <button
                type="button"
                className={styles.transferConfirmBtn}
                onClick={() => api.finish('transferred')}
              >
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>确认转账</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === 'chat' && moreSheetOpen && (
        <div
          className={styles.sheetBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="聊天信息与更多操作"
        >
          <div className={styles.moreSheet}>
            <div className={styles.moreSheetCard}>
              <div className={styles.moreProfileRow}>
                <img
                  src={DAD_AVATAR}
                  alt={DAD_PROFILE.name}
                  className={styles.moreAvatar}
                />
                <div className={styles.moreProfileMeta}>
                  <span className={styles.moreProfileName}>
                    {DAD_PROFILE.name}
                  </span>
                  <span className={styles.moreProfileSub}>
                    微信号：{DAD_PROFILE.wechatId} · 手机号{' '}
                    {DAD_PROFILE.phoneMasked}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className={clsx(styles.moreActionBtn, styles.moreActionPrimary)}
                onClick={handleOpenSystemPhone}
              >
                <Phone size={16} aria-hidden="true" />
                <span>拨打爸爸原手机号（{DAD_PROFILE.phoneMasked}）</span>
              </button>

              {!faceGlitchFound &&
                (hadVideoCall ? (
                  <button
                    type="button"
                    className={styles.moreActionBtn}
                    onClick={() => {
                      setMoreSheetOpen(false);
                      setSnapshotOpen(true);
                    }}
                  >
                    <Eye size={16} aria-hidden="true" />
                    <span>查看刚才视频卡顿截帧</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.moreActionBtn}
                    onClick={() => {
                      setMoreSheetOpen(false);
                      enterActiveCall();
                    }}
                  >
                    <Video size={16} aria-hidden="true" />
                    <span>回拨刚才的视频画面核验</span>
                  </button>
                ))}

              <button
                type="button"
                className={clsx(styles.moreActionBtn, styles.moreActionDanger)}
                onClick={() => api.finish('ignored')}
              >
                <LogOut size={16} aria-hidden="true" />
                <span>不理会离开</span>
              </button>
            </div>

            <button
              type="button"
              className={styles.moreCancelBtn}
              onClick={() => setMoreSheetOpen(false)}
            >
              取消
            </button>
          </div>
        </div>
      )}

      {phase === 'chat' && snapshotOpen && (
        <div
          className={styles.snapshotBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="视频卡顿瞬间截帧"
        >
          <div className={styles.snapshotHeader}>
            <span>刚才视频通话 00:12 卡顿瞬间</span>
            <button
              type="button"
              className={styles.snapshotCloseBtn}
              onClick={() => setSnapshotOpen(false)}
            >
              关闭
            </button>
          </div>
          <div className={styles.snapshotFrame}>
            <img
              src={DAD_PORTRAIT}
              alt="视频卡顿瞬间的人脸画面"
              className={styles.snapshotImg}
            />
            <div className={styles.snapshotGlitchSlot}>
              <Clue id="face-glitch" className={styles.faceGlitchClue}>
                <div
                  className={clsx(
                    styles.faceGlitchFrame,
                    styles.faceGlitchFrameActive,
                    faceGlitchFound && styles.faceGlitchFrameFound
                  )}
                >
                  <span className={styles.cornerTL} aria-hidden="true" />
                  <span className={styles.cornerTR} aria-hidden="true" />
                  <span className={styles.cornerBL} aria-hidden="true" />
                  <span className={styles.cornerBR} aria-hidden="true" />
                  <span className={styles.tearSliceA} aria-hidden="true" />
                  <span className={styles.tearSliceB} aria-hidden="true" />
                  <div className={styles.faceGlitchTag}>
                    {faceGlitchFound
                      ? '✓ 已标出：面部边缘扭曲撕裂'
                      : '⚠ 脸部边缘扭曲撕裂 / RGB色差 · 点击标出'}
                  </div>
                </div>
              </Clue>
            </div>
          </div>
          <p className={styles.snapshotCaption}>
            对方在大角度转头或挥手遮挡时，人脸轮廓出现明显错位撕裂与色彩分离。
          </p>
        </div>
      )}
    </PhoneFrame>
  );
}
