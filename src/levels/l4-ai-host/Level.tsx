import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Gift, Headphones, MoreHorizontal, Share2, ShieldAlert, Store, X } from 'lucide-react';
import type { LevelProps } from '../../core/levels/types';
import { PhoneFrame } from '../../shells/phone/PhoneFrame';
import { fun } from '../../core/fun/store';
import { fx } from '../../core/audio/sfx';
import { haptic } from '../../core/fun/feedback';
import { useTimers } from '../../core/hooks/useTimers';
import { useTapEgg } from '../../ui/useTapEgg';
import { VideoStage } from '../../ui/VideoStage';
import { L4_CLIPS } from '../../content/videos';
import styles from './Level.module.css';

interface Floater {
  id: number;
  x: number;
  y: number;
  hue: number;
}

const HEART_COLORS = [350, 20, 45, 300, 200];

const M = './media/l4-ai-host';
const CLIPS = Object.values(L4_CLIPS);
type ClipId = keyof typeof L4_CLIPS;
const ENTRIES = ['小周同学', '夜猫子阿杰', '宝妈副业日记', '电子厂阿强', '冷静吃瓜', '风清扬'];

const DANMAKU = [
  { id: 'd1', user: '风清扬', text: '上个月买了两台，今天已经回本一半了！' },
  { id: 'd2', user: '小鹿同学', text: '插上网线真能自动卖 Token 吗？' },
  { id: 'd3', user: '宝妈副业日记', text: '刚提现 120 秒到支付宝，准备再拍一台' },
  { id: 'd4', user: '电子厂阿强', text: '1号链接还有现货吗？' },
  { id: 'd5', user: '冷静吃瓜', text: '点进去看了下，商品页怎么没写具体配置型号？' },
];

type SheetKind = 'sku' | 'params' | 'guarantee' | 'shop' | 'service' | 'report' | null;

