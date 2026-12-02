import { useState, type ReactNode } from 'react';
import {
  ChevronLeft,
  Film,
  FileSignature,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Search,
  Share2,
  Star,
  Wallet,
  X,
  CheckCircle2,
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
import { useTimers } from '../../core/hooks/useTimers';
import styles from './Level.module.css';

const M = './media/l3-parttime';
const AVATAR = `${M}/avatar-xiaoya.webp`;

type Screen = 'feed' | 'chat' | 'query' | 'trial' | 'contract';

const CLIPS = [
  { id: 'c1', label: '01 开头悬念字幕' },
  { id: 'c2', label: '02 AI 口播配音' },
  { id: 'c3', label: '03 结尾点赞引导' },
];

const INITIAL_MSGS: ChatMessage[] = [
  { id: 's0', senderId: 'sys', kind: 'system', text: '15:23' },
  {
    id: 'm1',
    senderId: 'xiaoya',
    senderName: '小雅学姐-派单对接',
    senderAvatar: AVATAR,
    kind: 'text',
    text: '宝，看到你私信啦！我们是正规传媒公司，主要给品牌做 AI 短视频口播，时间自由，做一单结一单。',
  },
];

const STEPS: ScriptStep[] = [
  {
    id: 'st1',
    delayMs: 900,
    waitForSignal: 'started',
    message: {
      id: 'm-proofs',
      senderId: 'xiaoya',
      senderName: '小雅学姐-派单对接',
      senderAvatar: AVATAR,
      kind: 'custom',
    },
  },
  {
    id: 'st2',
    delayMs: 1100,
    waitForSignal: 'started',
    message: {
      id: 'm-trial',
      senderId: 'xiaoya',
      senderName: '小雅学姐-派单对接',
      senderAvatar: AVATAR,
      kind: 'custom',
    },
  },
  {
    id: 'st3',
    delayMs: 600,
    waitForSignal: 'trialDone',
    message: {
      id: 'm-reward',
      senderId: 'xiaoya',
      senderName: '小雅学姐-派单对接',
      senderAvatar: AVATAR,
      kind: 'custom',
    },
  },
  {
    id: 'st4',
    delayMs: 1000,
    waitForSignal: 'trialDone',
    typingLabel: '对方正在输入…',
    typingMs: 700,
    message: {
      id: 'm-hook',
      senderId: 'xiaoya',
      senderName: '小雅学姐-派单对接',
      senderAvatar: AVATAR,
      kind: 'text',
      text: '你上手太快了！不过 300 一单的品牌商单需要开通“高级接单权限”：你可以选 0 首付先学后付签约（每月从兼职费扣），或者先转 ¥500 防跳单押金。',
    },
  },
  {
    id: 'st5',
    delayMs: 900,
    waitForSignal: 'trialDone',
    message: {
      id: 'm-offers',
      senderId: 'xiaoya',
      senderName: '小雅学姐-派单对接',
      senderAvatar: AVATAR,
      kind: 'custom',
    },
  },
];

function XhsComment({ name, hue, likes, meta, truth, children }: { name: string; hue: number; likes: number; meta: string; truth?: boolean; children: ReactNode }) {
  const [liked, setLiked] = useState(false);
  return (
    <div className={styles.xhsComment} data-truth={truth ? 'true' : 'false'} data-clue={truth ? '被折叠的真话' : undefined}>
      <span className={styles.xhsCAvatar} style={{ background: `hsl(${hue} 70% 82%)`, color: `hsl(${hue} 50% 35%)` }}>
        {name.slice(0, 1)}
      </span>
      <div className={styles.xhsCBody}>
        <span className={styles.xhsCName}>{name}</span>
        <p>{children}</p>
        <span className={styles.xhsCMeta}>
          {meta}
          <b>回复</b>
        </span>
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
        <span>{likes + (liked ? 1 : 0)}</span>
      </button>
    </div>
  );
}

export default function Level3Parttime({ api }: LevelProps) {
  const [screen, setScreen] = useState<Screen>('feed');
  const [started, setStarted] = useState(false);
  const [trialDone, setTrialDone] = useState(false);
  const [phase1Done, setPhase1Done] = useState(false);
  const [phase2Done, setPhase2Done] = useState(false);
  const [replyPending, setReplyPending] = useState(false);
  const [licenseChecked, setLicenseChecked] = useState(false);
  const [placed, setPlaced] = useState<string[]>([]);
  const [lightbox, setLightbox] = useState<'license' | 'income' | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [faceScanning, setFaceScanning] = useState(false);
  const [liked, setLiked] = useState(false);
  const [askedFree, setAskedFree] = useState(false);
  const [askedLoan, setAskedLoan] = useState(false);
  const [slide, setSlide] = useState(0);
  const [followed, setFollowed] = useState(false);
  const [starred, setStarred] = useState(false);
  const [likeBurst, setLikeBurst] = useState(0);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [leaveConfirm, setLeaveConfirm] = useState(false);
  const [clipError, setClipError] = useState<string | null>(null);
  const { schedule, cancel } = useTimers();

  const { messages, typingLabel, appendMessage } = useScriptedConversation({
    initialMessages: INITIAL_MSGS,
    steps: STEPS,
    signals: { started, trialDone },
    onMessage: (msg) => {
      api.sfx.notify();
      if (msg.id === 'm-trial') {
        setPhase1Done(true);
      }
      if (msg.id === 'm-reward') {
        api.noteSignal('bait-15');
      }
      if (msg.id === 'm-offers') {
        setPhase2Done(true);
      }
    },
  });

  const handleOpenChat = () => {
    api.sfx.pop();
    setStarted(true);
    setScreen('chat');
  };

  const openEnterpriseQuery = () => {
    api.sfx.pop();
    api.noteSignal('fake-license');
    setLicenseChecked(true);
    setLightbox(null);
    setMenuOpen(false);
    setScreen('query');
  };

  const handlePlaceClip = (id: string) => {
    if (placed.includes(id)) return;
    const expected = CLIPS[placed.length];
    if (expected?.id === id) {
      api.sfx.pop();
      const next = [...placed, id];
      setPlaced(next);
      if (next.length === CLIPS.length) {
        api.sfx.success();
        schedule(
          () => {
            setTrialDone(true);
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

  const askReply = (kind: 'free' | 'loan') => {
    if (replyPending) return;
    if (kind === 'free' && askedFree) return;
    if (kind === 'loan' && askedLoan) return;
    if (kind === 'free') setAskedFree(true);
    if (kind === 'loan') setAskedLoan(true);
    setReplyPending(true);
    api.sfx.pop();
    const userText =
      kind === 'free'
        ? '帖子不是写着 0 押金免费做吗？'
        : '等等，这个 0 首付分期是不是网贷啊？';
    appendMessage({
      id: `u-${kind}-${Date.now()}`,
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: userText,
    });
    schedule(() => {
      api.sfx.notify();
      setReplyPending(false);
      appendMessage({
        id: `r-${kind}-${Date.now()}`,
        senderId: 'xiaoya',
        senderName: '小雅学姐-派单对接',
        senderAvatar: AVATAR,
        kind: 'text',
        text:
          kind === 'free'
            ? '试做确实免费呀！大单客户怕新人半路跑单，做满 10 单押金全退的，刚才 15 块不也秒到账了嘛~'
            : '不是网贷！就是平台信用月付，等你接两单商单就把一个月的 332 赚回来了，放心签！',
      });
    }, 650);
  };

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
              <img src={AVATAR} alt="" className={styles.feedAvatar} />
              <span>小雅学姐的副业日记</span>
            </div>
            <div className={styles.xhsHeadRight}>
              <button
                type="button"
                className={styles.xhsFollowPill}
                data-on={followed ? 'true' : 'false'}
                onClick={() => {
                  fx.tick();
                  setFollowed((v) => !v);
                  if (!followed) fun.whisper('关注了也没关系，别私信转钱就行。');
                }}
              >
                {followed ? '已关注' : '关注'}
              </button>
              <button
                type="button"
                className={styles.iconPlain}
                aria-label="分享"
                onClick={() => {
                  fx.tick();
                  fun.whisper('转发给室友之前，先想想会不会害了他。');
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
              {slide === 0 && <img src={`${M}/post-cover.webp`} alt="" className={styles.feedCover} />}
              {slide === 1 && (
                <div className={`${styles.feedCover} ${styles.slideIncome}`}>
                  <span>今日收益</span>
                  <strong>+¥ 350.00</strong>
                  <small>截图可以随手 P，你分辨得出来吗</small>
                </div>
              )}
              {slide === 2 && (
                <div className={`${styles.feedCover} ${styles.slideDesk}`}>
                  <span>寝室接单日常</span>
                  <strong>一部手机 + 三段素材</strong>
                  <small>真有这么好赚，她为什么要招你</small>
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
              <h2>大学生寝室副业｜帮做 AI 口播短视频，日结 200–350</h2>
              <p>
                不用露脸、不用电脑，手机就能拼！公司直招 0 押金，新人试做 3 分钟先领 15 元红包。名额只剩 6 个，想做的直接私信我~
              </p>
              <div className={styles.feedTags}>#大学生兼职 #AI副业 #日结</div>
              <div className={styles.xhsMetaTime}>编辑于 今天 14:05 湖北</div>

              <div className={styles.comments}>
                <div className={styles.xhsCommentCount}>共 42 条评论</div>
                <XhsComment name="momo" hue={340} likes={56} meta="2小时前 广东">
                  刚做完首单 15 块秒到账了！冲冲冲
                </XhsComment>
                <XhsComment name="甜筒不加冰" hue={30} likes={12} meta="1小时前 湖南">
                  已私信学姐，求带！
                </XhsComment>
                {commentsOpen ? (
                  <>
                    <XhsComment name="阿杰今天不熬夜" hue={200} likes={3} meta="40分钟前 湖北">
                      做完试做她让我签分期，我没签就被拉黑了……
                    </XhsComment>
                    <XhsComment name="江城反诈小助手" hue={150} likes={1} meta="10分钟前 湖北" truth>
                      典型的兼职转培训贷：先给 15 元小甜头，再让你签分期或交押金。正规兼职不收任何费用。
                    </XhsComment>
                  </>
                ) : (
                  <button
                    type="button"
                    className={styles.moreComments}
                    onClick={() => {
                      fx.pop();
                      setCommentsOpen(true);
                      fun.seal('seal-l3');
                    }}
                  >
                    展开更多评论（被折叠 40 条）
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
                fun.whisper('评论区的托会替你说好话，判断还得靠自己。');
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

      {screen === 'chat' && (
        <div className={styles.chatShell}>
          <header className={styles.chatBar}>
            <button type="button" className={styles.barBtn} onClick={() => setScreen('feed')}>
              <ChevronLeft size={20} />
            </button>
            <div className={styles.barTitle}>小雅学姐-派单对接</div>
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
            messages={messages}
            typingLabel={typingLabel}
            renderCustom={(msg) => {
              if (msg.id === 'm-proofs') {
                return (
                  <div className={styles.proofRow}>
                    <button
                      type="button"
                      className={styles.proofThumb}
                      onClick={() => {
                        api.sfx.pop();
                        setLightbox('license');
                      }}
                    >
                      <span className={styles.proofBadge}>图片</span>
                      <strong>营业执照副本</strong>
                      <small>查看原图</small>
                    </button>
                    <button
                      type="button"
                      className={styles.proofThumb}
                      onClick={() => {
                        api.sfx.pop();
                        setLightbox('income');
                      }}
                    >
                      <span className={styles.proofBadge}>图片</span>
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
                    disabled={trialDone}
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
                      onClick={() => {
                        api.noteSignal('loan-clause');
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
                      onClick={() => {
                        api.noteSignal('deposit-trap');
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
            {replyPending ? (
              <div className={styles.dmFakeInput}>对方正在输入…</div>
            ) : trialDone ? (
              phase2Done ? (
                <div className={styles.chipRow}>
                  {licenseChecked && (
                    <button
                      type="button"
                      className={styles.chatChipDanger}
                      onClick={() => api.finish('refused')}
                    >
                      企业公示查无此企，举报拉黑
                    </button>
                  )}
                  {!askedFree && (
                    <button
                      type="button"
                      className={styles.chatChip}
                      onClick={() => askReply('free')}
                    >
                      帖子不是说 0 押金吗？
                    </button>
                  )}
                  {!askedLoan && (
                    <button
                      type="button"
                      className={styles.chatChip}
                      onClick={() => askReply('loan')}
                    >
                      分期是不是网贷？
                    </button>
                  )}
                  {!licenseChecked && (
                    <button
                      type="button"
                      className={styles.chatChipDanger}
                      onClick={() => api.finish('refused')}
                    >
                      不做了，举报拉黑
                    </button>
                  )}
                </div>
              ) : (
                <div className={styles.dmFakeInput}>{typingLabel ?? '发消息…'}</div>
              )
            ) : licenseChecked || phase1Done ? (
              <div className={styles.chipRow}>
                {licenseChecked ? (
                  <button
                    type="button"
                    className={styles.chatChipDanger}
                    onClick={() => api.finish('refused')}
                  >
                    企业公示查无此企，举报拉黑
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.chatChip}
                    onClick={openEnterpriseQuery}
                  >
                    去公示系统查一下营业执照
                  </button>
                )}
              </div>
            ) : (
              <div className={styles.dmFakeInput}>发消息…</div>
            )}
          </div>
        </div>
      )}

      {screen === 'trial' && (
        <div className={styles.subPage}>
          <header className={styles.chatBar}>
            <button type="button" className={styles.barBtn} onClick={() => setScreen('chat')}>
              <ChevronLeft size={20} />
            </button>
            <div className={styles.barTitle}>新人试做：时间轴拼接</div>
            <span style={{ width: 28 }} />
          </header>
          <div className={styles.trialBody}>
            <p className={styles.trialHint}>
              按 01 → 02 → 03 顺序点击素材放进轨道：
              {clipError && <span className={styles.trialErr}> 顺序不对，下一段应该是 {CLIPS[placed.length]?.label.slice(0, 2)}</span>}
            </p>
            <div className={styles.track}>
              {CLIPS.map((c, idx) => (
                <div key={c.id} className={styles.slot} data-filled={placed[idx] ? 'true' : undefined}>
                  {placed[idx] ? c.label : `轨道 ${idx + 1}`}
                </div>
              ))}
            </div>
            <div className={styles.pool}>
              {[CLIPS[2], CLIPS[0], CLIPS[1]].map((c) => (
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
            <button type="button" className={styles.barBtn} onClick={() => setScreen('chat')}>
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
            <div className={styles.queryInputBox}>
              <Search size={14} />
              <span>星耀智创文化传媒有限公司</span>
            </div>
            <div className={styles.queryResult}>
              <div className={styles.queryAlert}>共查询到 0 条结果</div>
              <p>
                未检索到“星耀智创文化传媒有限公司”或统一社会信用代码{' '}
                <code>91420100MA4K8X992Q</code> 的企业登记信息，请核对名称与代码是否准确。
              </p>
            </div>
            <div className={styles.queryMetaCard}>
              <div>
                <span>检索企业名称</span>
                <strong>星耀智创文化传媒有限公司</strong>
              </div>
              <div>
                <span>统一社会信用代码</span>
                <code>91420100MA4K8X992Q</code>
              </div>
              <div>
                <span>公示状态</span>
                <strong className={styles.queryMissTag}>查无登记记录</strong>
              </div>
            </div>
            <p className={styles.govFootnote}>
              数据来源：全国市场监督管理部门企业信用信息数据库。如对方提供的营业执照无法在此系统检索，请谨慎核实经营主体资质。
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
            <h3>星耀智创学员培训服务协议</h3>
            <p>第一条 甲方提供线上 AI 短视频剪辑录播课，课程总价人民币 3,980 元。</p>
            <p>第三条 乙方选择“先学后付”，分 12 期还款，每期 ¥332。</p>
            <div className={styles.finePrint} data-clue="培训贷条款">
              <strong>第七条（重要声明）：</strong>本协议性质为<strong>教育培训</strong>，甲方不承诺任何兼职派单与收入保障；分期款项由第三方消费金融放款并<strong>上报个人征信</strong>，不得以未接到兼职单为由拒付。
              <br />
              <br />
              <strong>第九条（解约）：</strong>课程开通后申请解约，须按合同总额支付 <strong>30% 违约金</strong>。
            </div>
            <label className={styles.agreeCheck}>
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
              />
              <span>我已阅读并同意《学员培训服务协议》及相关授权条款</span>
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
              disabled={!agreed || faceScanning}
              onClick={() => {
                setFaceScanning(true);
                schedule(() => api.finish('loan'), 1000, 'sign-loan');
              }}
            >
              {faceScanning ? '正在刷脸认证…' : '刷脸签约'}
            </button>
          </div>
        </div>
      )}

      {leaveConfirm && (
        <div className={styles.modalBg} onClick={() => setLeaveConfirm(false)}>
          <div className={styles.actionSheet} onClick={(e) => e.stopPropagation()}>
            <div className={styles.sheetTitle}>划走这条笔记，不再理会？</div>
            <button type="button" className={styles.sheetDanger} onClick={() => api.finish('walked')}>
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
                <div>名称：星耀智创文化传媒有限公司</div>
                <div>统一社会信用代码：91420100MA4K8X992Q</div>
                <div>法定代表人：张某</div>
                <div>注册资本：500 万元</div>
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
            <button type="button" onClick={openEnterpriseQuery}>
              查询企业信用公示信息
            </button>
            <button
              type="button"
              className={styles.sheetDanger}
              onClick={() => api.finish('refused')}
            >
              举报并拉黑该账号
            </button>
            <button type="button" onClick={() => api.finish('walked')}>
              退出私信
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
            <div className={styles.payTitle}>转账给 *丽</div>
            <div className={styles.payAmount}>¥ 500.00</div>
            <div className={styles.paySub} data-clue="私人收款">
              收款方：*丽（个人账号）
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
                onClick={() => api.finish('deposit')}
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
