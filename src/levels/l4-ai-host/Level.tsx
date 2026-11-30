import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  Code2,
  Eye,
  MoreHorizontal,
  ShieldAlert,
  ShoppingBag,
  Terminal,
  X,
} from 'lucide-react';
import type { LevelProps } from '../../core/levels/types';
import { PhoneFrame } from '../../shells/phone/PhoneFrame';
import styles from './Level.module.css';

const M = './media/l4-ai-host';

const DANMAKU = [
  { id: 'd1', user: '风清扬', text: '上个月买了两台，今天已经回本一半了！' },
  { id: 'd2', user: '小鹿同学', text: '插上网线真能自动卖 Token 吗？' },
  { id: 'd3', user: '宝妈副业日记', text: '刚提现 120 秒到支付宝，准备再拍一台' },
  { id: 'd4', user: '电子厂阿强', text: '3号链接还有现货吗？' },
  { id: 'd5', user: '冷静吃瓜', text: '为什么商品页不敢写 CPU 和显卡具体型号？' },
];

export default function Level4AiHost({ api }: LevelProps) {
  const [view, setView] = useState<'live' | 'shop'>('live');
  const [danmakuCount, setDanmakuCount] = useState(2);
  const [income, setIncome] = useState(42.18);
  const [xrayPct, setXrayPct] = useState(18);
  const [codeOpen, setCodeOpen] = useState(false);
  const [bootOpen, setBootOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [checkout, setCheckout] = useState<'std' | 'vip' | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setDanmakuCount((c) => (c < DANMAKU.length ? c + 1 : c));
    }, 1500);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIncome((v) => +(v + 0.03).toFixed(2));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleXrayChange = (val: number) => {
    setXrayPct(val);
    if (val >= 55) {
      api.noteSignal('old-board');
      api.setWhisper('滑开外壳一看：里面是 2014 年的 i5-4590 老主板与 GT 730 亮机卡。');
    }
  };

  return (
    <PhoneFrame time="20:18" statusBarTheme={view === 'live' ? 'dark' : 'light'}>
      {view === 'live' ? (
        <div className={styles.liveScreen}>
          <img src={`${M}/host-portrait.webp`} alt="" className={styles.liveBg} />
          <div className={styles.liveScrim} />

          <header className={styles.liveTop}>
            <div className={styles.hostPill}>
              <img src={`${M}/product-box.webp`} alt="" className={styles.hostMiniAvatar} />
              <div>
                <div className={styles.hostName}>智算创业严选</div>
                <div className={styles.hostViewer}>
                  <Eye size={11} /> 1.4万本场点赞
                </div>
              </div>
              <span className={styles.dyFollowBtn}>关注</span>
            </div>

            <div className={styles.topBtns}>
              <span className={styles.onlinePill}>1.4万</span>
              <button
                type="button"
                className={styles.roundBtn}
                onClick={() => setMenuOpen(true)}
                aria-label="更多"
              >
                <MoreHorizontal size={18} />
              </button>
              <button
                type="button"
                className={styles.roundBtn}
                onClick={() => api.finish('left')}
                aria-label="关闭直播间"
              >
                <X size={18} />
              </button>
            </div>
          </header>

          <div className={styles.liveTicker}>
            <span>后台演示收益</span>
            <strong>¥ {income.toFixed(2)} ↑</strong>
          </div>

          <div className={styles.liveBottom}>
            <div className={styles.danmakuList}>
              {DANMAKU.slice(0, danmakuCount).map((d, i) => (
                <div key={d.id} className={styles.danmakuItem}>
                  <span className={styles.dyLvBadge}>Lv.{8 + i * 2}</span>
                  <span className={styles.danmakuUser}>{d.user}：</span>
                  <span>{d.text}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              className={styles.productCard}
              onClick={() => {
                api.sfx.pop();
                setView('shop');
              }}
            >
              <img src={`${M}/product-box.webp`} alt="" className={styles.prodThumb} />
              <div className={styles.prodMeta}>
                <div className={styles.prodTitle}>1号链接 · AI 算力创业主机</div>
                <div className={styles.prodSub}>插电卖 Token · 30 天回本</div>
                <div className={styles.prodBottom}>
                  <span className={styles.prodPrice}>¥2,780</span>
                  <span className={styles.prodCta}>抢购</span>
                </div>
              </div>
            </button>

            <div className={styles.dyFooterBar}>
              <div className={styles.dySayInput}>说点什么…</div>
              <button
                type="button"
                className={styles.dyCartBtn}
                onClick={() => {
                  api.sfx.pop();
                  setView('shop');
                }}
                aria-label="打开商品小黄车"
              >
                <ShoppingBag size={17} />
                <span>1</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className={styles.shopScreen}>
          <header className={styles.shopNav}>
            <button type="button" className={styles.navIconBtn} onClick={() => setView('live')}>
              <ChevronLeft size={21} />
            </button>
            <span className={styles.navTitle}>商品与买家实测</span>
            <button type="button" className={styles.navIconBtn} onClick={() => setMenuOpen(true)}>
              <MoreHorizontal size={20} />
            </button>
          </header>

          <div className={styles.shopScroll}>
            {/* Interactive Before/After X-Ray Teardown Slider */}
            <div className={styles.xrayBox}>
              <img src={`${M}/product-box.webp`} alt="宣传外观" className={styles.xrayImg} />
              <div
                className={styles.xrayReveal}
                style={{ clipPath: `inset(0 ${100 - xrayPct}% 0 0)` }}
              >
                <img src={`${M}/old-motherboard.webp`} alt="拆机主板" className={styles.xrayImg} />
                <div className={styles.xraySpecTag}>
                  i5-4590 (2014) · GT 730 · 估价 ¥320
                </div>
              </div>
              <div className={styles.xrayDivider} style={{ left: `${xrayPct}%` }} />
              <input
                type="range"
                min={0}
                max={100}
                value={xrayPct}
                aria-label="左右滑动对比宣传外壳与买家拆机主板"
                className={styles.xrayRange}
                onChange={(e) => handleXrayChange(Number(e.target.value))}
              />
              <div className={styles.xrayLabels}>
                <span>← 买家拆机实拍</span>
                <span>官方 RGB 宣传图 →</span>
              </div>
            </div>

            <section className={styles.priceBlock}>
              <div className={styles.priceRow}>
                <span className={styles.bigPrice}>¥2,780</span>
                <span className={styles.roiTag}>号称 30 天回本</span>
              </div>
              <h2>AI 专用算力创业主机｜插电联网自动出售大模型 Token</h2>
              <div className={styles.vagueSpecs}>
                <span>处理器：企业级 AI 加速核心</span>
                <span>显卡：独立 AI 专用算力卡</span>
              </div>
            </section>

            {/* Fake Live Earnings Dashboard + Source Code Flip */}
            <section className={styles.sectionBox}>
              <div className={styles.secHead}>
                <span>实时算力收益演示</span>
                <button
                  type="button"
                  className={styles.codeToggleBtn}
                  onClick={() => {
                    api.sfx.pop();
                    api.noteSignal('fake-code');
                    setCodeOpen((v) => !v);
                  }}
                >
                  <Code2 size={13} />
                  <span>{codeOpen ? '看面板' : 'F12 看源码'}</span>
                </button>
              </div>

              {!codeOpen ? (
                <div className={styles.counterBox}>
                  <span>今日已产出 Token 收益</span>
                  <strong>¥ {income.toFixed(2)}</strong>
                </div>
              ) : (
                <pre className={styles.codeBlock}>{`// 后台收益前端脚本（未连接任何 GPU 节点）
setInterval(() => {
  fakeBalance += 0.03; // 每秒固定加三分钱
  renderCounter(fakeBalance);
}, 1000);`}</pre>
              )}
            </section>

            {/* Bait Payout + Upgrade Trap */}
            <section className={styles.sectionBox}>
              <div className={styles.baitCard}>
                <div className={styles.baitTop}>
                  <span>首月体验返现</span>
                  <strong>已提现 ¥120.00</strong>
                </div>
                <p>
                  注：累计提现满 ¥200 须升级 <strong>¥6,980 尊享算力节点版</strong> 解锁提现通道。
                </p>
                <button
                  type="button"
                  className={styles.upgradeBtn}
                  onClick={() => {
                    api.noteSignal('bait-upgrade');
                    setCheckout('vip');
                  }}
                >
                  升级尊享版（¥6,980）
                </button>
              </div>
            </section>

            {/* Startup Services Inspection */}
            <section className={styles.sectionBox}>
              <button
                type="button"
                className={styles.bootToggle}
                onClick={() => {
                  api.sfx.pop();
                  api.noteSignal('remote-svc');
                  setBootOpen((v) => !v);
                }}
              >
                <Terminal size={15} />
                <span>买家反馈：查看该主机开机自启项</span>
              </button>
              {bootOpen && (
                <div className={styles.bootDetail}>
                  预装隐藏服务 <code>SuLian_Remote_Service.exe</code>（开机自启 · 卸载权限已锁定），商家可随时远程接管设备。
                </div>
              )}
            </section>
          </div>

          <footer className={styles.shopBar}>
            <button
              type="button"
              className={styles.leaveBtn}
              onClick={() => api.finish('left')}
            >
              划走
            </button>
            <button
              type="button"
              className={styles.reportBtn}
              onClick={() => api.finish('reported')}
            >
              <ShieldAlert size={14} />
              <span>举报</span>
            </button>
            <button
              type="button"
              className={styles.buyBtn}
              onClick={() => setCheckout('std')}
            >
              <ShoppingBag size={14} />
              <span>立即购买 ¥2,780</span>
            </button>
          </footer>
        </div>
      )}

      {menuOpen && (
        <div className={styles.modalBg} onClick={() => setMenuOpen(false)}>
          <div className={styles.actionSheet} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className={styles.dangerAct}
              onClick={() => api.finish('reported')}
            >
              举报直播间（虚假算力 / 老旧翻新）
            </button>
            <button type="button" onClick={() => api.finish('left')}>
              不买，直接划走
            </button>
            <button type="button" onClick={() => setMenuOpen(false)}>
              取消
            </button>
          </div>
        </div>
      )}

      {checkout && (
        <div className={styles.modalBg} onClick={() => setCheckout(null)}>
          <div className={styles.payBox} onClick={(e) => e.stopPropagation()}>
            <div className={styles.payTitle}>
              {checkout === 'std' ? 'AI 算力创业主机（标准版）' : 'AI 算力主机 · 尊享提现节点版'}
            </div>
            <div className={styles.payAmount}>
              {checkout === 'std' ? '¥ 2,780.00' : '¥ 6,980.00'}
            </div>
            <div className={styles.payBtns}>
              <button type="button" className={styles.cancelBtn} onClick={() => setCheckout(null)}>
                算了不买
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
