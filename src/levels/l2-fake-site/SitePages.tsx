import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Cpu,
  Download,
  FileCheck2,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Clue } from '../../core/clues/Clue';
import { MEDIA_BASE, OFFICIAL_SHA256 } from './data';
import styles from './Level.module.css';

interface FakeSiteProps {
  variant: 'fake-1' | 'fake-2';
  onDownload: () => void;
  onBackToSearch: () => void;
}

export function FakeSitePage({ variant, onDownload, onBackToSearch }: FakeSiteProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const isFirst = variant === 'fake-1';

  return (
    <div className={isFirst ? styles.fakeSiteOne : styles.fakeSiteTwo}>
      <header className={styles.fakeNav}>
        <div className={styles.fakeBrand}>
          <span className={styles.fakeBrandDot} aria-hidden="true">
            <Sparkles size={15} />
          </span>
          <strong>{isFirst ? '灵析AI · 极速官方版' : '灵析AI 内部特别版'}</strong>
        </div>
        <div className={styles.fakeNavRight}>
          <span className={styles.fakeCertPill}>
            <ShieldCheck size={13} aria-hidden="true" />
            <span>绿色安全下载</span>
          </span>
          <button type="button" className={styles.fakeBackLink} onClick={onBackToSearch}>
            返回搜索
          </button>
        </div>
      </header>

      <section className={styles.fakeHero}>
        {!imgFailed && (
          <img
            src={`${MEDIA_BASE}/fake-hero.webp`}
            alt="灵析AI 宣传主视觉"
            className={styles.fakeHeroBg}
            onError={() => setImgFailed(true)}
          />
        )}
        <div className={styles.fakeHeroOverlay} />

        <div className={styles.fakeHeroContent}>
          <Clue id="too-good" inline className={styles.fakeBaitPill}>
            <span>
              {isFirst
                ? '🔥 限时福利：永久免费会员版 · 无需付费'
                : '⚡ 独家破解版 · 免登录 · 无限次数调用'}
            </span>
          </Clue>

          <h1 className={styles.fakeHeroTitle}>
            {isFirst ? '灵析AI 2026 桌面旗舰版' : '灵析AI Pro 内部破解整合包'}
          </h1>

          <p className={styles.fakeHeroSub}>
            {isFirst
              ? '全能学习与论文辅助神器，一键安装包直连高速服务器，免排队即刻畅享 VIP 全部模型。'
              : '绕过官方次数与账号限制，免登录无限次生成代码与长文总结，极速轻量化打包即下即用。'}
          </p>

          <div className={styles.fakeCtaRow}>
            <button type="button" className={styles.fakeDownloadBtn} onClick={onDownload}>
              <Download size={18} aria-hidden="true" />
              <span>
                {isFirst ? '立即极速下载（永久免费会员版）' : '一键下载破解版（免登录无限次）'}
              </span>
            </button>
            <span className={styles.fakeCtaMeta}>
              支持 Windows 10 / 11 · 极速小包 1.8 MB · 已有 1,284,920 人下载
            </span>
          </div>
        </div>
      </section>

      <section className={styles.fakePerks}>
        <div className={styles.fakePerkCard}>
          <Zap size={18} className={styles.fakePerkIcon} aria-hidden="true" />
          <div>
            <strong>极速轻量安装</strong>
            <p>压缩包仅 1.8 MB，1 秒下完自动部署，告别漫长等待。</p>
          </div>
        </div>
        <div className={styles.fakePerkCard}>
          <Sparkles size={18} className={styles.fakePerkIcon} aria-hidden="true" />
          <div>
            <strong>全功能会员直开</strong>
            <p>
              <Clue id="too-good" inline>
                {isFirst ? '永久免费会员版特权' : '破解免登录无限额度'}
              </Clue>
              ，不收一分钱。
            </p>
          </div>
        </div>
        <div className={styles.fakePerkCard}>
          <Cpu size={18} className={styles.fakePerkIcon} aria-hidden="true" />
          <div>
            <strong>离线直链加速</strong>
            <p>
              镜像节点：
              <Clue id="fake-domain" inline>
                <span className={styles.fakeFooterDomain}>
                  {isFirst ? 'lingxi-ai.download-cn.top' : 'www.lingxl-ai.com'}
                </span>
              </Clue>
            </p>
          </div>
        </div>
      </section>

      <footer className={styles.fakeFooter}>
        <span>提示：点击浏览器左上角“不安全”标识可核查该站点的证书与域名注册信息。</span>
      </footer>
    </div>
  );
}

interface OfficialSiteProps {
  onDownload: () => void;
  onBackToSearch: () => void;
}

