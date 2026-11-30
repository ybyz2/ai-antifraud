import { useState } from 'react';
import {
  ChevronLeft,
  Film,
  FileSignature,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Search,
  Share2,
  ShieldAlert,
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
import styles from './Level.module.css';

const M = './media/l3-parttime';
const AVATAR = `${M}/avatar-xiaoya.webp`;

type Screen = 'feed' | 'chat' | 'query' | 'trial' | 'contract';

const CLIPS = [
  { id: 'c1', label: '01 · 开头悬念字幕' },
  { id: 'c2', label: '02 · AI 口播配音' },
  { id: 'c3', label: '03 · 结尾点赞引导' },
];

const INITIAL_MSGS: ChatMessage[] = [
  { id: 's0', senderId: 'sys', kind: 'system', text: '15:23' },
  {
    id: 'm1',
    senderId: 'xiaoya',
    senderName: '小雅学姐 · 派单对接',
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
      senderName: '小雅学姐 · 派单对接',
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
      senderName: '小雅学姐 · 派单对接',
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
      senderName: '小雅学姐 · 派单对接',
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
      senderName: '小雅学姐 · 派单对接',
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
      senderName: '小雅学姐 · 派单对接',
      senderAvatar: AVATAR,
      kind: 'custom',
    },
  },
];

