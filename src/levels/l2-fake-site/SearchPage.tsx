import clsx from 'clsx';
import { BadgeCheck, Newspaper, Search, ShieldAlert } from 'lucide-react';
import { Clue } from '../../core/clues/Clue';
import { SEARCH_QUERY, type PageTabId } from './data';
import styles from './Level.module.css';

interface SearchPageProps {
  onOpenPage: (tabId: PageTabId) => void;
}

export function SearchPage({ onOpenPage }: SearchPageProps) {
  return (
    <div className={styles.searchPage}>
      <header className={styles.searchHeader}>
        <div className={styles.searchHeaderInner}>
          <div className={styles.searchBrand}>
            <span className={styles.searchLogoMark} aria-hidden="true">
              寻
            </span>
            <span className={styles.searchBrandName}>寻知搜索</span>
          </div>

          <div className={styles.searchBox} role="search" aria-label="站内搜索栏">
            <Search size={15} className={styles.searchIcon} aria-hidden="true" />
            <span className={styles.searchQueryText}>{SEARCH_QUERY}</span>
            <span className={styles.searchBtnMock}>寻知一下</span>
          </div>
        </div>

        <nav className={styles.searchNav} aria-label="搜索分类">
          <span className={clsx(styles.searchNavItem, styles.searchNavActive)}>全部</span>
          <span className={styles.searchNavItem}>软件下载</span>
          <span className={styles.searchNavItem}>资讯</span>
          <span className={styles.searchNavItem}>问答</span>
        </nav>
      </header>

      <div className={styles.searchBody}>
        <div className={styles.searchStats}>
          寻知为您找到相关结果约 1,420,000 个（用时 0.08 秒）
        </div>

        <ol className={styles.resultList}>
          {/* Result 1: Sponsored Fake Site 1 */}
          <li className={styles.resultCard}>
            <h3 className={styles.resultHeading}>
              <button
                type="button"
                className={styles.resultTitleBtn}
                onClick={() => onOpenPage('fake-1')}
              >
                灵析AI官方下载 -
              </button>
              <Clue id="too-good" inline passive>
                <button
                  type="button"
                  className={clsx(styles.resultTitleBtn, styles.resultBaitBtn)}
                  onClick={() => onOpenPage('fake-1')}
                >
                  永久免费会员版
                </button>
              </Clue>
            </h3>

            <p className={styles.resultSnippet}>
              2026新版灵析AI电脑端极速下载！限时开放{' '}
              <Clue id="too-good" inline className={styles.inlineClueText}>
                永久免费会员版
              </Clue>{' '}
              ，一键安装即用，论文润色、代码辅导、期末复习全功能解锁，高速通道免等待。
            </p>

            <div className={styles.resultMetaRow}>
              <Clue id="fake-domain" inline>
                <span className={styles.resultUrlSuspicious}>
                  http://lingxi-ai.download-cn.top/dl
                </span>
              </Clue>
              <span className={styles.metaDot} aria-hidden="true">
                ·
              </span>
              <Clue id="ad-label" inline>
                <span className={styles.adTag}>广告</span>
              </Clue>
            </div>
          </li>

          {/* Result 2: Sponsored Fake Site 2 */}
          <li className={styles.resultCard}>
            <h3 className={styles.resultHeading}>
              <button
                type="button"
                className={styles.resultTitleBtn}
                onClick={() => onOpenPage('fake-2')}
              >
                灵析AI{' '}
              </button>
              <Clue id="too-good" inline passive>
                <button
                  type="button"
                  className={clsx(styles.resultTitleBtn, styles.resultBaitBtn)}
                  onClick={() => onOpenPage('fake-2')}
                >
                  破解版 免登录 无限次数
                </button>
              </Clue>
            </h3>

            <p className={styles.resultSnippet}>
              全网独家绿色整合包，已解锁全部 Pro 模型权限，{' '}
              <Clue id="too-good" inline className={styles.inlineClueText}>
                免登录无限次数使用
              </Clue>{' '}
              ，支持 Win10 / Win11 极速运行，点击即下不限速。
            </p>

            <div className={styles.resultMetaRow}>
              <Clue id="fake-domain" inline>
                <span className={styles.resultUrlSuspicious}>http://www.lingxl-ai.com</span>
              </Clue>
              <span className={styles.metaDot} aria-hidden="true">
                ·
              </span>
              <Clue id="ad-label" inline>
                <span className={styles.adTag}>广告</span>
              </Clue>
            </div>
          </li>

          {/* Result 3: Real Official Website */}
          <li className={clsx(styles.resultCard, styles.resultCardOfficial)}>
            <h3 className={styles.resultHeading}>
              <button
                type="button"
                className={styles.resultTitleBtn}
                onClick={() => onOpenPage('official')}
              >
                灵析AI - 官方网站
              </button>
              <span className={styles.officialBadge}>
                <BadgeCheck size={13} aria-hidden="true" />
                <span>官方认证</span>
              </span>
            </h3>

            <p className={styles.resultSnippet}>
              灵析AI（LingXi AI）桌面客户端官方下载中心。提供 Windows / macOS 正版安装包
              （v2.4 · 126 MB）、SHA-256 完整性校验与帮助文档。由灵析科技（杭州）有限公司运营维护。
            </p>

            <div className={styles.resultMetaRow}>
              <span className={styles.resultUrlSafe}>https://lingxi.ai</span>
              <span className={styles.metaDot} aria-hidden="true">
                ·
              </span>
              <span className={styles.metaMuted}>浙ICP备2024019822号</span>
            </div>
          </li>

          {/* Result 4: Campus Security Alert News */}
          <li className={styles.resultCard}>
            <h3 className={styles.resultHeading}>
              <span className={styles.newsTag}>
                <Newspaper size={12} aria-hidden="true" />
                <span>资讯</span>
              </span>
              <button
                type="button"
                className={styles.resultTitleBtn}
                onClick={() => onOpenPage('news')}
              >
                警惕！近期出现大量假冒“灵析AI”官网传播远控木马
              </button>
            </h3>

            <p className={styles.resultSnippet}>
              <ShieldAlert size={13} className={styles.inlineWarnIcon} aria-hidden="true" />
              高校网络安全中心发布预警：不法分子通过搜索引擎广告位仿冒热门 AI 工具官网，诱导下载仅
              1–2 MB 的伪造安装包，运行后触发“银狐”木马并劫持班级群扩散……
            </p>

            <div className={styles.resultMetaRow}>
              <span className={styles.metaMuted}>高校网络安全中心 · sec.campus-net.edu.cn</span>
              <span className={styles.metaDot} aria-hidden="true">
                ·
              </span>
              <span className={styles.metaMuted}>2026年11月28日</span>
            </div>
          </li>
        </ol>
      </div>
    </div>
  );
}
