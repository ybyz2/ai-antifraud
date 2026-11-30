import { useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Lock, RotateCw, Star, X } from 'lucide-react';
import styles from './Browser.module.css';

export interface BrowserTab {
  id: string;
  title: string;
  url: string;
  secure: boolean;
  certIssuer?: string;
  certOrg?: string;
  certIssued?: string;
}

interface BrowserProps {
  tabs: BrowserTab[];
  activeTabId: string;
  onSelectTab: (id: string) => void;
  onCloseTab?: (id: string) => void;
  canBack?: boolean;
  onBack?: () => void;
  onInspectCert?: (tab: BrowserTab) => void;
  children: ReactNode;
}

export function Browser({
  tabs,
  activeTabId,
  onSelectTab,
  onCloseTab,
  canBack,
  onBack,
  onInspectCert,
  children,
}: BrowserProps) {
  const [certOpen, setCertOpen] = useState(false);
  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];

  return (
    <div className={styles.browser}>
      <div className={styles.tabStrip}>
        {tabs.map((tab) => {
          const active = tab.id === activeTabId;
          return (
            <div
              key={tab.id}
              className={styles.tab}
              data-active={active ? 'true' : 'false'}
            >
              <button
                type="button"
                className={styles.tabMain}
                onClick={() => {
                  setCertOpen(false);
                  onSelectTab(tab.id);
                }}
              >
                <span>{tab.title}</span>
              </button>
              {onCloseTab && tabs.length > 1 && (
                <button
                  type="button"
                  className={styles.tabClose}
                  onClick={() => onCloseTab(tab.id)}
                  aria-label={`关闭 ${tab.title}`}
                >
                  <X size={11} />
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className={styles.addrBar}>
        <button
          type="button"
          className={styles.navBtn}
          disabled={!canBack}
          onClick={onBack}
          aria-label="返回"
        >
          <ArrowLeft size={14} />
        </button>
        <span className={styles.navBtnStatic} aria-hidden="true">
          <ArrowRight size={14} />
        </span>
        <span className={styles.navBtnStatic} aria-hidden="true">
          <RotateCw size={13} />
        </span>

        <div className={styles.urlWrap}>
          <button
            type="button"
            className={styles.certBtn}
            onClick={() => {
              setCertOpen((v) => !v);
              if (activeTab) onInspectCert?.(activeTab);
            }}
            title="查看连接与证书信息"
            aria-label="查看连接与证书信息"
          >
            <Lock size={12} />
          </button>
          <span className={styles.urlText}>
            {(() => {
              const raw = activeTab?.url ?? '';
              const m = raw.match(/^(https?:\/\/)([^/]+)(.*)$/);
              if (!m) return raw;
              return (
                <>
                  <span className={styles.urlScheme}>{m[1]}</span>
                  <strong className={styles.urlHost}>{m[2]}</strong>
                  <span className={styles.urlPath}>{m[3]}</span>
                </>
              );
            })()}
          </span>
          <span className={styles.urlStar} aria-hidden="true">
            <Star size={13} />
          </span>

          {certOpen && activeTab && (
            <div className={styles.certPopover}>
              <div className={styles.certTitle}>连接已使用 HTTPS 加密</div>
              <div className={styles.certRows}>
                <div>
                  <span>域名</span>
                  <strong>{activeTab.url.replace(/^https?:\/\//, '').split('/')[0]}</strong>
                </div>
                <div>
                  <span>颁发机构</span>
                  <strong>{activeTab.certIssuer ?? "Let's Encrypt E6 (DV)"}</strong>
                </div>
                <div>
                  <span>组织主体</span>
                  <strong>{activeTab.certOrg ?? '未包含企业主体信息'}</strong>
                </div>
                {activeTab.certIssued && (
                  <div>
                    <span>签发时间</span>
                    <strong>{activeTab.certIssued}</strong>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={styles.viewport} onClick={() => certOpen && setCertOpen(false)}>
        {children}
      </div>
    </div>
  );
}
