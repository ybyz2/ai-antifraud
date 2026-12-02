import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Gift,
  Headphones,
  MoreHorizontal,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Store,
  X,
} from 'lucide-react';
import type { LevelProps } from '../../core/levels/types';
import { PhoneFrame } from '../../shells/phone/PhoneFrame';
import { fun } from '../../core/fun/store';
import { fx } from '../../core/audio/sfx';
import { haptic } from '../../core/fun/feedback';
import { useTimers } from '../../core/hooks/useTimers';
import { useTapEgg } from '../../ui/useTapEgg';
import { VideoStage } from '../../ui/VideoStage';
import { L4_CLIPS } from '../../content/videos';
import {
  buildLiveQuestions,
  buildReportSummary,
  buildServiceQuestions,
  BUYER_QA,
  GUARANTEE_ITEMS,
  HEART_COLORS,
  INITIAL_EVIDENCE,
  LIVE_DANMAKU_POOL,
  LIVE_ENTRIES,
  MEDIA_BASE,
  PRODUCT_REVIEWS,
  PRODUCT_SPECS,
  REVIEW_TAGS,
  SERVICE_INITIAL_GREETING,
  SHOP_LICENSE,
  SHOP_METRICS,
  SHOP_OTHER_ITEMS,
  TEARDOWN_SPECS,
  type ClipId,
  type EvidenceState,
  type LiveDanmakuItem,
  type LiveQuestionOption,
  type ServiceQuestionOption,
  type SheetKind,
} from './data';
import styles from './Level.module.css';

interface Floater {
  id: number;
  x: number;
  y: number;
  hue: number;
}

interface ServiceMessage {
  id: string;
  role: 'merchant' | 'user';
  text: string;
}

type AftermathState =
  | { kind: 'reported'; title: string; detail: string; reason: string }
  | { kind: 'paid'; sku: 'std' | 'vip'; amount: string }
  | null;

const CLIPS = Object.values(L4_CLIPS);

function renderStars(count: number): string {
  return '★'.repeat(count) + '☆'.repeat(Math.max(0, 5 - count));
}

