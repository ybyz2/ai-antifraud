import { useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, RotateCw, Lock, ShieldAlert, X } from 'lucide-react';
import clsx from 'clsx';
import styles from './Browser.module.css';

export interface BrowserTab {
  id: string;
  title: string;
  url: string;
  secure: boolean;
  siteInfo?: {
    domain: string;
    certStatus: string;
    registeredAge: string;
    icpRecord: string;
    warning?: string;
  };
}

interface BrowserProps {
  tabs: BrowserTab[];
  activeTabId: string;
  onSelectTab: (id: string) => void;
  onCloseTab?: (id: string) => void;
  onBack?: () => void;
  canBack?: boolean;
  renderSiteInfo?: (tab: BrowserTab, defaultPanel: ReactNode) => ReactNode;
  children: ReactNode;
}

export function Browser({
  tabs,
  activeTabId,
  onSelectTab,
  onCloseTab,
  onBack,
  canBack = false,
  renderSiteInfo,
  children,
}: BrowserProps) {
  const [infoOpen, setInfoOpen] = useState(false);
  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];

  const defaultSitePanel = activeTab?.siteInfo ? (
    <div className={styles.siteInfoCard}>
      <div className={styles.siteInfoHead} data-secure={activeTab.secure ? 'true' : 'false'}>
        {activeTab.secure ? <Lock size={15} aria-hidden="true" /> : <ShieldAlert size={15} aria-hidden="true" />}
        <span>{activeTab.secure ? '连接安全 (HTTPS)' : '此网站连接不安全'}</span>
      </div>
      <div className={styles.siteInfoRow}>
        <span>域名</span>
        <strong className={styles.mono}>{activeTab.siteInfo.domain}</strong>
      </div>
      <div className={styles.siteInfoRow}>
        <span>证书状态</span>
        <span>{activeTab.siteInfo.certStatus}</span>
      </div>
      <div className={styles.siteInfoRow}>
        <span>域名注册</span>
        <span>{activeTab.siteInfo.registeredAge}</span>
      </div>
      <div className={styles.siteInfoRow}>
        <span>备案信息</span>
        <span>{activeTab.siteInfo.icpRecord}</span>
      </div>
      {activeTab.siteInfo.warning && (
        <div className={styles.siteInfoWarn}>{activeTab.siteInfo.warning}</div>
      )}
    </div>
  ) : null;

  return (
    <div className={styles.browser}>
      <div className={styles.tabStrip} role="tablist" aria-label="浏览器标签页">
        {tabs.map((tab) => {
          const active = tab.id === activeTab?.id;
          return (
            <div
              key={tab.id}
              className={clsx(styles.tab, active && styles.tabActive)}
            >
              <button
                type="button"
                role="tab"
                aria-selected={active}
                className={styles.tabSelect}
                onClick={() => {
                  setInfoOpen(false);
                  onSelectTab(tab.id);
                }}
              >
                <span className={styles.tabTitle}>{tab.title}</span>
              </button>
              {onCloseTab && tabs.length > 1 && (
                <button
                  type="button"
                  className={styles.tabClose}
                  aria-label={`关闭标签 ${tab.title}`}
                  onClick={() => onCloseTab(tab.id)}
                >
                  <X size={12} aria-hidden="true" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className={styles.toolbar}>
        <div className={styles.navBtns}>
          <button
            type="button"
            className={styles.navBtn}
            aria-label="后退"
            disabled={!canBack}
            onClick={onBack}
          >
            <ArrowLeft size={14} aria-hidden="true" />
          </button>
          <button type="button" className={styles.navBtn} aria-label="前进" disabled>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
          <button type="button" className={styles.navBtn} aria-label="刷新">
            <RotateCw size={13} aria-hidden="true" />
          </button>
        </div>

        <div className={styles.omniboxWrap}>
          <button
            type="button"
            className={clsx(
              styles.secBadge,
              activeTab?.secure ? styles.secSafe : styles.secUnsafe
            )}
            onClick={() => setInfoOpen((v) => !v)}
            aria-expanded={infoOpen}
            aria-label="查看网站安全与域名信息"
          >
            {activeTab?.secure ? (
              <Lock size={12} aria-hidden="true" />
            ) : (
              <>
                <ShieldAlert size={13} aria-hidden="true" />
                <span>不安全</span>
              </>
            )}
          </button>
          <div className={styles.urlText}>{activeTab?.url}</div>

          {infoOpen && activeTab && defaultSitePanel && (
            <div className={styles.sitePopover}>
              {renderSiteInfo ? renderSiteInfo(activeTab, defaultSitePanel) : defaultSitePanel}
            </div>
          )}
        </div>
      </div>

      <div className={styles.viewport}>{children}</div>
    </div>
  );
}
