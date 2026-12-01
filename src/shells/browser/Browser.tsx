import { useState, type ReactNode } from 'react';
import { fx } from '../../core/audio/sfx';
import { fun } from '../../core/fun/store';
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
  const [starred, setStarred] = useState<Record<string, boolean>>({});
  const [reloadKey, setReloadKey] = useState(0);
  const [nudge, setNudge] = useState(0);
  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];
  const isStarred = Boolean(activeTab && starred[activeTab.id]);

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
        <button
          type="button"
          className={styles.navBtn}
          data-nudge={nudge ? (nudge % 2 ? 'a' : 'b') : undefined}
          onClick={() => {
            fx.tick();
            setNudge((n) => n + 1);
          }}
          aria-label="前进"
        >
          <ArrowRight size={14} />
        </button>
        <button
          type="button"
          className={styles.navBtn}
          data-spin={reloadKey > 0 ? String(reloadKey % 2) : undefined}
          onClick={() => {
            fx.tick();
            setCertOpen(false);
            setReloadKey((k) => k + 1);
          }}
          aria-label="刷新"
        >
          <RotateCw size={13} />
        </button>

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
          <button
            type="button"
            className={styles.urlStar}
            data-on={isStarred ? 'true' : 'false'}
            aria-label={isStarred ? '取消收藏' : '收藏此页'}
            onClick={() => {
              if (!activeTab) return;
              fx.pop();
              const next = !isStarred;
              setStarred((prev) => ({ ...prev, [activeTab.id]: next }));
              if (next) {
                const host = activeTab.url.replace(/^https?:\/\//, '').split('/')[0];
                fun.whisper(`已收藏 ${host}。收藏前，先确认这真是你要的那个网站。`);
              }
            }}
          >
            <Star size={13} fill={isStarred ? 'currentColor' : 'none'} />
          </button>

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

      <div
        key={reloadKey}
        className={styles.viewport}
        data-reloaded={reloadKey > 0 ? 'true' : 'false'}
        onClick={() => certOpen && setCertOpen(false)}
      >
        {children}
      </div>
    </div>
  );
}