export default function Level4AiHost({ api }: LevelProps) {
  const [view, setView] = useState<'live' | 'shop'>('live');
  const [liveFeed, setLiveFeed] = useState<LiveDanmakuItem[]>(() => [...LIVE_DANMAKU_POOL.slice(0, 2)]);
  const poolIdxRef = useRef(2);
  const feedSeqRef = useRef(0);

  const [income, setIncome] = useState(42.18);
  const [selectedSku, setSelectedSku] = useState<'std' | 'vip'>('std');
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [checkout, setCheckout] = useState<'std' | 'vip' | null>(null);

  const [evidence, setEvidence] = useState<EvidenceState>(INITIAL_EVIDENCE);
  const [sayOpen, setSayOpen] = useState(false);
  const [askedLive, setAskedLive] = useState<Record<string, boolean>>({});
  const [livePending, setLivePending] = useState(false);
  const [banned, setBanned] = useState(false);

  const [serviceMsgs, setServiceMsgs] = useState<ServiceMessage[]>(() => [
    { id: 'srv-init', role: 'merchant', text: SERVICE_INITIAL_GREETING },
  ]);
  const [askedService, setAskedService] = useState<Record<string, boolean>>({});
  const [serviceTyping, setServiceTyping] = useState(false);

  const [reportReason, setReportReason] = useState<string>('');
  const [aftermath, setAftermath] = useState<AftermathState>(null);
  const [resolved, setResolved] = useState(false);
  const resolvedRef = useRef(false);

  const [hearts, setHearts] = useState<Floater[]>([]);
  const [likes, setLikes] = useState(0);
  const likesRef = useRef(0);
  const [following, setFollowing] = useState(false);
  const [teardown, setTeardown] = useState(false);
  const [clip, setClip] = useState<ClipId>('pitch');
  const [entry, setEntry] = useState(0);
  const [stock, setStock] = useState(37);
  const stockRef = useRef(37);
  const baitNotedRef = useRef(false);

  const { schedule, cancel, clearAll } = useTimers();

  const patchEvidence = useCallback((patch: Partial<EvidenceState>) => {
    setEvidence((prev) => ({ ...prev, ...patch }));
  }, []);

  const pushLiveItem = useCallback((item: Omit<LiveDanmakuItem, 'id'>) => {
    feedSeqRef.current += 1;
    const id = `live-${feedSeqRef.current}`;
    setLiveFeed((prev) => [...prev, { ...item, id }].slice(-14));
  }, []);

  const liveQuestions = useMemo(
    () => buildLiveQuestions(evidence, askedLive, stock),
    [evidence, askedLive, stock]
  );

  const serviceQuestions = useMemo(
    () => buildServiceQuestions(evidence, askedService),
    [evidence, askedService]
  );

  const reportSummary = useMemo(() => buildReportSummary(evidence), [evidence]);

  // 直播间动态节奏全部由 useTimers 托管；离开直播页或结局触发时立刻暂停清理
  useEffect(() => {
    if (view !== 'live' || resolved) {
      cancel('live-danmaku');
      cancel('live-income');
      cancel('live-entry');
      return;
    }

    const tickDanmaku = () => {
      if (resolvedRef.current) return;
      const idx = poolIdxRef.current;
      if (idx < LIVE_DANMAKU_POOL.length) {
        const nextItem = LIVE_DANMAKU_POOL[idx];
        poolIdxRef.current = idx + 1;
        if (nextItem) {
          setLiveFeed((prev) => [...prev, nextItem].slice(-14));
        }
        if (poolIdxRef.current < LIVE_DANMAKU_POOL.length) {
          schedule(tickDanmaku, 1700, 'live-danmaku');
        }
      }
    };

    const tickIncome = () => {
      if (resolvedRef.current) return;
      setIncome((v) => +(v + 0.03).toFixed(2));
      schedule(tickIncome, 1000, 'live-income');
    };

    const tickEntry = () => {
      if (resolvedRef.current) return;
      setEntry((n) => n + 1);
      const nextStock = stockRef.current > 9 ? stockRef.current - 1 : stockRef.current;
      stockRef.current = nextStock;
      setStock(nextStock);
      schedule(tickEntry, 2600, 'live-entry');
    };

    if (poolIdxRef.current < LIVE_DANMAKU_POOL.length) {
      schedule(tickDanmaku, 1600, 'live-danmaku');
    }
    schedule(tickIncome, 1000, 'live-income');
    schedule(tickEntry, 2600, 'live-entry');

    return () => {
      cancel('live-danmaku');
      cancel('live-income');
      cancel('live-entry');
    };
  }, [view, resolved, schedule, cancel]);

  // Escape 按层级关闭当前最顶层的弹窗 / 抽屉 / 拆机视图
  useEffect(() => {
    if (resolved) return;
    if (!checkout && !teardown && !sheet && !menuOpen && !sayOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (checkout) setCheckout(null);
      else if (teardown) setTeardown(false);
      else if (sheet) setSheet(null);
      else if (menuOpen) setMenuOpen(false);
      else if (sayOpen) setSayOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [resolved, checkout, teardown, sheet, menuOpen, sayOpen]);

  const spawnHeart = (e: React.MouseEvent<HTMLElement>) => {
    if (resolvedRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const id = Date.now() + Math.random();
    const x = rect.width > 0 ? ((e.clientX - rect.left) / rect.width) * 100 : 50;
    const y = rect.height > 0 ? ((e.clientY - rect.top) / rect.height) * 100 : 50;
    setHearts((prev) => [
      ...prev.slice(-24),
      { id, x, y, hue: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)] },
    ]);
    schedule(() => {
      setHearts((prev) => prev.filter((h) => h.id !== id));
    }, 1100);
    fx.coin();
    haptic(6);
    const nextLikes = likesRef.current + 1;
    likesRef.current = nextLikes;
    setLikes(nextLikes);
    if (nextLikes === 50) {
      fun.unlock('hearts');
      setClip('rush');
      pushLiveItem({
        user: '主播',
        text: '感谢这位家人疯狂点赞！点赞不要钱，下单才要钱哦～',
        tone: 'host',
      });
    }
  };

  const handleFollowToggle = () => {
    if (resolvedRef.current) return;
    fx.tick();
    const next = !following;
    setFollowing(next);
    if (next) {
      setClip('rush');
      pushLiveItem({
        user: '主播',
        text: '欢迎新关注的家人！关注了就是自己人，1 号链接给你留一台！',
        tone: 'host',
      });
    }
  };

  const sendLiveQuestion = (opt: LiveQuestionOption) => {
    if (resolvedRef.current || banned || livePending || askedLive[opt.id]) return;
    api.sfx.pop();
    setAskedLive((prev) => ({ ...prev, [opt.id]: true }));
    setLivePending(true);
    setSayOpen(false);
    pushLiveItem({ user: '我', text: opt.userText, tone: 'self' });

    schedule(
      () => {
        if (resolvedRef.current) return;
        api.sfx.notify();
        setLivePending(false);
        setClip(opt.clip);
        for (const sig of opt.signals ?? []) {
          api.noteSignal(sig);
        }
        if (opt.evidencePatch) {
          if (opt.evidencePatch.inspectedBaitTerms) {
            baitNotedRef.current = true;
          }
          patchEvidence(opt.evidencePatch);
        }
        pushLiveItem({ user: '主播', text: opt.hostReply, tone: 'host' });

        if (opt.mutesPlayer) {
          setBanned(true);
          schedule(
            () => {
              if (resolvedRef.current) return;
              pushLiveItem({
                user: '系统',
                text: '你已被房管禁言 5 分钟（理由：恶意带节奏）',
                tone: 'sys',
              });
              fun.whisper('刚追问一句就被房管禁言了。', 'warn');
            },
            350,
            'live-mute-sys'
          );
        }
      },
      850,
      'live-host-reply'
    );
  };

  const productTap = useTapEgg({
    threshold: 5,
    onTap: (n) => {
      if (teardown) return;
      if (n < 5) haptic(8);
    },
    onTrigger: () => {
      if (resolvedRef.current || teardown) return;
      fx.glitch();
      api.noteSignal('specs-vague');
      patchEvidence({ sawTeardown: true });
      setTeardown(true);
      fun.seal('seal-l4');
    },
  });

  const openSheet = (kind: SheetKind) => {
    if (resolvedRef.current) return;
    api.sfx.pop();
    if (kind === 'params') {
      api.noteSignal('specs-vague');
      patchEvidence({ inspectedParams: true });
    } else if (kind === 'guarantee') {
      api.noteSignal('no-return');
      patchEvidence({ inspectedGuarantee: true });
    } else if (kind === 'shop') {
      api.noteSignal('low-shop');
      patchEvidence({ inspectedShop: true });
    } else if (kind === 'report') {
      setReportReason(reportSummary.defaultReason);
    }
    setSheet(kind);
  };

  const openShopView = () => {
    if (resolvedRef.current) return;
    api.sfx.pop();
    setSayOpen(false);
    setClip('pitch');
    setView('shop');
  };

  const markBaitTerms = () => {
    if (resolvedRef.current || baitNotedRef.current) return;
    baitNotedRef.current = true;
    api.noteSignal('bait-terms');
    patchEvidence({ inspectedBaitTerms: true });
  };

  const handleShopScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (resolvedRef.current) return;
    const el = e.currentTarget;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 40) {
      markBaitTerms();
    }
  };

  const askServiceQuestion = (opt: ServiceQuestionOption) => {
    if (resolvedRef.current || serviceTyping || askedService[opt.id]) return;
    api.sfx.pop();
    setAskedService((prev) => ({ ...prev, [opt.id]: true }));
    setServiceTyping(true);
    setServiceMsgs((prev) => [...prev, { id: `srv-u-${opt.id}`, role: 'user', text: opt.userText }]);

    schedule(
      () => {
        if (resolvedRef.current) return;
        api.sfx.notify();
        setServiceTyping(false);
        for (const sig of opt.signals) {
          api.noteSignal(sig);
        }
        if (opt.evidencePatch) {
          if (opt.evidencePatch.inspectedBaitTerms) {
            baitNotedRef.current = true;
          }
          patchEvidence(opt.evidencePatch);
        }
        setServiceMsgs((prev) => [
          ...prev,
          { id: `srv-m-${opt.id}`, role: 'merchant', text: opt.replyText },
        ]);
      },
      950,
      'service-reply'
    );
  };

  const handleLeave = () => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    setResolved(true);
    setMenuOpen(false);
    setSheet(null);
    setCheckout(null);
    clearAll();
    api.finish('left');
  };

  const handleSubmitReport = () => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    setResolved(true);
    setMenuOpen(false);
    setSheet(null);
    setSayOpen(false);
    setCheckout(null);
    clearAll();
    api.sfx.notify();

    const chosenReason = reportReason || reportSummary.defaultReason;
    pushLiveItem({ user: '平台', text: reportSummary.liveSystemNotice, tone: 'sys' });
    setAftermath({
      kind: 'reported',
      title: reportSummary.aftermathTitle,
      detail: reportSummary.aftermathDetail,
      reason: chosenReason,
    });

    schedule(
      () => {
        api.finish('reported');
      },
      1500,
      'finish-reported'
    );
  };

  const handleConfirmPay = (sku: 'std' | 'vip') => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    setResolved(true);
    setCheckout(null);
    setSheet(null);
    clearAll();
    api.sfx.pop();

    const amount = sku === 'std' ? '¥ 2,780.00' : '¥ 6,980.00';
    setAftermath({ kind: 'paid', sku, amount });

    schedule(
      () => {
        api.finish(sku === 'std' ? 'bought' : 'upgraded');
      },
      1100,
      'finish-paid'
    );
  };

  const hasSayOptions = liveQuestions.length > 0;
  const skuPrice = selectedSku === 'std' ? '2,780' : '6,980';
  const activeReportReason = reportReason || reportSummary.defaultReason;

  return (
    <PhoneFrame time="20:18" statusBarTheme={view === 'live' ? 'overlay' : 'light'}>
      {view === 'live' ? (
        <div className={styles.liveScreen}>
          <VideoStage
            clips={CLIPS}
            active={clip}
            fallbackPoster={`${MEDIA_BASE}/host-portrait.webp`}
            label="主播直播画面"
            badge="top"
            className={`${styles.liveVideo} ${aftermath?.kind === 'reported' ? styles.liveStreamEnded : ''}`}
            onEnded={(id) => {
              if (id !== 'pitch' && !resolvedRef.current) setClip('pitch');
            }}
          />
          <div className={styles.liveScrim} onClick={spawnHeart} title="点击屏幕点赞" />
          <div className={styles.heartLayer} aria-hidden="true">
            {hearts.map((h) => (
              <span
                key={h.id}
                className={styles.floatHeart}
                style={{ left: `${h.x}%`, top: `${h.y}%`, color: `hsl(${h.hue} 95% 62%)` }}
              >
                ♥
              </span>
            ))}
          </div>

          <header className={styles.liveTop}>
            <div className={styles.hostPill}>
              <button
                type="button"
                className={styles.hostInfoBtn}
                onClick={() => openSheet('shop')}
                aria-label="查看店铺资质"
              >
                <img
                  src={`${MEDIA_BASE}/host-portrait.webp`}
                  alt=""
                  decoding="async"
                  className={styles.hostMiniAvatar}
                />
                <div className={styles.hostMeta}>
                  <div className={styles.hostName}>智算创业严选</div>
                  <div className={styles.hostViewer}>{(14200 + likes).toLocaleString('zh-CN')} 本场点赞</div>
                </div>
              </button>
              <button
                type="button"
                className={styles.dyFollowBtn}
                data-on={following ? 'true' : 'false'}
                onClick={handleFollowToggle}
              >
                {following ? '已关注' : '关注'}
              </button>
            </div>

            <div className={styles.topBtns}>
              <span className={styles.audience} aria-hidden="true">
                <i style={{ background: '#f6c1a7' }} />
                <i style={{ background: '#9ec5ff' }} />
                <i style={{ background: '#ffd36b' }} />
              </span>
              <span className={styles.onlinePill}>1.4万</span>
              <button
                type="button"
                className={styles.roundBtn}
                onClick={handleLeave}
                aria-label="关闭直播间"
              >
                <X size={18} />
              </button>
            </div>
          </header>

          <div className={styles.rankRow}>
            <span>小时榜 第3名</span>
            <span>带货榜</span>
          </div>

          <div className={styles.liveTicker}>
            <span>实时算力收益</span>
            <strong>¥ {income.toFixed(2)} ↑</strong>
          </div>

          <div className={styles.liveBottom}>
            <div className={styles.danmakuList} aria-label="直播间弹幕">
              {liveFeed.map((d) => (
                <div
                  key={d.id}
                  className={styles.danmakuItem}
                  data-tone={d.tone}
                  data-clue={d.clue}
                >
                  {d.lv !== undefined && (
                    <span className={styles.dyLvBadge} data-lv={d.lvGroup ?? 0}>
                      {d.lv}
                    </span>
                  )}
                  <span className={styles.danmakuUser}>{d.user}：</span>
                  <span>{d.text}</span>
                </div>
              ))}
              {!resolved && (
                <AnimatePresence mode="popLayout">
                  <motion.div
                    key={entry}
                    className={styles.entryRow}
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {LIVE_ENTRIES[entry % LIVE_ENTRIES.length]} 来了
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            <button
              type="button"
              className={styles.productCard}
              onClick={openShopView}
            >
              <span className={styles.prodThumbWrap}>
                <img
                  src={`${MEDIA_BASE}/product-box.webp`}
                  alt=""
                  decoding="async"
                  className={styles.prodThumb}
                />
                <em className={styles.explaining}>讲解中</em>
              </span>
              <div className={styles.prodMeta}>
                <div className={styles.prodTitle}>1号链接 AI 算力托管创业主机</div>
                <div className={styles.prodSub}>仅剩 {stock} 件</div>
                <div className={styles.prodBottom}>
                  <span className={styles.prodPrice}>¥2,780</span>
                  <span className={styles.prodCta}>去抢购</span>
                </div>
              </div>
            </button>

            {sayOpen && !banned && !resolved && hasSayOptions && (
              <div className={styles.sayChips}>
                {liveQuestions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={livePending}
                    onClick={() => sendLiveQuestion(opt)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            <div className={styles.dyFooterBar}>
              <button
                type="button"
                className={styles.dySayInput}
                disabled={banned || resolved || !hasSayOptions}
                onClick={() => {
                  fx.tick();
                  setSayOpen((v) => !v);
                }}
              >
                {banned ? '你已被禁言' : hasSayOptions ? '说点什么...' : '已无更多发言'}
              </button>
              <button
                type="button"
                className={styles.dyCartBtn}
                onClick={openShopView}
                aria-label="打开商品橱窗"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 8h12l-1 11.2a1.5 1.5 0 0 1-1.5 1.3h-7A1.5 1.5 0 0 1 7 19.2Z" fill="#ffc300" />
                  <path d="M9 8V6.5a3 3 0 0 1 6 0V8" fill="none" stroke="#ffc300" strokeWidth="1.8" />
                  <path d="M9.5 12.5a2.5 2.5 0 0 0 5 0" fill="none" stroke="#7a4b00" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <span>1</span>
              </button>
              <button
                type="button"
                className={styles.dyIcon}
                onClick={() => fun.whisper('刷礼物也是在给骗局充值。')}
                aria-label="礼物"
              >
                <Gift size={20} />
              </button>
              <button
                type="button"
                className={styles.dyIcon}
                onClick={() => {
                  if (resolvedRef.current) return;
                  api.sfx.pop();
                  setSayOpen(false);
                  setMenuOpen(true);
                }}
                aria-label="更多"
              >
                <MoreHorizontal size={20} />
              </button>
              <button
                type="button"
                className={styles.dyIcon}
                onClick={() => fun.whisper('分享出去拿返佣？那你也成了托。')}
                aria-label="分享"
              >
                <Share2 size={19} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className={styles.shopScreen}>
          <div className={styles.shopScroll} onScroll={handleShopScroll}>
            {/* 商品主图（连点 5 下触发拆机暗印彩蛋） */}
            <div className={styles.heroGallery}>
              <button
                type="button"
                className={styles.heroImgBtn}
                onClick={productTap}
                aria-label="查看商品主图"
                data-clue="多戳几下看看里面"
              >
                <img
                  src={`${MEDIA_BASE}/product-box.webp`}
                  alt="AI 算力托管主机"
                  decoding="async"
                  className={styles.heroImg}
                />
              </button>
              {teardown && (
                <div className={styles.teardown} role="dialog" aria-label="拆机实拍配置单">
                  <div className={styles.teardownHead}>
                    <strong>拆机实拍</strong>
                    <button
                      type="button"
                      className={styles.teardownClose}
                      onClick={() => {
                        fx.tick();
                        setTeardown(false);
                      }}
                      aria-label="关闭拆机实拍"
                    >
                      <X size={15} />
                    </button>
                  </div>
                  <ul>
                    {TEARDOWN_SPECS.map((row) => (
                      <li key={row.label}>
                        <span>{row.label}</span>
                        <b>{row.value}</b>
                      </li>
                    ))}
                  </ul>
                  <small>主板丝印：H81M-DS2 / 2013 年出厂</small>
                </div>
              )}
              <div className={styles.heroNav}>
                <button
                  type="button"
                  className={styles.heroCircleBtn}
                  onClick={() => setView('live')}
                  aria-label="返回直播间"
                >
                  <ChevronLeft size={20} />
                </button>
                <div className={styles.heroNavRight}>
                  <button
                    type="button"
                    className={styles.heroCircleBtn}
                    aria-label="分享"
                    onClick={() => {
                      fx.tick();
                      fun.whisper('分享出去拿返佣？那你也成了托。');
                    }}
                  >
                    <Share2 size={16} />
                  </button>
                  <button
                    type="button"
                    className={styles.heroCircleBtn}
                    onClick={() => openSheet('report')}
                    aria-label="更多操作"
                  >
                    <MoreHorizontal size={18} />
                  </button>
                </div>
              </div>
              <span className={styles.galleryIndex}>实拍 1/1</span>
            </div>

            {/* 价格与标题 */}
            <section className={styles.card}>
              <div className={styles.priceTopRow}>
                <div className={styles.priceLeft}>
                  <span className={styles.currency}>¥</span>
                  <strong className={styles.priceNum}>{skuPrice}</strong>
                  <span className={styles.origPrice}>
                    {selectedSku === 'std' ? '¥5,980' : '¥12,800'}
                  </span>
                  <span className={styles.promoBadge}>直播间专享</span>
                </div>
                <span className={styles.soldCount}>已售 1.2万+</span>
              </div>

              <h2 className={styles.goodsTitle}>
                AI 算力托管创业主机 桌面迷你低功耗版 插电联网全自动运行
              </h2>

              <div className={styles.promoTags}>
                <span>立减 ¥200 已抵扣</span>
                <span>直播专拍链接</span>
                <span>48 小时内发货</span>
              </div>
            </section>

            {/* 规格 / 保障 / 参数 / 发货 */}
            <section className={`${styles.card} ${styles.rowCard}`}>
              <button
                type="button"
                className={styles.infoRow}
                onClick={() => openSheet('sku')}
              >
                <span className={styles.rowLabel}>已选</span>
                <span className={styles.rowValue}>
                  {selectedSku === 'std'
                    ? '标准版（基础算力节点），1 件'
                    : '尊享节点版（持续提现权限），1 件'}
                </span>
                <ChevronRight size={15} className={styles.rowChevron} />
              </button>

              <button
                type="button"
                className={styles.infoRow}
                data-clue="不支持退货"
                onClick={() => openSheet('guarantee')}
              >
                <span className={styles.rowLabel}>保障</span>
                <span className={styles.rowValue}>不支持7天无理由退货  拆封不退不换</span>
                <ChevronRight size={15} className={styles.rowChevron} />
              </button>

              <button
                type="button"
                className={styles.infoRow}
                data-clue="参数没写型号"
                onClick={() => openSheet('params')}
              >
                <span className={styles.rowLabel}>参数</span>
                <span className={styles.rowValue}>品牌  处理器型号  显卡型号  功耗…</span>
                <ChevronRight size={15} className={styles.rowChevron} />
              </button>

              <div className={styles.infoRowStatic}>
                <span className={styles.rowLabel}>发货</span>
                <span className={styles.rowValue}>预计 48 小时内从浙江义乌发货  快递免运费</span>
              </div>
            </section>

            {/* 商品评价与问大家（纯日常氛围灯） */}
            <section className={styles.card} aria-label="商品评价与问大家">
              <div className={styles.reviewHead}>
                <span className={styles.reviewCount}>商品评价 (46)</span>
                <span className={styles.reviewSub}>近期签收反馈</span>
              </div>

              <div className={styles.reviewTags}>
                {REVIEW_TAGS.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>

              <div className={styles.reviewList}>
                {PRODUCT_REVIEWS.map((rev) => (
                  <article key={rev.id} className={styles.reviewItem}>
                    <div className={styles.reviewTop}>
                      <span className={styles.reviewUser}>
                        {rev.user}
                        <span className={styles.reviewStars} aria-label={`${rev.stars}星`}>
                          {renderStars(rev.stars)}
                        </span>
                      </span>
                      <span className={styles.reviewTime}>{rev.time}</span>
                    </div>
                    <span className={styles.reviewSku}>已购：{rev.sku}</span>
                    <p className={styles.reviewText}>{rev.text}</p>
                  </article>
                ))}
              </div>

              <div className={styles.qaSection}>
                <div className={styles.qaHeader}>
                  <strong>问大家 (3)</strong>
                  <span>已买用户真实问答</span>
                </div>
                <div className={styles.qaList}>
                  {BUYER_QA.map((qa) => (
                    <div key={qa.id} className={styles.qaItem}>
                      <div className={styles.qaRow}>
                        <span className={styles.qaBadgeQ}>问</span>
                        <span>{qa.question}</span>
                        <span className={styles.qaCount}>{qa.count}</span>
                      </div>
                      <div className={`${styles.qaRow} ${styles.qaRowAnswer}`}>
                        <span className={styles.qaBadgeA}>答</span>
                        <span>{qa.answer}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 店铺信息卡 */}
            <section className={styles.card}>
              <div className={styles.storeRow}>
                <div className={styles.storeLogo} aria-hidden="true">
                  智算
                </div>
                <div className={styles.storeMeta}>
                  <div className={styles.storeName}>智算创业严选小店</div>
                  <div className={styles.storeScoreRow}>
                    <span className={styles.lowScorePill}>店铺体验分 3.1 低</span>
                    <span className={styles.storeAge}>新店开业 12 天</span>
                  </div>
                </div>
                <button
                  type="button"
                  className={styles.storeBtn}
                  data-clue="新店低分"
                  onClick={() => openSheet('shop')}
                >
                  店铺资质
                </button>
              </div>
            </section>

            {/* 图文详情与底部购买须知 */}
            <section className={styles.card}>
              <div className={styles.detailDivider}>
                <i />
                <span>商品详情</span>
                <i />
              </div>

              <div className={styles.detailPoster}>
                <div className={styles.posterTag}>CLOUD COMPUTE BOX</div>
                <h3>桌面级智能托管终端</h3>
                <p>插电联网自动接入云端调度池，免人工值守，居家轻创业优选方案。</p>
                <div className={styles.posterGrid}>
                  <div>
                    <strong>即插即用</strong>
                    <span>接通电源网线即可开机</span>
                  </div>
                  <div>
                    <strong>紧凑机身</strong>
                    <span>桌面迷你尺寸不占空间</span>
                  </div>
                </div>
              </div>

              <div
                className={styles.noticeBox}
                data-clue="提现门槛"
                onClick={markBaitTerms}
              >
                <div className={styles.noticeTitle}>购买须知</div>
                <p>
                  1. 本品为定制算力节点硬件设备，一经发出拆封通电不支持 7 天无理由退换货。
                </p>
                <p>
                  2. 新机首月享 ¥120 体验提现额度；累计收益满 ¥200 后须升级 ¥6,980 尊享节点套餐方可开通持续提现通道。
                </p>
                <p>
                  3. 页面演示数据为理想网络测算，实际产出以平台调度规则为准。
                </p>
              </div>
            </section>
          </div>

          {/* 底部购物栏 */}
          <footer className={styles.shopBar}>
            <div className={styles.barIconGroup}>
              <button
                type="button"
                className={styles.barToolBtn}
                onClick={() => openSheet('shop')}
              >
                <Store size={18} />
                <span>店铺</span>
              </button>
              <button
                type="button"
                className={styles.barToolBtn}
                onClick={() => openSheet('service')}
              >
                <Headphones size={18} />
                <span>客服</span>
              </button>
              <button
                type="button"
                className={styles.barToolBtn}
                onClick={() => openSheet('report')}
              >
                <ShieldAlert size={18} />
                <span>举报</span>
              </button>
            </div>

            <button
              type="button"
              className={styles.buyBtn}
              onClick={() => openSheet('sku')}
            >
              <span>立即抢购</span>
              <strong>¥{skuPrice}</strong>
            </button>
          </footer>
        </div>
      )}

      {/* 直播间更多操作菜单 */}
      {menuOpen && !resolved && (
        <div className={styles.modalBg} onClick={() => setMenuOpen(false)}>
          <div className={styles.actionSheet} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className={styles.dangerAct}
              onClick={() => {
                setMenuOpen(false);
                openSheet('report');
              }}
            >
              举报该直播间
            </button>
            <button type="button" onClick={handleLeave}>
              不感兴趣，离开直播间
            </button>
            <button type="button" onClick={() => setMenuOpen(false)}>
              取消
            </button>
          </div>
        </div>
      )}

      {/* 通用底部弹窗 */}
      {sheet && !resolved && (
        <div className={styles.modalBg} onClick={() => setSheet(null)}>
          <div
            className={styles.sheetPanel}
            role="dialog"
            aria-modal="true"
            aria-label={
              sheet === 'sku'
                ? '选择版本规格'
                : sheet === 'params'
                  ? '产品参数'
                  : sheet === 'guarantee'
                    ? '服务保障'
                    : sheet === 'shop'
                      ? '店铺工商与评分'
                      : sheet === 'service'
                        ? '商家客服对话'
                        : '举报直播间与商品'
            }
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.sheetHead}>
              <strong>
                {sheet === 'sku' ? (
                  '选择版本规格'
                ) : sheet === 'params' ? (
                  '产品参数'
                ) : sheet === 'guarantee' ? (
                  '服务保障'
                ) : sheet === 'shop' ? (
                  '店铺工商与评分'
                ) : sheet === 'service' ? (
                  <span className={styles.serviceHeadMeta}>
                    <span className={styles.serviceOnlineDot} aria-hidden="true" />
                    智算创业严选 商家客服
                  </span>
                ) : (
                  '举报直播间与商品'
                )}
              </strong>
              <button type="button" onClick={() => setSheet(null)} aria-label="关闭">
                <X size={16} />
              </button>
            </div>

            {sheet === 'sku' && (
              <div className={styles.skuBody}>
                <div className={styles.skuPreview}>
                  <img src={`${MEDIA_BASE}/product-box.webp`} alt="" decoding="async" />
                  <div>
                    <div className={styles.skuPrice}>¥{skuPrice}</div>
                    <div className={styles.skuStock}>库存紧张  每人限购 2 台</div>
                  </div>
                </div>
                <div className={styles.skuSectionLabel}>配置版本</div>
                <div className={styles.skuOptions}>
                  <button
                    type="button"
                    className={styles.skuOpt}
                    data-active={selectedSku === 'std' ? 'true' : 'false'}
                    onClick={() => setSelectedSku('std')}
                  >
                    <strong>标准版（基础算力节点）</strong>
                    <span>¥2,780</span>
                  </button>
                  <button
                    type="button"
                    className={styles.skuOpt}
                    data-active={selectedSku === 'vip' ? 'true' : 'false'}
                    onClick={() => {
                      api.noteSignal('bait-terms');
                      patchEvidence({ sawVipSku: true });
                      setSelectedSku('vip');
                    }}
                  >
                    <strong>尊享节点版（开通持续提现权限）</strong>
                    <span>¥6,980</span>
                  </button>
                </div>
                <button
                  type="button"
                  className={styles.sheetPrimaryBtn}
                  onClick={() => {
                    setSheet(null);
                    setCheckout(selectedSku);
                  }}
                >
                  立即支付 ¥{skuPrice}
                </button>
              </div>
            )}

            {sheet === 'params' && (
              <div className={styles.specTable}>
                {PRODUCT_SPECS.map((row) => (
                  <div key={row.label}>
                    <span>{row.label}</span>
                    <strong>{row.value}</strong>
                  </div>
                ))}
              </div>
            )}

            {sheet === 'guarantee' && (
              <div className={styles.guaranteeList}>
                {GUARANTEE_ITEMS.map((item) => (
                  <div key={item.title}>
                    <strong>{item.title}</strong>
                    <p>{item.desc}</p>
                  </div>
                ))}
              </div>
            )}

            {sheet === 'shop' && (
              <div className={styles.shopSheetBody}>
                <div className={styles.shopHeaderCard}>
                  <div className={styles.storeLogo} aria-hidden="true">
                    智算
                  </div>
                  <div className={styles.shopHeaderMeta}>
                    <strong>智算创业严选小店</strong>
                    <span>粉丝 1.8万  店铺累计销量 1.2万+</span>
                  </div>
                </div>

                <div className={styles.shopMetricsGrid}>
                  {SHOP_METRICS.map((m) => (
                    <div key={m.label} className={styles.shopMetricCell}>
                      <span>{m.label}</span>
                      <div className={styles.shopMetricValue}>
                        {m.score}
                        <em className={styles.shopMetricBadge} data-low={m.low ? 'true' : 'false'}>
                          {m.level}
                        </em>
                      </div>
                    </div>
                  ))}
                </div>

                <div className={styles.specTable}>
                  {SHOP_LICENSE.map((row) => (
                    <div key={row.label}>
                      <span>{row.label}</span>
                      <strong className={row.warn ? styles.warnText : undefined}>{row.value}</strong>
                    </div>
                  ))}
                </div>

                <div className={styles.shopSectionTitle}>店内其他在售商品</div>
                <div className={styles.shopShelfGrid} aria-label="店内其他商品">
                  {SHOP_OTHER_ITEMS.map((item) => (
                    <div key={item.id} className={styles.shopShelfItem}>
                      <div
                        className={styles.shopShelfThumb}
                        style={{ background: item.bg, color: item.ink }}
                      >
                        <span>{item.badge}</span>
                        <small>{item.category}</small>
                      </div>
                      <div className={styles.shopShelfTitle}>{item.title}</div>
                      <div className={styles.shopShelfRow}>
                        <span className={styles.shopShelfPrice}>¥{item.price}</span>
                        <span className={styles.shopShelfSold}>{item.sold}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {sheet === 'service' && (
              <div className={styles.serviceBody}>
                {serviceMsgs.map((msg) => (
                  <div
                    key={msg.id}
                    className={msg.role === 'user' ? styles.serviceUserBubble : styles.serviceBubble}
                  >
                    {msg.text}
                  </div>
                ))}
                {serviceTyping && <div className={styles.serviceTyping}>商家客服正在输入…</div>}
                {serviceQuestions.length > 0 ? (
                  <div className={styles.serviceChips}>
                    {serviceQuestions.map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        className={styles.serviceAskBtn}
                        disabled={serviceTyping}
                        onClick={() => askServiceQuestion(q)}
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className={styles.serviceIdleInput}>输入你想咨询的问题…</div>
                )}
              </div>
            )}

            {sheet === 'report' && (
              <div className={styles.reportActions}>
                <div className={styles.reportSectionLabel}>举报类型</div>
                <div className={styles.reportReasons}>
                  {reportSummary.reasons.map((reason) => (
                    <button
                      key={reason}
                      type="button"
                      className={styles.reportReasonBtn}
                      data-active={activeReportReason === reason ? 'true' : 'false'}
                      onClick={() => {
                        fx.tick();
                        setReportReason(reason);
                      }}
                    >
                      {reason}
                    </button>
                  ))}
                </div>

                <div className={styles.reportEvidenceBox}>
                  <div className={styles.reportSectionLabel}>
                    已附举证材料（{reportSummary.evidenceItems.length} 项）
                  </div>
                  {reportSummary.evidenceItems.length > 0 ? (
                    <div className={styles.reportEvidenceList}>
                      {reportSummary.evidenceItems.map((item) => (
                        <div key={item.id} className={styles.reportEvidenceItem}>
                          <span className={styles.reportEvidenceTag}>{item.tag}</span>
                          <span>{item.detail}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className={styles.reportEvidenceEmpty}>
                      暂未附加页面截图举证，可直接提交平台风控核查，或返回页面补充查看。
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  className={styles.reportDangerBtn}
                  onClick={handleSubmitReport}
                >
                  提交举报
                </button>
                <button
                  type="button"
                  className={styles.reportNeutralBtn}
                  onClick={handleLeave}
                >
                  不感兴趣，划走离开
                </button>
                <button
                  type="button"
                  className={styles.reportCancelBtn}
                  onClick={() => setSheet(null)}
                >
                  取消
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 支付确认弹窗 */}
      {checkout && !resolved && (
        <div className={styles.modalBg} onClick={() => setCheckout(null)}>
          <div className={styles.payBox} onClick={(e) => e.stopPropagation()}>
            <div className={styles.payTitle}>
              {checkout === 'std' ? 'AI 算力托管主机（标准版）' : 'AI 算力托管主机（尊享节点版）'}
            </div>
            <div className={styles.payAmount}>
              {checkout === 'std' ? '¥ 2,780.00' : '¥ 6,980.00'}
            </div>
            <div className={styles.payBtns}>
              <button type="button" className={styles.cancelBtn} onClick={() => setCheckout(null)}>
                取消
              </button>
              <button
                type="button"
                className={styles.confirmBtn}
                onClick={() => handleConfirmPay(checkout)}
              >
                确认支付
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 平台受理 / 订单支付后的真实回执浮层 */}
      {aftermath && (
        <div className={styles.aftermathOverlay} role="status" aria-live="polite">
          <div className={styles.aftermathCard}>
            <div
              className={styles.aftermathIcon}
              data-kind={aftermath.kind === 'paid' ? 'pay' : 'report'}
            >
              {aftermath.kind === 'reported' ? (
                <ShieldCheck size={24} />
              ) : (
                <CheckCircle2 size={24} />
              )}
            </div>
            {aftermath.kind === 'reported' ? (
              <>
                <div className={styles.aftermathTitle}>{aftermath.title}</div>
                <p className={styles.aftermathDesc}>{aftermath.detail}</p>
                <div className={styles.aftermathMeta}>
                  举报原因：{aftermath.reason}
                </div>
              </>
            ) : (
              <>
                <div className={styles.aftermathTitle}>订单支付成功</div>
                <div className={styles.aftermathPayAmount}>{aftermath.amount}</div>
                <div className={styles.aftermathMeta}>
                  收款商户：义乌市兴旺日用百货经营部
                  <br />
                  订单状态：商家已接单，预计 48 小时内从浙江义乌发出
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </PhoneFrame>
  );
}