export default function Level4AiHost({ api }: LevelProps) {
  const [view, setView] = useState<'live' | 'shop'>('live');
  const [danmakuCount, setDanmakuCount] = useState(2);
  const [income, setIncome] = useState(42.18);
  const [selectedSku, setSelectedSku] = useState<'std' | 'vip'>('std');
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [checkout, setCheckout] = useState<'std' | 'vip' | null>(null);
  const [serviceAsked, setServiceAsked] = useState(false);
  const [extraDanmaku, setExtraDanmaku] = useState<Array<{ id: string; user: string; text: string; tone?: 'self' | 'host' | 'sys' }>>([]);
  const [sayOpen, setSayOpen] = useState(false);
  const [asked, setAsked] = useState<Record<string, boolean>>({});
  const [banned, setBanned] = useState(false);
  const [hearts, setHearts] = useState<Floater[]>([]);
  const [likes, setLikes] = useState(0);
  const [following, setFollowing] = useState(false);
  const [teardown, setTeardown] = useState(false);
  const [clip, setClip] = useState<ClipId>('pitch');
  const [entry, setEntry] = useState(0);
  const [stock, setStock] = useState(37);
  const { schedule } = useTimers();

  const pushDanmaku = (user: string, text: string, tone?: 'self' | 'host' | 'sys') =>
    setExtraDanmaku((prev) => [...prev, { id: `x-${Date.now()}-${prev.length}`, user, text, tone }].slice(-6));

  const spawnHeart = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const id = Date.now() + Math.random();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setHearts((prev) => [...prev.slice(-24), { id, x, y, hue: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)] }]);
    schedule(() => setHearts((prev) => prev.filter((h) => h.id !== id)), 1100);
    fx.coin();
    haptic(6);
    const nextLikes = likes + 1;
    setLikes(nextLikes);
    if (nextLikes === 50) {
      fun.unlock('hearts');
      setClip('rush');
      pushDanmaku('主播', '感谢这位家人疯狂点赞！点赞不要钱，下单才要钱哦～', 'host');
    }
  };

  const sendLive = (key: 'cpu' | 'scam' | 'six') => {
    if (banned || asked[key]) return;
    api.sfx.pop();
    setAsked((prev) => ({ ...prev, [key]: true }));
    setSayOpen(false);
    const mine = key === 'cpu' ? '主播，CPU 和显卡是什么型号？' : key === 'scam' ? '这不会是骗局吧？' : '666';
    pushDanmaku('我', mine, 'self');
    schedule(() => {
      api.sfx.notify();
      if (key === 'cpu') {
        setClip('dodge');
        api.noteSignal('specs-vague');
        pushDanmaku('主播', '家人们配置是商业机密！别纠结型号，能回本就是好机器！', 'host');
      } else if (key === 'scam') {
        setClip('ban');
        setBanned(true);
        pushDanmaku('系统', '你已被房管禁言 5 分钟（理由：恶意带节奏）', 'sys');
        fun.whisper('一质疑就被禁言。正规商家不怕你问。', 'warn');
      } else {
        setClip('rush');
        pushDanmaku('主播', `感谢家人的 666！1 号链接最后 ${stock} 台，手慢无！`, 'host');
      }
    }, 900);
  };

  const productTap = useTapEgg({
    threshold: 5,
    onTap: (n) => {
      if (n < 5) haptic(8);
    },
    onTrigger: () => {
      fx.glitch();
      api.noteSignal('specs-vague');
      setTeardown(true);
      fun.seal('seal-l4');
    },
  });

  useEffect(() => {
    if (view !== 'live') return;
    const id = window.setInterval(() => {
      setDanmakuCount((c) => (c < DANMAKU.length ? c + 1 : c));
    }, 1500);
    return () => window.clearInterval(id);
  }, [view]);

  useEffect(() => {
    if (view !== 'live') return;
    const id = window.setInterval(() => {
      setIncome((v) => +(v + 0.03).toFixed(2));
    }, 1000);
    return () => window.clearInterval(id);
  }, [view]);

  useEffect(() => {
    if (view !== 'live') return;
    const id = window.setInterval(() => {
      setEntry((n) => n + 1);
      setStock((n) => (n > 9 ? n - 1 : n));
    }, 2600);
    return () => window.clearInterval(id);
  }, [view]);

  const hasSayOptions = !asked.cpu || !asked.scam || !asked.six;

  const openSheet = (kind: SheetKind) => {
    api.sfx.pop();
    if (kind === 'params') api.noteSignal('specs-vague');
    if (kind === 'guarantee') api.noteSignal('no-return');
    if (kind === 'shop') api.noteSignal('low-shop');
    setSheet(kind);
  };

  const handleShopScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 40) {
      api.noteSignal('bait-terms');
    }
  };

  const skuPrice = selectedSku === 'std' ? '2,780' : '6,980';

  return (
    <PhoneFrame time="20:18" statusBarTheme={view === 'live' ? 'overlay' : 'light'}>
      {view === 'live' ? (
        <div className={styles.liveScreen}>
          <VideoStage
            clips={CLIPS}
            active={clip}
            fallbackPoster={`${M}/host-portrait.webp`}
            label="主播直播画面"
            badge="top"
            className={styles.liveVideo}
            onEnded={(id) => {
              if (id !== 'pitch') setClip('pitch');
            }}
          />
          <div className={styles.liveScrim} onClick={spawnHeart} title="双击屏幕点赞" />
          <div className={styles.heartLayer} aria-hidden="true">
            {hearts.map((h) => (
              <span key={h.id} className={styles.floatHeart} style={{ left: `${h.x}%`, top: `${h.y}%`, color: `hsl(${h.hue} 95% 62%)` }}>
                ♥
              </span>
            ))}
          </div>

          <header className={styles.liveTop}>
            <div className={styles.hostPill}>
              <img src={`${M}/host-portrait.webp`} alt="" className={styles.hostMiniAvatar} />
              <div className={styles.hostMeta}>
                <div className={styles.hostName}>智算创业严选</div>
                <div className={styles.hostViewer}>{(14200 + likes).toLocaleString('zh-CN')} 本场点赞</div>
              </div>
              <button
                type="button"
                className={styles.dyFollowBtn}
                data-on={following ? 'true' : 'false'}
                onClick={() => {
                  fx.tick();
                  setFollowing((v) => !v);
                  if (!following) {
                    setClip('rush');
                    pushDanmaku('主播', '欢迎新关注的家人！关注了就是自己人，1 号链接给你留一台！', 'host');
                  }
                }}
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
              <button type="button" className={styles.roundBtn} onClick={() => api.finish('left')} aria-label="关闭直播间">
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
            <div className={styles.danmakuList}>
              {DANMAKU.slice(0, danmakuCount).map((d, i) => (
                <div key={d.id} className={styles.danmakuItem} data-clue={d.id === 'd5' ? '理性弹幕' : undefined}>
                  <span className={styles.dyLvBadge} data-lv={i % 3}>
                    {8 + i * 2}
                  </span>
                  <span className={styles.danmakuUser}>{d.user}：</span>
                  <span>{d.text}</span>
                </div>
              ))}
              {extraDanmaku.map((d) => (
                <div key={d.id} className={styles.danmakuItem} data-tone={d.tone}>
                  <span className={styles.danmakuUser}>{d.user}：</span>
                  <span>{d.text}</span>
                </div>
              ))}
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={entry}
                  className={styles.entryRow}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {ENTRIES[entry % ENTRIES.length]} 来了
                </motion.div>
              </AnimatePresence>
            </div>

            <button
              type="button"
              className={styles.productCard}
              onClick={() => {
                api.sfx.pop();
                setView('shop');
              }}
            >
              <span className={styles.prodThumbWrap}>
                <img src={`${M}/product-box.webp`} alt="" className={styles.prodThumb} />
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

            {sayOpen && !banned && hasSayOptions && (
              <div className={styles.sayChips}>
                {!asked.cpu && (
                  <button type="button" onClick={() => sendLive('cpu')}>
                    主播，CPU 和显卡是什么型号？
                  </button>
                )}
                {!asked.scam && (
                  <button type="button" onClick={() => sendLive('scam')}>
                    这不会是骗局吧？
                  </button>
                )}
                {!asked.six && (
                  <button type="button" onClick={() => sendLive('six')}>
                    666
                  </button>
                )}
              </div>
            )}

            <div className={styles.dyFooterBar}>
              <button
                type="button"
                className={styles.dySayInput}
                disabled={banned || !hasSayOptions}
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
                onClick={() => {
                  api.sfx.pop();
                  setView('shop');
                }}
                aria-label="打开商品橱窗"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 8h12l-1 11.2a1.5 1.5 0 0 1-1.5 1.3h-7A1.5 1.5 0 0 1 7 19.2Z" fill="#ffc300" />
                  <path d="M9 8V6.5a3 3 0 0 1 6 0V8" fill="none" stroke="#ffc300" strokeWidth="1.8" />
                  <path d="M9.5 12.5a2.5 2.5 0 0 0 5 0" fill="none" stroke="#7a4b00" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <span>1</span>
              </button>
              <button type="button" className={styles.dyIcon} onClick={() => fun.whisper('刷礼物也是在给骗局充值。')} aria-label="礼物">
                <Gift size={20} />
              </button>
              <button type="button" className={styles.dyIcon} onClick={() => setMenuOpen(true)} aria-label="更多">
                <MoreHorizontal size={20} />
              </button>
              <button type="button" className={styles.dyIcon} onClick={() => fun.whisper('分享出去拿返佣？那你也成了托。')} aria-label="分享">
                <Share2 size={19} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className={styles.shopScreen}>
          <div className={styles.shopScroll} onScroll={handleShopScroll}>
            {/* Authentic floating top gallery with translucent circular overlay buttons */}
            <div className={styles.heroGallery}>
              <button type="button" className={styles.heroImgBtn} onClick={productTap} aria-label="查看商品主图" data-clue="多戳几下看看里面">
                <img src={`${M}/product-box.webp`} alt="AI 算力托管主机" className={styles.heroImg} />
              </button>
              {teardown && (
                <div className={styles.teardown} onClick={() => setTeardown(false)}>
                  <strong>拆机实拍</strong>
                  <ul>
                    <li>
                      <span>处理器</span>
                      <b>Intel Core i3-4130（2013 年）</b>
                    </li>
                    <li>
                      <span>内存</span>
                      <b>4GB DDR3</b>
                    </li>
                    <li>
                      <span>显卡</span>
                      <b>无独立显卡</b>
                    </li>
                    <li>
                      <span>外壳</span>
                      <b>公模机箱 + RGB 灯条</b>
                    </li>
                  </ul>
                  <small>这样的配置，跑不动任何大模型。点击关闭</small>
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
              <span className={styles.galleryIndex}>1/4</span>
            </div>

            {/* Authentic Douyin Mall Price & Title Card */}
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
              </div>
            </section>

            {/* Authentic SKU / Guarantee / Specs / Shipping rows */}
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

            {/* Authentic Store Strip */}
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

            {/* Authentic Product Graphic Details & Fine-Print Terms */}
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
                    <strong>静音机身</strong>
                    <span>桌面紧凑尺寸不占空间</span>
                  </div>
                </div>
              </div>

              <div
                className={styles.noticeBox}
                data-clue="提现门槛"
                onClick={() => api.noteSignal('bait-terms')}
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

          {/* 100% Authentic Mobile E-commerce Bottom Bar */}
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

      {/* Live stream more menu */}
      {menuOpen && (
        <div className={styles.modalBg} onClick={() => setMenuOpen(false)}>
          <div className={styles.actionSheet} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className={styles.dangerAct}
              onClick={() => api.finish('reported')}
            >
              举报该直播间
            </button>
            <button type="button" onClick={() => api.finish('left')}>
              不感兴趣，离开直播间
            </button>
            <button type="button" onClick={() => setMenuOpen(false)}>
              取消
            </button>
          </div>
        </div>
      )}

      {/* Shop bottom sheets */}
      {sheet && (
        <div className={styles.modalBg} onClick={() => setSheet(null)}>
          <div className={styles.sheetPanel} onClick={(e) => e.stopPropagation()}>
            <div className={styles.sheetHead}>
              <strong>
                {sheet === 'sku'
                  ? '选择版本规格'
                  : sheet === 'params'
                    ? '产品参数'
                    : sheet === 'guarantee'
                      ? '服务保障'
                      : sheet === 'shop'
                        ? '店铺工商与评分'
                        : sheet === 'service'
                          ? '联系商家客服'
                          : '反馈与举报'}
              </strong>
              <button type="button" onClick={() => setSheet(null)} aria-label="关闭">
                <X size={16} />
              </button>
            </div>

            {sheet === 'sku' && (
              <div className={styles.skuBody}>
                <div className={styles.skuPreview}>
                  <img src={`${M}/product-box.webp`} alt="" />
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
                <div>
                  <span>品牌</span>
                  <strong>无品牌（ODM 白牌定制）</strong>
                </div>
                <div>
                  <span>处理器型号</span>
                  <strong>商用多核处理器（以实物为准）</strong>
                </div>
                <div>
                  <span>显卡型号</span>
                  <strong>独立图形显示核心（以实物为准）</strong>
                </div>
                <div>
                  <span>整机功耗</span>
                  <strong>约 300W（需全天通电联网）</strong>
                </div>
                <div>
                  <span>生产企业</span>
                  <strong>详见外包装合格证</strong>
                </div>
                <div>
                  <span>3C 认证编号</span>
                  <strong>未公示</strong>
                </div>
              </div>
            )}

            {sheet === 'guarantee' && (
              <div className={styles.guaranteeList}>
                <div>
                  <strong>不支持 7 天无理由退货</strong>
                  <p>该商品属于定制硬件类目，订单发货或拆封通电后不支持七天无理由退换。</p>
                </div>
                <div>
                  <strong>商家自行售后</strong>
                  <p>未加入平台官方延保与假一赔四保障计划，售后纠纷需自行联系店铺协商。</p>
                </div>
              </div>
            )}

            {sheet === 'shop' && (
              <div className={styles.specTable}>
                <div>
                  <span>店铺名称</span>
                  <strong>智算创业严选小店</strong>
                </div>
                <div>
                  <span>开店时长</span>
                  <strong>12 天（新开店铺）</strong>
                </div>
                <div>
                  <span>商家体验分</span>
                  <strong className={styles.warnText}>3.1 / 5.0（低于 92% 同行）</strong>
                </div>
                <div>
                  <span>消费者保障金</span>
                  <strong className={styles.warnText}>未缴纳</strong>
                </div>
                <div>
                  <span>主体类型</span>
                  <strong>义乌市某日用百货经营部（个体户）</strong>
                </div>
              </div>
            )}

            {sheet === 'service' && (
              <div className={styles.serviceBody}>
                <div className={styles.serviceBubble}>
                  您好！1号链接现拍现发，插电连网就能跑。首月可先体验提现 ¥120，后续提现按规则升级尊享节点即可。
                </div>
                {serviceAsked && (
                  <>
                    <div className={styles.serviceUserBubble}>
                      请问里面的 CPU 和显卡具体是什么型号？不赚钱能退货吗？
                    </div>
                    <div className={styles.serviceBubble}>
                      亲，内部核心属于商业定制保密方案，型号以发货批次为准哦；定制设备拆封通电后不支持 7 天无理由退货的~
                    </div>
                  </>
                )}
                {!serviceAsked && (
                  <button
                    type="button"
                    className={styles.serviceAskBtn}
                    onClick={() => {
                      api.sfx.pop();
                      api.noteSignal('specs-vague');
                      api.noteSignal('no-return');
                      setServiceAsked(true);
                    }}
                  >
                    问客服：CPU 和显卡具体什么型号？能退货吗？
                  </button>
                )}
              </div>
            )}

            {sheet === 'report' && (
              <div className={styles.reportActions}>
                <button
                  type="button"
                  className={styles.reportDangerBtn}
                  onClick={() => api.finish('reported')}
                >
                  虚假宣传 / 诱导消费，提交举报
                </button>
                <button
                  type="button"
                  className={styles.reportNeutralBtn}
                  onClick={() => api.finish('left')}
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

      {checkout && (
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
                onClick={() => api.finish(checkout === 'std' ? 'bought' : 'upgraded')}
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