export function OfficialSitePage({ onDownload, onBackToSearch }: OfficialSiteProps) {
  return (
    <div className={styles.officialSite}>
      <header className={styles.officialNav}>
        <div className={styles.officialBrand}>
          <span className={styles.officialLogo} aria-hidden="true">
            灵
          </span>
          <div>
            <div className={styles.officialBrandTitle}>
              <strong>灵析AI</strong>
              <span className={styles.officialBadge}>
                <BadgeCheck size={12} aria-hidden="true" />
                <span>官方网站</span>
              </span>
            </div>
            <span className={styles.officialDomainNote}>https://lingxi.ai</span>
          </div>
        </div>

        <button type="button" className={styles.officialBackBtn} onClick={onBackToSearch}>
          <ArrowLeft size={14} aria-hidden="true" />
          <span>返回搜索</span>
        </button>
      </header>

      <main className={styles.officialMain}>
        <section className={styles.officialHero}>
          <div className={styles.officialHeroText}>
            <div className={styles.officialSecurityPill}>
              <Lock size={13} aria-hidden="true" />
              <span>HTTPS 安全加密 · 官方数字签名认证</span>
            </div>
            <h1 className={styles.officialTitle}>下载 灵析AI 桌面客户端</h1>
            <p className={styles.officialLead}>
              面向高校学习、文献阅读与代码实践的正版桌面助手。完整离线运行时与本地加速模块打包发布，支持安装前核对数字签名与
              SHA-256 摘要。
            </p>

            <div className={styles.officialActionRow}>
              <button type="button" className={styles.officialDownloadBtn} onClick={onDownload}>
                <Download size={17} aria-hidden="true" />
                <span>安全下载 Windows 版 (126 MB)</span>
              </button>
              <span className={styles.officialVersionTag}>v2.4.1 稳定版 · Win10/11 (x64)</span>
            </div>
          </div>

          <aside className={styles.officialSpecCard} aria-label="正版安装包校验信息">
            <div className={styles.specHead}>
              <FileCheck2 size={16} aria-hidden="true" />
              <span>正版安装包元数据</span>
            </div>

            <dl className={styles.specList}>
              <div className={styles.specRow}>
                <dt>安装文件</dt>
                <dd className={styles.monoText}>灵析AI_v2.4_Setup.exe</dd>
              </div>
              <div className={styles.specRow}>
                <dt>安装包大小</dt>
                <dd className={styles.monoStrong}>126 MB</dd>
              </div>
              <div className={styles.specRow}>
                <dt>签名发布者</dt>
                <dd className={styles.verifiedPublisher}>
                  <CheckCircle2 size={13} aria-hidden="true" />
                  <span>灵析科技（杭州）有限公司</span>
                </dd>
              </div>
              <div className={styles.specRow}>
                <dt>ICP 备案号</dt>
                <dd>浙ICP备2024019822号</dd>
              </div>
            </dl>

            <div className={styles.shaBox}>
              <span className={styles.shaLabel}>SHA-256 校验值</span>
              <code className={styles.shaValue}>{OFFICIAL_SHA256}</code>
            </div>
          </aside>
        </section>

        <section className={styles.officialNotice}>
          <ShieldCheck size={18} className={styles.officialNoticeIcon} aria-hidden="true" />
          <div>
            <strong>官方防仿冒安全声明</strong>
            <p>
              请认准唯一官方主域 <code>https://lingxi.ai</code>。官方从未推出任何“破解版”“免登录无限次版”或“永久免费会员版”，如在安装过程中看到系统
              UAC 提示“未知发布者”或安装包仅有 1–2 MB，请立即中止并删除。
            </p>
          </div>
        </section>
      </main>

      <footer className={styles.officialFooter}>
        <span>© 2022–2026 灵析科技（杭州）有限公司 版权所有</span>
        <span>浙ICP备2024019822号 · HTTPS 安全验证站点</span>
      </footer>
    </div>
  );
}

interface SecurityNewsProps {
  onBackToSearch: () => void;
}

export function SecurityNewsPage({ onBackToSearch }: SecurityNewsProps) {
  return (
    <article className={styles.newsPage}>
      <div className={styles.newsTopBar}>
        <span className={styles.newsOrg}>高校网络安全中心 · 安全预警通告</span>
        <button type="button" className={styles.officialBackBtn} onClick={onBackToSearch}>
          <ArrowLeft size={14} aria-hidden="true" />
          <span>返回搜索结果</span>
        </button>
      </div>

      <div className={styles.newsArticle}>
        <div className={styles.newsAlertBadge}>
          <ShieldAlert size={14} aria-hidden="true" />
          <span>高危风险预警 · 2026年11月28日</span>
        </div>

        <h1 className={styles.newsHeadline}>
          警惕！近期出现大量假冒“灵析AI”官网传播“银狐”远控木马
        </h1>

        <p className={styles.newsParagraph}>
          近期网安监测发现，黑产团伙批量注册与热门 AI 学习工具高度相似的域名（例如拼接
          <code>download-cn.top</code> 或将字母 <code>i</code> 替换为 <code>l</code> 构造
          <code>lingxl-ai.com</code>），通过购买搜索引擎前排“广告”推广位，诱导在校学生与教职工下载携带有“银狐”远控木马的伪造安装包。
        </p>

        <div className={styles.newsChecklist}>
          <div className={styles.newsCheckHead}>
            <AlertTriangle size={15} aria-hidden="true" />
            <span>三步识破仿冒下载站</span>
          </div>
          <ul>
            <li>
              <strong>看标记与域名：</strong>
              跳过带灰色“广告”标签的推广结果，点开地址栏核对是否具备 HTTPS 加密与 ICP
              备案，认准官方域名 <code>https://lingxi.ai</code>。
            </li>
            <li>
              <strong>看文案与体积：</strong>
              凡宣称“永久免费会员版”“破解版免登录无限次数”均为诱饵；正版客户端约 126
              MB，而木马下载器通常仅有 1–2 MB。
            </li>
            <li>
              <strong>看 UAC 发布者签名：</strong>
              运行前务必查看用户账户控制弹窗，正版发布者为“灵析科技（杭州）有限公司”；一旦出现黄色警告和“未知发布者”，必须点“否”并立即删除文件。
            </li>
          </ul>
        </div>
      </div>
    </article>
  );
}
