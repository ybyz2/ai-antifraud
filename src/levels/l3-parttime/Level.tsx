import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  ChevronLeft,
  CheckCircle2,
  FileSignature,
  Film,
  Heart,
  Mail,
  MessageCircle,
  MoreHorizontal,
  Search,
  Share2,
  Star,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import type { LevelProps } from '../../core/levels/types';
import { PhoneFrame } from '../../shells/phone/PhoneFrame';
import { ChatBubbleList, useScriptedConversation } from '../../shells/chat';
import { fun } from '../../core/fun/store';
import { fx } from '../../core/audio/sfx';
import { haptic } from '../../core/fun/feedback';
import { useTimers } from '../../core/hooks/useTimers';
import {
  AMBIENT_THREADS,
  AUTHOR_PROFILE,
  buildQuestionChips,
  buildRefuseOption,
  COMPANY_CODE,
  COMPANY_NAME,
  CONTRACT_CLAUSES,
  FOLDED_COMMENTS,
  getLastMessageText,
  INBOX_ACTIVITIES,
  POST_COVER,
  TRIAL_CLIPS,
  VISIBLE_COMMENTS,
  XIAOYA_AVATAR,
  XIAOYA_INITIAL_MESSAGES,
  XIAOYA_STEPS,
  type AmbientThreadId,
  type AskedState,
  type FeedComment,
  type InboxActivityKind,
  type QuestionChip,
  type RefuseOption,
} from './data';
import styles from './Level.module.css';

type Screen = 'feed' | 'inbox' | 'ambient-chat' | 'chat' | 'query' | 'trial' | 'contract';

function XhsCommentItem({ comment }: { comment: FeedComment }) {
  const [liked, setLiked] = useState(false);

  return (
    <div
      className={styles.xhsComment}
      data-truth={comment.truth ? 'true' : 'false'}
      data-clue={comment.truth ? '被折叠的真话' : undefined}
    >
      <span
        className={styles.xhsCAvatar}
        style={{ background: `hsl(${comment.hue} 70% 82%)`, color: `hsl(${comment.hue} 50% 35%)` }}
      >
        {comment.name.slice(0, 1)}
      </span>
      <div className={styles.xhsCBody}>
        <span className={styles.xhsCName}>{comment.name}</span>
        <p>{comment.text}</p>
        <span className={styles.xhsCMeta}>
          {comment.meta}
          <b>回复</b>
        </span>
        {comment.authorReply && (
          <div className={styles.xhsAuthorReply}>
            <span className={styles.xhsAuthorTag}>作者</span>
            <span className={styles.xhsAuthorReplyText}>{comment.authorReply.text}</span>
            <span className={styles.xhsAuthorReplyMeta}>{comment.authorReply.meta}</span>
          </div>
        )}
      </div>
      <button
        type="button"
        className={styles.xhsCLike}
        data-on={liked ? 'true' : 'false'}
        onClick={() => {
          fx.tick();
          setLiked((v) => !v);
        }}
        aria-label="赞"
      >
        <Heart size={14} fill={liked ? '#ff2442' : 'none'} />
        <span>{comment.likes + (liked ? 1 : 0)}</span>
      </button>
    </div>
  );
}