export default function Level3Parttime({ api }: LevelProps) {
  const [screen, setScreen] = useState<Screen>('feed');
  const [started, setStarted] = useState(false);
  const [trialDone, setTrialDone] = useState(false);
  const [placed, setPlaced] = useState<string[]>([]);
  const [lightbox, setLightbox] = useState<'license' | 'income' | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [faceScanning, setFaceScanning] = useState(false);
  const [liked, setLiked] = useState(false);
  const [askedFree, setAskedFree] = useState(false);
  const [askedLoan, setAskedLoan] = useState(false);

  const { messages, typingLabel, appendMessage } = useScriptedConversation({
    initialMessages: INITIAL_MSGS,
    steps: STEPS,
    signals: { started, trialDone },
    onMessage: (msg) => {
      api.sfx.notify();
      if (msg.id === 'm-reward') {
        api.noteSignal('bait-15');
        api.setWhisper('15 元试做费真的到账了——接下来看看她要你做什么。');
      }
    },
  });

  const handleOpenChat = () => {
    api.sfx.pop();
    setStarted(true);
    setScreen('chat');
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
        window.setTimeout(() => {
          setTrialDone(true);
          setScreen('chat');
        }, 550);
      }
    } else {
      api.sfx.fail();
    }
  };

  const askReply = (kind: 'free' | 'loan') => {
    if (kind === 'free' && askedFree) return;
    if (kind === 'loan' && askedLoan) return;
    if (kind === 'free') setAskedFree(true);
    if (kind === 'loan') setAskedLoan(true);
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
    window.setTimeout(() => {
      api.sfx.notify();
      appendMessage({
        id: `r-${kind}-${Date.now()}`,
        senderId: 'xiaoya',
        senderName: '小雅学姐 · 派单对接',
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
    <PhoneFrame time="15:22">
      {screen === 'feed' && (
        <div className={styles.feed}>
          <header className={styles.feedHead}>
            <div className={styles.feedAuthor}>
              <button
                type="button"
                className={styles.xhsBackBtn}
                onClick={() => api.finish('walked')}
                aria-label="返回"
              >
                <ChevronLeft size={21} />
              </button>
              <img src={AVATAR} alt="" className={styles.feedAvatar} />
              <span>小雅学姐 · 副业日记</span>
            </div>
            <div className={styles.xhsHeadRight}>
              <span className={styles.xhsFollowPill}>关注</span>
              <Share2 size={17} color="#333333" />
            </div>
          </header>

          <div className={styles.feedScroll}>
            <div className={styles.xhsCoverWrap}>
              <img src={`${M}/post-cover.webp`} alt="" className={styles.feedCover} />
              <span className={styles.xhsPagePill}>1/3</span>
            </div>
            <div className={styles.feedBody}>
              <h2>大学生寝室副业｜帮做 AI 口播短视频，日结 200–350</h2>
              <p>
                不用露脸、不用电脑，手机就能拼！公司直招 0 押金，新人试做 3 分钟先领 15 元红包。名额只剩 6 个，想做的直接私信我~
              </p>
              <div className={styles.feedTags}>#大学生兼职 #AI副业 #日结</div>
              <div className={styles.xhsMetaTime}>编辑于 今天 14:05 湖北</div>

              <div className={styles.comments}>
                <div className={styles.xhsCommentCount}>共 42 条评论</div>
                <div className={styles.commentItem}>
                  <strong>momo：</strong>刚做完首单 15 块秒到账了！冲冲冲
                </div>
                <div className={styles.commentItem}>
                  <strong>甜筒不加冰：</strong>已私信学姐，求带！
                </div>
              </div>
            </div>
          </div>

          <footer className={styles.feedBar}>
            <div className={styles.xhsSayPill}>说点什么…</div>
            <button
              type="button"
              className={styles.feedIconBtn}
              onClick={() => {
                api.sfx.pop();
                setLiked((v) => !v);
              }}
            >
              <Heart size={18} fill={liked ? '#ff2442' : 'none'} color={liked ? '#ff2442' : '#333333'} />
              <span>{liked ? 329 : 328}</span>
            </button>
            <span className={styles.feedIconBtn} aria-hidden="true">
              <Star size={18} color="#333333" />
              <span>196</span>
            </span>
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
            <div className={styles.barTitle}>小雅学姐 · 派单对接</div>
            <button type="button" className={styles.barBtn} onClick={() => setMenuOpen(true)}>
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
                      <span className={styles.proofBadge}>营业执照</span>
                      <strong>星耀智创传媒</strong>
                      <small>点击放大核验</small>
                    </button>
                    <button
                      type="button"
                      className={styles.proofThumb}
                      onClick={() => {
                        api.sfx.pop();
                        setLightbox('income');
                      }}
                    >
                      <span className={styles.proofBadge}>学员流水</span>
                      <strong>昨日 +¥340</strong>
                      <small>点击查看原图</small>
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
                      <span>新人首单试做 · 3 段口播拼接</span>
                    </div>
                    <div className={styles.taskSub}>
                      {trialDone ? '已完成 · 佣金 ¥15 已发零钱' : '点进去试做 10 秒，立返 ¥15'}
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
                      <span>首单试做佣金 · 实时入账</span>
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
                        <span>AI 剪辑进阶班 ¥3,980（分 12 期）· 点开看协议</span>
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
                        <strong>方案 B：缴纳派单保证金 ¥500</strong>
                        <span>私人代收 · 号称满 10 单退还</span>
                      </div>
                    </button>
                  </div>
                );
              }
              return null;
            }}
          />

          <div className={styles.chatFooter}>
            <div className={styles.chipRow}>
              {!trialDone ? (
                <button
                  type="button"
                  className={styles.chatChip}
                  onClick={() => setScreen('query')}
                >
                  查一下她发的营业执照
                </button>
              ) : (
                <>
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
                  <button
                    type="button"
                    className={styles.chatChipDanger}
                    onClick={() => api.finish('refused')}
                  >
                    不做了，举报拉黑
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {screen === 'trial' && (
        <div className={styles.subPage}>
          <header className={styles.chatBar}>
            <button type="button" className={styles.barBtn} onClick={() => setScreen('chat')}>
              <ChevronLeft size={20} />
            </button>
            <div className={styles.barTitle}>新人试做 · 时间轴拼接</div>
            <span style={{ width: 28 }} />
          </header>
          <div className={styles.trialBody}>
            <p className={styles.trialHint}>按 01 → 02 → 03 顺序点击素材放进轨道：</p>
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
            <div className={styles.barTitle}>国家企业信用信息公示查询</div>
            <span style={{ width: 28 }} />
          </header>
          <div className={styles.queryBody}>
            <div className={styles.queryInputBox}>
              <Search size={14} />
              <span>星耀智创文化传媒有限公司</span>
            </div>
            <div className={styles.queryResult}>
              <div className={styles.queryAlert}>查无此企业记录</div>
              <p>
                统一社会信用代码 <code>91420100MA4K8X992Q</code> 校验位非法；该营业执照图片系模板 P 图伪造。
              </p>
              <button
                type="button"
                className={styles.queryReportBtn}
                onClick={() => {
                  api.noteSignal('fake-license');
                  api.finish('refused');
                }}
              >
                <ShieldAlert size={15} />
                <span>实锤假执照，举报拉黑</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {screen === 'contract' && (
        <div className={styles.subPage}>
          <header className={styles.chatBar}>
            <button type="button" className={styles.barBtn} onClick={() => setScreen('chat')}>
              <ChevronLeft size={20} />
            </button>
            <div className={styles.barTitle}>电子签约 · 学员培训服务协议</div>
            <span style={{ width: 28 }} />
          </header>
          <div className={styles.contractScroll}>
            <h3>星耀智创 · 学员培训服务协议</h3>
            <p>第一条 甲方提供线上 AI 短视频剪辑录播课，课程总价人民币 3,980 元。</p>
            <p>第三条 乙方选择“先学后付”，分 12 期还款，每期 ¥332。</p>
            <div className={styles.finePrint}>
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
              <span>我已阅读并同意签署分期协议（需刷脸授信）</span>
            </label>
          </div>
          <div className={styles.contractFoot}>
            <button
              type="button"
              className={styles.sheetCancelBtn}
              onClick={() => setScreen('chat')}
            >
              不签，返回
            </button>
            <button
              type="button"
              className={styles.signBtn}
              disabled={!agreed || faceScanning}
              onClick={() => {
                setFaceScanning(true);
                window.setTimeout(() => api.finish('loan'), 1000);
              }}
            >
              {faceScanning ? '正在刷脸授信…' : '刷脸提交分期'}
            </button>
          </div>
        </div>
      )}

      {lightbox && (
        <div className={styles.modalBg} onClick={() => setLightbox(null)}>
          <div className={styles.lightCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.lightHead}>
              <strong>{lightbox === 'license' ? '营业执照原图' : '学员昨日收益截图'}</strong>
              <button type="button" onClick={() => setLightbox(null)}>
                <X size={15} />
              </button>
            </div>
            {lightbox === 'license' ? (
              <div className={styles.docMock}>
                <div className={styles.docStamp}>营业执照（副本）</div>
                <div>名称：星耀智创文化传媒有限公司</div>
                <div>信用代码：91420100MA4K8X992Q</div>
                <div>法定代表人：张某 · 注册资本 500 万元</div>
                <button
                  type="button"
                  className={styles.verifyBtn}
                  onClick={() => {
                    api.noteSignal('fake-license');
                    setLightbox(null);
                    setScreen('query');
                  }}
                >
                  <Search size={14} />
                  <span>去企业信用信息系统查真伪</span>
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
                    <span className={styles.wxFakeNum}>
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
            <button
              type="button"
              onClick={() => {
                api.noteSignal('fake-license');
                setMenuOpen(false);
                setScreen('query');
              }}
            >
              查询企业信用真伪
            </button>
            <button
              type="button"
              className={styles.sheetDanger}
              onClick={() => api.finish('refused')}
            >
              举报并拉黑该账号
            </button>
            <button type="button" onClick={() => api.finish('walked')}>
              不理会，退出私信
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
            <div className={styles.payTitle}>缴纳派单保证金</div>
            <div className={styles.payAmount}>¥ 500.00</div>
            <div className={styles.paySub}>收款方：*丽（个人微信号代收）</div>
            <div className={styles.payBtns}>
              <button
                type="button"
                className={styles.sheetCancelBtn}
                onClick={() => setDepositOpen(false)}
              >
                先不交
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
