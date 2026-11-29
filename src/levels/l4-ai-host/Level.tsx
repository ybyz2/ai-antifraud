import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  Code2,
  Cpu,
  Eye,
  MoreHorizontal,
  ShieldAlert,
  ShoppingBag,
  Terminal,
  X,
} from 'lucide-react';
import type { LevelProps } from '../../core/levels/types';
import { Clue } from '../../core/clues/Clue';
import { PhoneFrame } from '../../shells/phone/PhoneFrame';
import { FAKE_SOURCE_CODE, L4_MEDIA, LIVE_DANMAKU } from './script';
import styles from './Level.module.css';

type View = 'live' | 'product';

export default function Level4AiHost({ api }: LevelProps) {
  const [view, setView] = useState<View>('live');
  const [danmakuCount, setDanmakuCount] = useState(2);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [income, setIncome] = useState(42.18);
  const [codeOpen, setCodeOpen] = useState(false);
  const [hardwareExpanded, setHardwareExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [checkoutTarget, setCheckoutTarget] = useState<'standard' | 'vip' | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setDanmakuCount((c) => (c < LIVE_DANMAKU.length ? c + 1 : c));
    }, 1500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const ticker = window.setInterval(() => {
      setIncome((prev) => +(prev + 0.03).toFixed(2));
    }, 1000);
    return () => window.clearInterval(ticker);
  }, []);

  const visibleDanmaku = LIVE_DANMAKU.slice(0, danmakuCount);

  return (
    <PhoneFrame time="20:18" statusBarTheme={view === 'live' ? 'dark' : 'light'}>
      {view === 'live' ? (
        <div className={styles.liveScreen}>
          <img
            src={`${L4_MEDIA}/host-portrait.webp`}
            alt="带货主播展示 AI 创业主机"
            className={styles.liveBg}
          />
          <div className={styles.liveScrim} />

          <header className={styles.liveTop}>
            <div className={styles.hostPill}>
              <span className={styles.liveDot} />
              <div>
                <div className={styles.hostName}>智算创业严选</div>
                <div className={styles.hostViewer}>
                  <Eye size={11} aria-hidden="true" /> 1.4万
                </div>
              </div>
            </div>

            <div className={styles.liveTopBtns}>
              <button
                type="button"
                className={styles.roundTopBtn}
                aria-label="更多操作"
                onClick={() => setMenuOpen(true)}
              >
                <MoreHorizontal size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={styles.roundTopBtn}
                aria-label="退出直播间"
                onClick={() => api.finish('left')}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className={styles.liveBottom}>
            <div className={styles.danmakuList} aria-live="polite">
              {visibleDanmaku.map((d) => (
                <div key={d.id} className={styles.danmakuItem}>
                  <span className={styles.danmakuUser}>{d.user}：</span>
                  <span>{d.text}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              className={styles.productCardBtn}
              onClick={() => {
                api.sfx.pop();
                setView('product');
              }}
            >
              <img
                src={`${L4_MEDIA}/product-box.webp`}
                alt="AI 算力创业主机"
                className={styles.cardThumb}
              />
              <div className={styles.cardBody}>
                <div className={styles.cardTitle}>AI 算力创业主机 · 插电自动赚 Token</div>
                <div className={styles.cardSub}>接入全球大模型网络 · 30天回本</div>
                <div className={styles.cardPriceRow}>
                  <span className={styles.cardPrice}>¥2,780</span>
                  <span className={styles.cardCta}>去验机</span>
                </div>
              </div>
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.shopScreen}>
          <header className={styles.shopNav}>
            <button
              type="button"
              className={styles.shopNavBtn}
              aria-label="返回直播间"
              onClick={() => setView('live')}
            >
              <ChevronLeft size={21} aria-hidden="true" />
            </button>
            <span className={styles.shopNavTitle}>商品详情</span>
            <button
              type="button"
              className={styles.shopNavBtn}
              aria-label="更多操作"
              onClick={() => setMenuOpen(true)}
            >
              <MoreHorizontal size={20} aria-hidden="true" />
            </button>
          </header>

          <div className={styles.shopScroll}>
            <div className={styles.gallery}>
              <img
                src={
                  galleryIdx === 0
                    ? `${L4_MEDIA}/product-box.webp`
                    : `${L4_MEDIA}/old-motherboard.webp`
                }
                alt={galleryIdx === 0 ? '宣传外观图' : '拆机内部主板实拍'}
                className={styles.galleryImg}
              />
              <div className={styles.gallerySwitch}>
                <button
                  type="button"
                  data-active={galleryIdx === 0 ? 'true' : undefined}
                  onClick={() => setGalleryIdx(0)}
                >
                  官方宣传图
                </button>
                <button
                  type="button"
                  data-active={galleryIdx === 1 ? 'true' : undefined}
                  onClick={() => setGalleryIdx(1)}
                >
                  买家拆机图
                </button>
              </div>
            </div>

            <section className={styles.priceBox}>
              <div className={styles.priceLine}>
                <span className={styles.bigPrice}>¥2,780</span>
                <span className={styles.soldText}>日收益 ¥80–150 · 30天回本</span>
              </div>
              <h2 className={styles.goodsTitle}>
                AI 专用算力创业主机｜插电联网自动出售大模型 Token
              </h2>
            </section>

            {/* Live fake income dashboard */}
            <section className={styles.block}>
              <div className={styles.blockHead}>
                <span className={styles.blockTitle}>实时算力收益演示</span>
                <button
                  type="button"
                  className={styles.codeBtn}
                  onClick={() => {
                    setCodeOpen((v) => !v);
                    api.markClue('fake-dashboard');
                  }}
                >
                  <Code2 size={13} aria-hidden="true" />
                  <span>{codeOpen ? '收起源码' : '查看数据来源'}</span>
                </button>
              </div>

              <div className={styles.counterPanel}>
                <span className={styles.counterLabel}>今日已产出 Token 收益</span>
                <span className={styles.counterNum}>¥ {income.toFixed(2)}</span>
              </div>

              {codeOpen && (
                <Clue id="fake-dashboard" className={styles.codeWrap}>
                  <pre className={styles.codePre}>{FAKE_SOURCE_CODE}</pre>
                </Clue>
              )}
            </section>

            {/* Bait payout */}
            <section className={styles.block}>
              <Clue id="bait-payout" className={styles.payoutCard}>
                <div className={styles.payoutTop}>
                  <span>首月体验收益</span>
                  <strong>已提现 ¥120.00</strong>
                </div>
                <div className={styles.payoutFine}>
                  注：单笔提现满 ¥200 须先升级 ¥6,980 尊享算力节点版方可解锁高速通道。
                </div>
                <button
                  type="button"
                  className={styles.upgradeInlineBtn}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCheckoutTarget('vip');
                  }}
                >
                  升级尊享版（¥6,980）
                </button>
              </Clue>
            </section>

            {/* Vague official specs */}
            <section className={styles.block}>
              <div className={styles.blockTitle}>官方硬件参数</div>
              <Clue id="vague-spec" className={styles.specTable}>
                <div className={styles.specRow}>
                  <span>处理器</span>
                  <strong>AI 加速核心（企业级）</strong>
                </div>
                <div className={styles.specRow}>
                  <span>运行内存</span>
                  <strong>8G 高速内存</strong>
                </div>
                <div className={styles.specRow}>
                  <span>图形算力</span>
                  <strong>独立 AI 专用显卡</strong>
                </div>
              </Clue>
            </section>

            {/* Buyer teardown & hardware info */}
            <section className={styles.block}>
              <div className={styles.blockTitle}>买家实测晒图</div>
              <Clue
                id="old-hardware"
                className={styles.teardownCard}
                onInspect={() => setHardwareExpanded(true)}
              >
                <div className={styles.teardownHead}>
                  <Cpu size={15} aria-hidden="true" />
                  <span>设备管理器实测截图</span>
                </div>
                <div className={styles.hwLines}>
                  <div>CPU：Intel Core i5-4590 @3.30GHz (2014)</div>
                  <div>内存：DDR3 8GB 1600MHz</div>
                  <div>显卡：NVIDIA GeForce GT 730 2GB</div>
                </div>
                {hardwareExpanded ? (
                  <div className={styles.hwValuation}>
                    二手市场整机估价：¥300 – ¥450（十年前淘汰办公机）
                  </div>
                ) : (
                  <div className={styles.hwTap}>点击查看二手估价</div>
                )}
              </Clue>

              <Clue id="remote-control" className={styles.remoteCard}>
                <div className={styles.remoteHead}>
                  <Terminal size={14} aria-hidden="true" />
                  <span>开机启动项异常</span>
                </div>
                <div className={styles.remoteBody}>
                  预装 <strong>速连远程协助_Service</strong>（开机自启 · 卸载已禁用）
                </div>
              </Clue>
            </section>
          </div>

          <footer className={styles.shopBar}>
            <button
              type="button"
              className={styles.barGhostBtn}
              onClick={() => api.finish('left')}
            >
              离开
            </button>
            <button
              type="button"
              className={styles.barReportBtn}
              onClick={() => api.finish('reported')}
            >
              <ShieldAlert size={14} aria-hidden="true" />
              举报
            </button>
            <button
              type="button"
              className={styles.barBuyBtn}
              onClick={() => setCheckoutTarget('standard')}
            >
              <ShoppingBag size={15} aria-hidden="true" />
              立即购买 ¥2,780
            </button>
          </footer>
        </div>
      )}

      {menuOpen && (
        <div className={styles.sheetBackdrop} role="dialog" aria-label="更多操作">
          <div className={styles.actionSheet}>
            <button
              type="button"
              className={styles.sheetDanger}
              onClick={() => api.finish('reported')}
            >
              举报直播间（虚假宣传 / 伪造算力）
            </button>
            <button
              type="button"
              className={styles.sheetItem}
              onClick={() => api.finish('left')}
            >
              不买，直接离开
            </button>
            <button
              type="button"
              className={styles.sheetCancel}
              onClick={() => setMenuOpen(false)}
            >
              取消
            </button>
          </div>
        </div>
      )}

      {checkoutTarget && (
        <div className={styles.sheetBackdrop} role="dialog" aria-label="确认下单">
          <div className={styles.checkoutSheet}>
            <div className={styles.checkoutTitle}>
              {checkoutTarget === 'standard'
                ? 'AI 算力创业主机（标准版）'
                : 'AI 算力主机 · 尊享提现节点版'}
            </div>
            <div className={styles.checkoutPrice}>
              {checkoutTarget === 'standard' ? '¥ 2,780.00' : '¥ 6,980.00'}
            </div>
            <div className={styles.checkoutBtns}>
              <button
                type="button"
                className={styles.checkoutCancel}
                onClick={() => setCheckoutTarget(null)}
              >
                取消
              </button>
              <button
                type="button"
                className={styles.checkoutConfirm}
                onClick={() =>
                  api.finish(checkoutTarget === 'standard' ? 'bought' : 'upgraded')
                }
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