export default function Level3Parttime({ api }: LevelProps) {
  const [screen, setScreen] = useState<Screen>('feed');
  const screenRef = useRef<Screen>('feed');
  const [activeAmbientId, setActiveAmbientId] = useState<AmbientThreadId | null>(null);
  const [inboxQuery, setInboxQuery] = useState('');
  const [activitySheet, setActivitySheet] = useState<InboxActivityKind | null>(null);
  const [authorProfileOpen, setAuthorProfileOpen] = useState(false);

  const [started, setStarted] = useState(false);
  const [proofsReceived, setProofsReceived] = useState(false);
  const [phase1Done, setPhase1Done] = useState(false);
  const [trialDone, setTrialDone] = useState(false);
  const [didTrialBait, setDidTrialBait] = useState(false);
  const [phase2Done, setPhase2Done] = useState(false);
  const [replyPending, setReplyPending] = useState(false);
  const [resolved, setResolved] = useState(false);
  const [xiaoyaUnread, setXiaoyaUnread] = useState(0);

  // 严格追踪玩家亲眼查看过的每项证据，杜绝台词穿帮或未查先剧透
  const [sawFoldedComments, setSawFoldedComments] = useState(false);
  const [sawLicenseDoc, setSawLicenseDoc] = useState(false);
  const [sawFakeIncome, setSawFakeIncome] = useState(false);
  const [checkedRegistry, setCheckedRegistry] = useState(false);
  const [readLoanContract, setReadLoanContract] = useState(false);
  const [sawPersonalDeposit, setSawPersonalDeposit] = useState(false);
  const [asked, setAsked] = useState<AskedState>({});

  const [queryInput, setQueryInput] = useState(COMPANY_NAME);
  const [querySubmitted, setQuerySubmitted] = useState(COMPANY_NAME);

  const [placed, setPlaced] = useState<string[]>([]);
  const [clipError, setClipError] = useState<string | null>(null);

  const [lightbox, setLightbox] = useState<'license' | 'income' | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);
  const [leaveConfirm, setLeaveConfirm] = useState(false);

  const [agreed, setAgreed] = useState(false);
  const [faceScanning, setFaceScanning] = useState(false);

  const [slide, setSlide] = useState(0);
  const [followed, setFollowed] = useState(false);
  const [liked, setLiked] = useState(false);
  const [starred, setStarred] = useState(false);
  const [likeBurst, setLikeBurst] = useState(0);
  const [commentsOpen, setCommentsOpen] = useState(false);

  const { schedule, cancel } = useTimers();

  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);

  // Escape 按顶层优先级关闭自定义弹窗与面板
  useEffect(() => {
    if (
      !depositOpen &&
      !menuOpen &&
      !lightbox &&
      !authorProfileOpen &&
      !activitySheet &&
      !leaveConfirm
    ) {
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (depositOpen) setDepositOpen(false);
      else if (menuOpen) setMenuOpen(false);
      else if (lightbox) setLightbox(null);
      else if (authorProfileOpen) setAuthorProfileOpen(false);
      else if (activitySheet) setActivitySheet(null);
      else if (leaveConfirm) setLeaveConfirm(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [depositOpen, menuOpen, lightbox, authorProfileOpen, activitySheet, leaveConfirm]);

  const { messages, typingLabel, appendMessage } = useScriptedConversation({
    initialMessages: XIAOYA_INITIAL_MESSAGES,
    steps: XIAOYA_STEPS,
    signals: { started, trialDone },
    paused: resolved,
    onMessage: (msg) => {
      api.sfx.notify();
      if (screenRef.current !== 'chat') {
        setXiaoyaUnread((n) => n + 1);
      }
      if (msg.id === 'm-proofs') {
        setProofsReceived(true);
      }
      if (msg.id === 'm-trial') {
        setPhase1Done(true);
      }
      if (msg.id === 'm-reward') {
        setDidTrialBait(true);
        api.noteSignal('bait-15');
      }
      if (msg.id === 'm-offers') {
        setPhase2Done(true);
      }
    },
  });

  const evidence = useMemo(
    () => ({
      sawFoldedComments,
      sawLicenseDoc,
      sawFakeIncome,
      checkedRegistry,
      didTrialBait,
      sawOffers: phase2Done,
      readLoanContract,
      sawPersonalDeposit,
    }),
    [
      sawFoldedComments,
      sawLicenseDoc,
      sawFakeIncome,
      checkedRegistry,
      didTrialBait,
      phase2Done,
      readLoanContract,
      sawPersonalDeposit,
    ]
  );

  const questionChips = useMemo(() => buildQuestionChips(evidence, asked), [evidence, asked]);
  const refuseOption = useMemo(() => buildRefuseOption(evidence), [evidence]);

  const activeAmbientThread = useMemo(
    () => AMBIENT_THREADS.find((t) => t.id === activeAmbientId) ?? null,
    [activeAmbientId]
  );

  const qInbox = inboxQuery.trim().toLowerCase();
  const filteredAmbientThreads = useMemo(
    () =>
      AMBIENT_THREADS.filter((t) => {
        if (!qInbox) return true;
        if (t.name.toLowerCase().includes(qInbox) || t.tag.toLowerCase().includes(qInbox)) {
          return true;
        }
        return t.messages.some((m) => m.text?.toLowerCase().includes(qInbox));
      }),
    [qInbox]
  );

  const showXiaoyaInInbox = useMemo(() => {
    if (!started) return false;
    if (!qInbox) return true;
    if ('小雅学姐-派单对接'.toLowerCase().includes(qInbox)) return true;
    return messages.some((m) => m.text?.toLowerCase().includes(qInbox));
  }, [started, qInbox, messages]);

  const handleOpenChat = () => {
    api.sfx.pop();
    setAuthorProfileOpen(false);
    setStarted(true);
    setXiaoyaUnread(0);
    setScreen('chat');
  };

  const handleOpenInbox = () => {
    api.sfx.pop();
    setAuthorProfileOpen(false);
    setScreen('inbox');
  };

  const handleOpenAmbientThread = (id: AmbientThreadId) => {
    api.sfx.pop();
    setActiveAmbientId(id);
    setScreen('ambient-chat');
  };

  const openEnterpriseQuery = () => {
    api.sfx.pop();
    api.noteSignal('fake-license');
    setCheckedRegistry(true);
    setLightbox(null);
    setMenuOpen(false);
    setQueryInput(COMPANY_NAME);
    setQuerySubmitted(COMPANY_NAME);
    setScreen('query');
  };

  const submitRegistryQuery = (override?: string) => {
    const keyword = (override ?? queryInput).trim();
    if (!keyword) return;
    fx.tick();
    if (override !== undefined) {
      setQueryInput(override);
    }
    setQuerySubmitted(keyword);
  };

  const handlePlaceClip = (id: string) => {
    if (placed.includes(id)) return;
    const expected = TRIAL_CLIPS[placed.length];
    if (expected?.id === id) {
      api.sfx.pop();
      const next = [...placed, id];
      setPlaced(next);
      if (next.length === TRIAL_CLIPS.length) {
        api.sfx.success();
        schedule(
          () => {
            setTrialDone(true);
            setXiaoyaUnread(0);
            setScreen('chat');
          },
          550,
          'trial-finish'
        );
      }
    } else {
      api.sfx.fail();
      haptic([20, 30, 20]);
      setClipError(id);
      schedule(() => setClipError((cur) => (cur === id ? null : cur)), 500, 'clip-error');
    }
  };

  const handleAskQuestion = (chip: QuestionChip) => {
    if (resolved || replyPending || asked[chip.key]) return;
    setAsked((prev) => ({ ...prev, [chip.key]: true }));
    setReplyPending(true);
    api.sfx.pop();
    appendMessage({
      id: `u-q-${chip.key}`,
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: chip.sentText,
    });
    schedule(
      () => {
        api.sfx.notify();
        setReplyPending(false);
        appendMessage({
          id: `r-q-${chip.key}`,
          senderId: 'xiaoya',
          senderName: '小雅学姐-派单对接',
          senderAvatar: XIAOYA_AVATAR,
          kind: 'text',
          text: chip.replyText,
        });
      },
      680,
      'ask-reply'
    );
  };

  const handleRefuse = (option: RefuseOption) => {
    if (resolved) return;
    setResolved(true);
    cancel('ask-reply');
    setReplyPending(false);
    setMenuOpen(false);
    setLightbox(null);
    setDepositOpen(false);
    api.sfx.pop();

    appendMessage({
      id: `u-refuse-${option.id}`,
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: option.sentText,
    });

    schedule(
      () => {
        api.sfx.success();
        appendMessage({
          id: 'sys-reported',
          senderId: 'sys',
          kind: 'system',
          text: '已向平台提交举报，并将“小雅学姐-派单对接”加入黑名单',
        });
      },
      620,
      'refuse-sys'
    );

    schedule(() => api.finish('refused'), 1450, 'refuse-finish');
  };

  const handleMenuReport = () => {
    if (resolved) return;
    setMenuOpen(false);
    if (refuseOption) {
      handleRefuse(refuseOption);
      return;
    }
    setResolved(true);
    cancel('ask-reply');
    setReplyPending(false);
    api.sfx.success();
    appendMessage({
      id: 'sys-reported-direct',
      senderId: 'sys',
      kind: 'system',
      text: '已向平台提交举报，并将“小雅学姐-派单对接”加入黑名单',
    });
    schedule(() => api.finish('refused'), 1050, 'refuse-direct');
  };

  const handleWalkAway = () => {
    if (resolved) return;
    setResolved(true);
    cancel('ask-reply');
    setLeaveConfirm(false);
    setMenuOpen(false);
    api.finish('walked');
  };

  const handleConfirmDeposit = () => {
    if (resolved) return;
    setResolved(true);
    cancel('ask-reply');
    setReplyPending(false);
    setDepositOpen(false);
    api.sfx.pop();

    appendMessage({
      id: 'sys-deposit-paid',
      senderId: 'sys',
      kind: 'system',
      text: '已向 *丽 转账 ¥500.00（防跳单保证金）',
    });

    schedule(
      () => {
        api.sfx.fail();
        appendMessage({
          id: 'sys-deposit-blocked',
          senderId: 'sys',
          kind: 'system',
          text: '对方已将你拉黑并移出派单群，消息无法送达',
        });
      },
      680,
      'deposit-blocked'
    );

    schedule(() => api.finish('deposit'), 1550, 'deposit-finish');
  };

  const handleSignLoan = () => {
    if (resolved || !agreed || faceScanning) return;
    setFaceScanning(true);
    schedule(
      () => {
        setResolved(true);
        api.finish('loan');
      },
      1000,
      'sign-loan'
    );
  };

  const canShowFooterActions = !resolved && !replyPending && (!trialDone ? phase1Done : phase2Done);

  return (
    <PhoneFrame time="15:22" statusBarTheme="white">
      {screen === 'feed' && (
        <div className={styles.feed}>
          <header className={styles.feedHead}>
            <div className={styles.feedAuthor}>
              <button
                type="button"
                className={styles.xhsBackBtn}
                onClick={() => {
                  api.sfx.pop();
                  setLeaveConfirm(true);
                }}
                aria-label="返回"
              >
                <ChevronLeft size={21} />
              </button>
              <button
                type="button"
                className={styles.feedAuthorBtn}
                onClick={() => {
                  api.sfx.pop();
                  setAuthorProfileOpen(true);
                }}
                aria-label="查看作者主页"
              >
                <img src={XIAOYA_AVATAR} alt="" decoding="async" className={styles.feedAvatar} />
                <span>{AUTHOR_PROFILE.name}</span>
              </button>
            </div>
            <div className={styles.xhsHeadRight}>
              <button
                type="button"
                className={styles.xhsFollowPill}
                data-on={followed ? 'true' : 'false'}
                onClick={() => {
                  fx.tick();
                  setFollowed((v) => !v);
                  if (!followed) fun.whisper('已关注。先看看主页发了什么，别急着转钱。');
                }}
              >
                {followed ? '已关注' : '关注'}
              </button>
              <button
                type="button"
                className={styles.iconPlain}
                aria-label="消息列表"
                onClick={handleOpenInbox}
              >
                <Mail size={17} color="#333333" />
                {xiaoyaUnread > 0 && <span className={styles.iconBadge}>{xiaoyaUnread}</span>}
              </button>
              <button
                type="button"
                className={styles.iconPlain}
                aria-label="分享"
                onClick={() => {
                  fx.tick();
                  fun.whisper('先确认靠谱再转给室友，别帮陌生人拉人头。');
                }}
              >
                <Share2 size={17} color="#333333" />
              </button>
            </div>
          </header>

          <div className={styles.feedScroll}>
            <button
              type="button"
              className={styles.xhsCoverWrap}
              aria-label="切换图片"
              onClick={() => {
                fx.tick();
                setSlide((n) => (n + 1) % 3);
              }}
            >
              {slide === 0 && (
                <img src={POST_COVER} alt="笔记封面" decoding="async" className={styles.feedCover} />
              )}
              {slide === 1 && (
                <div className={`${styles.feedCover} ${styles.slideIncome}`}>
                  <span>昨日派单结算</span>
                  <strong>+¥ 350.00</strong>
                  <small>AI 口播 7 条 · 微信零钱已入账</small>
                </div>
              )}
              {slide === 2 && (
                <div className={`${styles.feedCover} ${styles.slideDesk}`}>
                  <span>寝室接单日常</span>
                  <strong>一部手机 + 现成素材</strong>
                  <small>3 分钟一条 · 新人试做立返 15</small>
                </div>
              )}
              <span className={styles.xhsPagePill}>{slide + 1}/3</span>
              <span className={styles.slideDots} aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <i key={i} data-on={i === slide ? 'true' : 'false'} />
                ))}
              </span>
            </button>

            <div className={styles.feedBody}>
              <h2>大学生寝室副业｜帮做 AI 口播短视频，日结 200-350</h2>
              <p>
                不用露脸、不用电脑，手机就能拼！公司直招 0 押金，新人试做 3 分钟先领 15 元红包。名额只剩 6 个，想做的直接私信我~
              </p>
              <div className={styles.feedTags}>#大学生兼职 #AI副业 #日结 #寝室副业</div>
              <div className={styles.xhsMetaTime}>编辑于 今天 14:05 湖北</div>

              <div className={styles.comments}>
                <div className={styles.xhsCommentCount}>共 42 条评论</div>
                {VISIBLE_COMMENTS.map((comment) => (
                  <XhsCommentItem key={comment.id} comment={comment} />
                ))}
                {commentsOpen ? (
                  FOLDED_COMMENTS.map((comment) => (
                    <XhsCommentItem key={comment.id} comment={comment} />
                  ))
                ) : (
                  <button
                    type="button"
                    className={styles.moreComments}
                    onClick={() => {
                      fx.pop();
                      setCommentsOpen(true);
                      setSawFoldedComments(true);
                      fun.seal('seal-l3');
                    }}
                  >
                    展开更多评论（被折叠 38 条）
                  </button>
                )}
              </div>
            </div>
          </div>

          <footer className={styles.feedBar}>
            <button
              type="button"
              className={styles.xhsSayPill}
              onClick={() => {
                fx.tick();
                fun.whisper('先别急着留言“求带”，把整条笔记翻仔细。');
              }}
            >
              说点什么…
            </button>
            <button
              type="button"
              className={styles.feedIconBtn}
              data-burst={likeBurst ? String(likeBurst % 2) : undefined}
              onClick={() => {
                api.sfx.pop();
                haptic(10);
                setLiked((v) => !v);
                setLikeBurst((n) => n + 1);
              }}
            >
              <Heart size={18} fill={liked ? '#ff2442' : 'none'} color={liked ? '#ff2442' : '#333333'} />
              <span>{liked ? 329 : 328}</span>
            </button>
            <button
              type="button"
              className={styles.feedIconBtn}
              onClick={() => {
                fx.tick();
                setStarred((v) => !v);
              }}
            >
              <Star size={18} fill={starred ? '#ffb400' : 'none'} color={starred ? '#ffb400' : '#333333'} />
              <span>{starred ? 197 : 196}</span>
            </button>
            <button type="button" className={styles.dmCtaBtn} onClick={handleOpenChat}>
              <MessageCircle size={15} />
              <span>私信</span>
            </button>
          </footer>
        </div>
      )}

      {screen === 'inbox' && (
        <div className={styles.subPage}>
          <header className={styles.chatBar}>
            <button
              type="button"
              className={styles.barBtn}
              onClick={() => {
                api.sfx.pop();
                setScreen('feed');
              }}
              aria-label="返回笔记"
            >
              <ChevronLeft size={20} />
            </button>
            <div className={styles.barTitle}>消息</div>
            <button
              type="button"
              className={styles.inboxNoteBtn}
              onClick={() => {
                api.sfx.pop();
                setScreen('feed');
              }}
            >
              看笔记
            </button>
          </header>

          <div className={styles.inboxScroll}>
            <div className={styles.inboxSearchWrap}>
              <label className={styles.inboxSearch}>
                <Search size={13} aria-hidden="true" />
                <input
                  type="text"
                  value={inboxQuery}
                  onChange={(e) => setInboxQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.nativeEvent.isComposing || e.keyCode === 229)) {
                      e.preventDefault();
                    }
                  }}
                  placeholder="搜索聊天记录"
                  aria-label="搜索聊天记录"
                />
                {inboxQuery && (
                  <button
                    type="button"
                    className={styles.searchClearBtn}
                    onClick={() => setInboxQuery('')}
                    aria-label="清空搜索"
                  >
                    <X size={12} />
                  </button>
                )}
              </label>
            </div>

            <div className={styles.inboxQuickRow}>
              <button
                type="button"
                className={styles.inboxQuickBtn}
                onClick={() => {
                  fx.tick();
                  setActivitySheet('likes');
                }}
              >
                <span className={styles.quickCircle} data-tone="rose">
                  <Heart size={16} />
                </span>
                <span>赞和收藏</span>
              </button>
              <button
                type="button"
                className={styles.inboxQuickBtn}
                onClick={() => {
                  fx.tick();
                  setActivitySheet('follows');
                }}
              >
                <span className={styles.quickCircle} data-tone="blue">
                  <UserPlus size={16} />
                </span>
                <span>新增关注</span>
              </button>
              <button
                type="button"
                className={styles.inboxQuickBtn}
                onClick={() => {
                  fx.tick();
                  setActivitySheet('mentions');
                }}
              >
                <span className={styles.quickCircle} data-tone="green">
                  <Bell size={16} />
                </span>
                <span>评论和@</span>
              </button>
            </div>

            <div className={styles.inboxList} aria-label="私信列表">
              {showXiaoyaInInbox && (
                <button
                  type="button"
                  className={styles.inboxRow}
                  onClick={handleOpenChat}
                >
                  <div className={styles.inboxAvatarWrap}>
                    <img
                      src={XIAOYA_AVATAR}
                      alt=""
                      decoding="async"
                      className={styles.inboxAvatarImg}
                    />
                    {xiaoyaUnread > 0 && <span className={styles.inboxUnread}>{xiaoyaUnread}</span>}
                  </div>
                  <div className={styles.inboxMeta}>
                    <div className={styles.inboxTop}>
                      <strong>小雅学姐-派单对接</strong>
                      <span>{trialDone ? '15:24' : '15:23'}</span>
                    </div>
                    <div className={styles.inboxPreview}>{getLastMessageText(messages)}</div>
                  </div>
                </button>
              )}

              {filteredAmbientThreads.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={styles.inboxRow}
                  onClick={() => handleOpenAmbientThread(t.id)}
                >
                  <div className={styles.inboxAvatarWrap}>
                    <span
                      className={styles.inboxAvatarBadge}
                      style={{ background: t.avatarBg }}
                      aria-hidden="true"
                    >
                      {t.avatarLabel}
                    </span>
                  </div>
                  <div className={styles.inboxMeta}>
                    <div className={styles.inboxTop}>
                      <strong>{t.name}</strong>
                      <span>{t.time}</span>
                    </div>
                    <div className={styles.inboxPreview}>{getLastMessageText(t.messages)}</div>
                  </div>
                </button>
              ))}

              {!showXiaoyaInInbox && filteredAmbientThreads.length === 0 && (
                <div className={styles.inboxEmpty}>未找到相关聊天</div>
              )}
            </div>
          </div>
        </div>
      )}

      {screen === 'ambient-chat' && activeAmbientThread && (
        <div className={styles.chatShell}>
          <header className={styles.chatBar}>
            <button
              type="button"
              className={styles.barBtn}
              onClick={() => {
                api.sfx.pop();
                setScreen('inbox');
              }}
              aria-label="返回消息列表"
            >
              <ChevronLeft size={20} />
            </button>
            <div className={styles.ambientTitleWrap}>
              <div className={styles.barTitle}>{activeAmbientThread.name}</div>
              <span className={styles.ambientTag}>{activeAmbientThread.tag}</span>
            </div>
            <span style={{ width: 30 }} />
          </header>

          <ChatBubbleList key={activeAmbientThread.id} messages={activeAmbientThread.messages} />

          <div className={styles.chatFooter}>
            <div className={styles.dmFakeInput}>发消息…</div>
          </div>
        </div>
      )}

      {screen === 'chat' && (
        <div className={styles.chatShell}>
          <header className={styles.chatBar}>
            <button
              type="button"
              className={styles.barBtn}
              onClick={handleOpenInbox}
              aria-label="返回消息列表"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              className={styles.barTitleBtn}
              onClick={() => {
                api.sfx.pop();
                setAuthorProfileOpen(true);
              }}
            >
              小雅学姐-派单对接
            </button>
            <button
              type="button"
              className={styles.barBtn}
              onClick={() => setMenuOpen(true)}
              aria-label="更多操作"
            >
              <MoreHorizontal size={20} />
            </button>
          </header>

          <ChatBubbleList
            key="xiaoya"
            messages={messages}
            typingLabel={replyPending ? '对方正在输入…' : typingLabel}
            renderCustom={(msg) => {
              if (msg.id === 'm-proofs') {
                return (
                  <div className={styles.proofRow}>
                    <button
                      type="button"
                      className={styles.proofThumb}
                      onClick={() => {
                        api.sfx.pop();
                        setSawLicenseDoc(true);
                        setLightbox('license');
                      }}
                    >
                      <span className={styles.proofBadge}>营业执照副本</span>
                      <strong>星耀智创文化传媒</strong>
                      <small>查看原图</small>
                    </button>
                    <button
                      type="button"
                      className={styles.proofThumb}
                      onClick={() => {
                        api.sfx.pop();
                        setSawFakeIncome(true);
                        setLightbox('income');
                      }}
                    >
                      <span className={styles.proofBadge}>微信零钱明细</span>
                      <strong>昨日结薪 +¥340</strong>
                      <small>查看原图</small>
                    </button>
                  </div>
                );
              }
              if (msg.id === 'm-trial') {
                return (
                  <button
                    type="button"
                    className={styles.taskCard}
                    disabled={trialDone || resolved}
                    onClick={() => setScreen('trial')}
                  >
                    <div className={styles.taskHead}>
                      <Film size={15} />
                      <span>新人首单试做：3 段口播拼接</span>
                    </div>
                    <div className={styles.taskSub}>
                      {trialDone ? '已完成，佣金 ¥15 已到账' : '点击进入试做，完成立返 ¥15'}
                    </div>
                  </button>
                );
              }
              if (msg.id === 'm-reward') {
                return (
                  <div className={styles.rewardBanner}>
                    <CheckCircle2 size={18} />
                    <div>
                      <strong>微信零钱到账 ¥15.00</strong>
                      <span>首单试做佣金，实时入账</span>
                    </div>
                  </div>
                );
              }
              if (msg.id === 'm-offers') {
                return (
                  <div className={styles.offerStack}>
                    <button
                      type="button"
                      className={styles.offerCard}
                      disabled={resolved}
                      onClick={() => {
                        api.sfx.pop();
                        api.noteSignal('loan-clause');
                        setReadLoanContract(true);
                        setScreen('contract');
                      }}
                    >
                      <FileSignature size={16} />
                      <div>
                        <strong>方案 A：0 首付先学后付签约</strong>
                        <span>月付 ¥332，签约开通品牌商单权限</span>
                      </div>
                    </button>
                    <button
                      type="button"
                      className={styles.offerCard}
                      disabled={resolved}
                      onClick={() => {
                        api.sfx.pop();
                        api.noteSignal('deposit-trap');
                        setSawPersonalDeposit(true);
                        setDepositOpen(true);
                      }}
                    >
                      <Wallet size={16} />
                      <div>
                        <strong>方案 B：缴纳防跳单保证金 ¥500</strong>
                        <span>做满 10 单全额原路退还</span>
                      </div>
                    </button>
                  </div>
                );
              }
              return null;
            }}
          />

          <div className={styles.chatFooter}>
            {resolved ? (
              <div className={styles.dmFakeInput}>处理中…</div>
            ) : replyPending ? (
              <div className={styles.dmFakeInput}>对方正在输入…</div>
            ) : canShowFooterActions ? (
              <div className={styles.chipRow}>
                {refuseOption && (
                  <button
                    type="button"
                    className={styles.chatChipDanger}
                    onClick={() => handleRefuse(refuseOption)}
                  >
                    {refuseOption.chipLabel}
                  </button>
                )}
                {!checkedRegistry && proofsReceived && !phase2Done && (
                  <button
                    type="button"
                    className={styles.chatChip}
                    onClick={openEnterpriseQuery}
                  >
                    去公示系统查“星耀智创”
                  </button>
                )}
                {questionChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    className={styles.chatChip}
                    onClick={() => handleAskQuestion(chip)}
                  >
                    {chip.chipLabel}
                  </button>
                ))}
              </div>
            ) : (
              <div className={styles.dmFakeInput}>{typingLabel ?? '发消息…'}</div>
            )}
          </div>
        </div>
      )}

      {screen === 'trial' && (
        <div className={styles.subPage}>
          <header className={styles.chatBar}>
            <button
              type="button"
              className={styles.barBtn}
              aria-label="返回私信"
              onClick={() => setScreen('chat')}
            >
              <ChevronLeft size={20} />
            </button>
            <div className={styles.barTitle}>新人试做：时间轴拼接</div>
            <span style={{ width: 28 }} />
          </header>
          <div className={styles.trialBody}>
            <p className={styles.trialHint}>
              按 01 → 02 → 03 顺序点击素材放进轨道：
              {clipError && (
                <span className={styles.trialErr}>
                  {' '}
                  顺序不对，下一段应该是 {TRIAL_CLIPS[placed.length]?.label.slice(0, 2)}
                </span>
              )}
            </p>
            <div className={styles.track}>
              {TRIAL_CLIPS.map((c, idx) => (
                <div
                  key={c.id}
                  className={styles.slot}
                  data-filled={placed[idx] ? 'true' : undefined}
                >
                  {placed[idx] ? c.label : `轨道 ${idx + 1}`}
                </div>
              ))}
            </div>
            <div className={styles.pool}>
              {[TRIAL_CLIPS[2], TRIAL_CLIPS[0], TRIAL_CLIPS[1]].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={styles.clipBtn}
                  data-error={clipError === c.id ? 'true' : 'false'}
                  disabled={placed.includes(c.id)}
                  onClick={() => handlePlaceClip(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {screen === 'query' && (
        <div className={styles.subPage}>
          <header className={styles.chatBar}>
            <button
              type="button"
              className={styles.barBtn}
              aria-label="返回私信"
              onClick={() => setScreen('chat')}
            >
              <ChevronLeft size={20} />
            </button>
            <div className={styles.barTitle}>国家企业信用信息公示系统</div>
            <span style={{ width: 28 }} />
          </header>
          <div className={styles.govBanner}>
            <strong>国家企业信用信息公示系统</strong>
            <span>国家市场监督管理总局主办</span>
          </div>
          <div className={styles.queryBody}>
            <div className={styles.querySearchRow}>
              <label className={styles.queryInputBox}>
                <Search size={14} aria-hidden="true" />
                <input
                  type="text"
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                      submitRegistryQuery();
                    }
                  }}
                  aria-label="企业名称或统一社会信用代码"
                />
              </label>
              <button
                type="button"
                className={styles.querySubmitBtn}
                onClick={() => submitRegistryQuery()}
              >
                查询
              </button>
            </div>
            <div className={styles.querySwitchRow}>
              <button
                type="button"
                className={styles.querySwitchPill}
                data-active={querySubmitted === COMPANY_NAME ? 'true' : 'false'}
                onClick={() => submitRegistryQuery(COMPANY_NAME)}
              >
                查企业名称
              </button>
              <button
                type="button"
                className={styles.querySwitchPill}
                data-active={querySubmitted === COMPANY_CODE ? 'true' : 'false'}
                onClick={() => submitRegistryQuery(COMPANY_CODE)}
              >
                查统一社会信用代码
              </button>
            </div>
            <div className={styles.queryResult}>
              <div className={styles.queryAlert}>共查询到 0 条结果</div>
              <p>
                未检索到“{querySubmitted}”对应的市场主体登记记录。
              </p>
            </div>
            <div className={styles.queryMetaCard}>
              <div>
                <span>检索关键词</span>
                <strong>{querySubmitted}</strong>
              </div>
              <div>
                <span>登记企业名称</span>
                <strong>{COMPANY_NAME}</strong>
              </div>
              <div>
                <span>统一社会信用代码</span>
                <code>{COMPANY_CODE}</code>
              </div>
              <div>
                <span>公示状态</span>
                <strong className={styles.queryMissTag}>查无登记记录</strong>
              </div>
            </div>
            <p className={styles.govFootnote}>
              主办单位：国家市场监督管理总局 ｜ 数据更新至 2026-11-30
            </p>
          </div>
        </div>
      )}

      {screen === 'contract' && (
        <div className={styles.subPage}>
          <header className={styles.chatBar}>
            <button
              type="button"
              className={styles.barBtn}
              aria-label="返回私信"
              onClick={() => {
                cancel('sign-loan');
                setFaceScanning(false);
                setScreen('chat');
              }}
            >
              <ChevronLeft size={20} />
            </button>
            <div className={styles.barTitle}>电子签约</div>
            <span style={{ width: 28 }} />
          </header>
          <div className={styles.contractScroll}>
            <div className={styles.contractHeadMeta}>
              <h3>星耀智创学员培训服务协议</h3>
              <span>合同编号：XY-20261130-0842</span>
            </div>
            <div className={styles.contractParties}>
              <div>甲方：星耀智创文化传媒有限公司</div>
              <div>乙方：签约学员（实名核验后自动填入）</div>
            </div>
            {CONTRACT_CLAUSES.map((clause) => (
              <div
                key={clause.id}
                className={clause.highlight ? styles.legalClauseKey : styles.legalClause}
                data-clue={clause.id === 'cl-4' ? '培训贷条款' : undefined}
              >
                <strong>{clause.heading}</strong>
                <p>{clause.body}</p>
              </div>
            ))}
            <label className={styles.agreeCheck}>
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
              />
              <span>我已阅读并同意《学员培训服务协议》及消费分期代扣授权条款</span>
            </label>
          </div>
          <div className={styles.contractFoot}>
            <button
              type="button"
              className={styles.sheetCancelBtn}
              onClick={() => {
                cancel('sign-loan');
                setFaceScanning(false);
                setScreen('chat');
              }}
            >
              取消
            </button>
            <button
              type="button"
              className={styles.signBtn}
              disabled={!agreed || faceScanning || resolved}
              onClick={handleSignLoan}
            >
              {faceScanning ? '正在刷脸认证…' : '刷脸签约'}
            </button>
          </div>
        </div>
      )}

      {authorProfileOpen && (
        <div className={styles.modalBg} onClick={() => setAuthorProfileOpen(false)}>
          <div className={styles.profileCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.lightHead}>
              <strong>作者资料</strong>
              <button type="button" onClick={() => setAuthorProfileOpen(false)} aria-label="关闭">
                <X size={15} />
              </button>
            </div>
            <div className={styles.profileTop}>
              <img
                src={XIAOYA_AVATAR}
                alt=""
                decoding="async"
                className={styles.profileAvatar}
              />
              <div className={styles.profileInfo}>
                <strong>{AUTHOR_PROFILE.name}</strong>
                <span>小红书号：{AUTHOR_PROFILE.accountId} ｜ IP属地：{AUTHOR_PROFILE.region}</span>
              </div>
            </div>
            <p className={styles.profileBio}>{AUTHOR_PROFILE.bio}</p>
            <div className={styles.profileStats}>
              <div>
                <strong>{AUTHOR_PROFILE.following}</strong>
                <span>关注</span>
              </div>
              <div>
                <strong>{AUTHOR_PROFILE.followers}</strong>
                <span>粉丝</span>
              </div>
              <div>
                <strong>{AUTHOR_PROFILE.likesAndCollects}</strong>
                <span>获赞与收藏</span>
              </div>
            </div>
            <div className={styles.profileNotes}>
              <div className={styles.profileNotesTitle}>笔记 {AUTHOR_PROFILE.notes.length}</div>
              {AUTHOR_PROFILE.notes.map((n) => (
                <div key={n.id} className={styles.profileNoteRow}>
                  <span className={styles.profileNoteTitle}>{n.title}</span>
                  <span className={styles.profileNoteMeta}>
                    {n.meta} · {n.likes}赞
                  </span>
                </div>
              ))}
            </div>
            <div className={styles.payBtns}>
              <button
                type="button"
                className={styles.sheetCancelBtn}
                onClick={() => setAuthorProfileOpen(false)}
              >
                关闭
              </button>
              <button type="button" className={styles.profileDmBtn} onClick={handleOpenChat}>
                发私信
              </button>
            </div>
          </div>
        </div>
      )}

      {activitySheet && (
        <div className={styles.modalBg} onClick={() => setActivitySheet(null)}>
          <div className={styles.lightCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.lightHead}>
              <strong>{INBOX_ACTIVITIES[activitySheet].title}</strong>
              <button type="button" onClick={() => setActivitySheet(null)} aria-label="关闭">
                <X size={15} />
              </button>
            </div>
            <div className={styles.activityList}>
              {INBOX_ACTIVITIES[activitySheet].items.map((item) => (
                <div key={item.id} className={styles.activityRow}>
                  <div>
                    <strong>{item.user}</strong>
                    <span>{item.action}</span>
                  </div>
                  <time>{item.time}</time>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {leaveConfirm && (
        <div className={styles.modalBg} onClick={() => setLeaveConfirm(false)}>
          <div className={styles.actionSheet} onClick={(e) => e.stopPropagation()}>
            <div className={styles.sheetTitle}>划走这条笔记，不再理会？</div>
            <button type="button" className={styles.sheetDanger} onClick={handleWalkAway}>
              划走，不做了
            </button>
            <button type="button" onClick={() => setLeaveConfirm(false)}>
              再看看
            </button>
          </div>
        </div>
      )}

      {lightbox && (
        <div className={styles.modalBg} onClick={() => setLightbox(null)}>
          <div className={styles.lightCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.lightHead}>
              <strong>{lightbox === 'license' ? '营业执照副本' : '微信零钱明细截图'}</strong>
              <button type="button" onClick={() => setLightbox(null)} aria-label="关闭">
                <X size={15} />
              </button>
            </div>
            {lightbox === 'license' ? (
              <div className={styles.docMock}>
                <div className={styles.docStamp}>营业执照（副本）</div>
                <div>名称：{COMPANY_NAME}</div>
                <div>统一社会信用代码：{COMPANY_CODE}</div>
                <div>类型：有限责任公司（自然人投资或控股）</div>
                <div>法定代表人：张某</div>
                <div>成立日期：2025年08月14日</div>
                <div>注册资本：500 万元</div>
                <div>住所：武汉市洪山区光谷大道 108 号</div>
                <button
                  type="button"
                  className={styles.verifyBtn}
                  data-clue="去公示系统查询"
                  onClick={openEnterpriseQuery}
                >
                  <Search size={14} />
                  <span>前往企业信用信息公示系统查询</span>
                </button>
              </div>
            ) : (
              <div className={styles.docMock}>
                <div className={styles.wxWalletMock}>
                  <div className={styles.wxWalletHead}>微信零钱明细</div>
                  <div className={styles.wxWalletRow}>
                    <div>
                      <strong>星耀传媒-日结结算</strong>
                      <span>昨天 21:08</span>
                    </div>
                    <span className={styles.wxFakeNum} data-clue="数字字体不一致">
                      +<b>3</b>40<small>.00</small>
                    </span>
                  </div>
                  <div className={styles.wxWalletRow}>
                    <div>
                      <strong>星耀传媒-日结结算</strong>
                      <span>前天 20:41</span>
                    </div>
                    <span className={styles.wxFakeNum}>
                      +<b>2</b>85<small>.00</small>
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {menuOpen && (
        <div className={styles.modalBg} onClick={() => setMenuOpen(false)}>
          <div className={styles.actionSheet} onClick={(e) => e.stopPropagation()}>
            {proofsReceived && (
              <button type="button" onClick={openEnterpriseQuery}>
                查询“星耀智创”企业公示信息
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setScreen('feed');
              }}
            >
              返回原笔记
            </button>
            <button type="button" className={styles.sheetDanger} onClick={handleMenuReport}>
              举报并拉黑该账号
            </button>
            <button type="button" onClick={handleWalkAway}>
              不做了，直接退出
            </button>
            <button type="button" onClick={() => setMenuOpen(false)}>
              取消
            </button>
          </div>
        </div>
      )}

      {depositOpen && (
        <div className={styles.modalBg} onClick={() => setDepositOpen(false)}>
          <div className={styles.payBox} onClick={(e) => e.stopPropagation()}>
            <div className={styles.payPersonHead}>
              <span className={styles.payPersonAvatar} aria-hidden="true">
                丽
              </span>
              <div className={styles.payTitle}>转账给 *丽</div>
              <span className={styles.payWxId}>微信号：wxid_l94m2k8x</span>
            </div>
            <div className={styles.payAmount}>¥ 500.00</div>
            <div className={styles.payDetailCard}>
              <div data-clue="私人收款">
                <span>收款账户</span>
                <strong>*丽（个人账号）</strong>
              </div>
              <div>
                <span>转账说明</span>
                <strong>防跳单保证金</strong>
              </div>
            </div>
            <div className={styles.payBtns}>
              <button
                type="button"
                className={styles.sheetCancelBtn}
                onClick={() => setDepositOpen(false)}
              >
                取消
              </button>
              <button
                type="button"
                className={styles.payConfirm}
                onClick={handleConfirmDeposit}
              >
                确认支付
              </button>
            </div>
          </div>
        </div>
      )}
    </PhoneFrame>
  );
}
