import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, BookOpen, Globe, Heart, Lock, MoreHorizontal, PanelLeft, Plus, RotateCw, Star, X } from 'lucide-react';
import { fx } from '../../core/audio/sfx';
import { fun } from '../../core/fun/store';
import { WindowControls } from '../desktop/DesktopOS';
import styles from './Browser.module.css';

export interface BrowserTab {
  id: string;
  title: string;
  url: string;
  secure: boolean;
  favicon?: ReactNode;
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

function hostOf(url: string) {
  return url.replace(/^https?:\/\//, '').split('/')[0];
}

/** Microsoft Edge（Windows 11）：标签页位于标题栏，地址栏圆角，站点信息弹层可查看证书 */
export function Browser({ tabs, activeTabId, onSelectTab, onCloseTab, canBack, onBack, onInspectCert, children }: BrowserProps) {
  const [certOpen, setCertOpen] = useState(false);
  const [certDetail, setCertDetail] = useState(false);
  const [starred, setStarred] = useState<Record<string, boolean>>({});
  const [reloadKey, setReloadKey] = useState(0);
  const [loadedKey, setLoadedKey] = useState('');
  const [nudge, setNudge] = useState(0);
  const urlWrapRef = useRef<HTMLDivElement | null>(null);
  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];
  const isStarred = Boolean(activeTab && starred[activeTab.id]);

  const pageKey = `${activeTabId}-${reloadKey}`;
  const loading = loadedKey !== pageKey;
  useEffect(() => {
    const id = window.setTimeout(() => setLoadedKey(pageKey), 520);
    return () => window.clearTimeout(id);
  }, [pageKey]);

  useEffect(() => {
    if (!certOpen) return;
    const onDown = (e: PointerEvent) => {
      if (urlWrapRef.current?.contains(e.target as Node)) return;
      setCertOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCertOpen(false);
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [certOpen]);

  const url = activeTab?.url ?? '';
  const m = url.match(/^(https?:\/\/)([^/]+)(.*)$/);

  return (
    <div className={styles.browser}>
      <div className={styles.tabStrip}>
        <span className={styles.profile} aria-hidden="true">
          林
        </span>
        <span className={styles.stripIcon} aria-hidden="true">
          <PanelLeft size={15} />
        </span>
        <div className={styles.tabs}>
          <AnimatePresence initial={false}>
            {tabs.map((tab) => {
              const active = tab.id === activeTabId;
              return (
                <motion.div
                  key={tab.id}
                  layout
                  className={styles.tab}
                  data-active={active ? 'true' : 'false'}
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                >
                  <button
                    type="button"
                    className={styles.tabMain}
                    onClick={() => {
                      setCertOpen(false);
                      onSelectTab(tab.id);
                    }}
                  >
                    <span className={styles.favicon}>
                      {active && loading ? <i className={styles.spinner} /> : (tab.favicon ?? <Globe size={14} />)}
                    </span>
                    <span className={styles.tabTitle}>{tab.title}</span>
                  </button>
                  {onCloseTab && tabs.length > 1 && (
                    <button
                      type="button"
                      className={styles.tabClose}
                      onClick={() => {
                        setCertOpen(false);
                        onCloseTab(tab.id);
                      }}
                      aria-label={`关闭 ${tab.title}`}
                    >
                      <X size={12} />
                    </button>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
          <span className={styles.newTab} aria-hidden="true">
            <Plus size={16} />
          </span>
        </div>
        <WindowControls className={styles.controls} />
      </div>

      <div className={styles.toolbar}>
        <button
          type="button"
          className={styles.navBtn}
          disabled={!canBack}
          onClick={() => {
            setCertOpen(false);
            onBack?.();
          }}
          aria-label="返回"
        >
          <ArrowLeft size={16} />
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
          <ArrowRight size={16} />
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
          <RotateCw size={15} />
        </button>

        <div ref={urlWrapRef} className={styles.urlWrap} data-focus={certOpen ? 'true' : 'false'}>
          <button
            type="button"
            className={styles.certBtn}
            onClick={() => {
              fx.tick();
              setCertOpen((v) => !v);
              setCertDetail(false);
              if (activeTab) onInspectCert?.(activeTab);
            }}
            title="查看站点信息"
            aria-label="查看站点信息"
          >
            <Lock size={13} />
          </button>
          <span className={styles.urlText}>
            {m ? (
              <>
                <strong className={styles.urlHost}>{m[2]}</strong>
                <span className={styles.urlPath}>{m[3] === '/' ? '' : m[3]}</span>
              </>
            ) : (
              url
            )}
          </span>
          <span className={styles.urlIcon} aria-hidden="true">
            <BookOpen size={15} />
          </span>
          <button
            type="button"
            className={styles.urlStar}
            data-on={isStarred ? 'true' : 'false'}
            aria-label={isStarred ? '从收藏夹删除' : '将此页面添加到收藏夹'}
            onClick={() => {
              if (!activeTab) return;
              fx.pop();
              const next = !isStarred;
              setStarred((prev) => ({ ...prev, [activeTab.id]: next }));
              if (next) fun.whisper(`已收藏 ${hostOf(activeTab.url)}。收藏前，先确认这真是你要的那个网站。`);
            }}
          >
            <Star size={15} fill={isStarred ? 'currentColor' : 'none'} />
          </button>

          <AnimatePresence>
            {certOpen && activeTab && (
              <motion.div
                className={styles.certPopover}
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <div className={styles.certHead}>
                  <strong>关于 {hostOf(activeTab.url)}</strong>
                  <button type="button" onClick={() => setCertOpen(false)} aria-label="关闭">
                    <X size={14} />
                  </button>
                </div>
                <button type="button" className={styles.certRow} onClick={() => setCertDetail((v) => !v)}>
                  <Lock size={15} />
                  <span>
                    <strong>连接是安全的</strong>
                    <small>你的信息在发送到此站点时是安全的。点击查看证书</small>
                  </span>
                </button>
                {certDetail && (
                  <motion.div className={styles.certRows} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                    <div className={styles.certCaption}>证书查看器</div>
                    <div>
                      <span>颁发给 公用名</span>
                      <strong>{hostOf(activeTab.url)}</strong>
                    </div>
                    <div>
                      <span>颁发给 组织</span>
                      <strong>{activeTab.certOrg ?? '未包含组织信息'}</strong>
                    </div>
                    <div>
                      <span>颁发者</span>
                      <strong>{activeTab.certIssuer ?? "Let's Encrypt E6 (DV)"}</strong>
                    </div>
                    {activeTab.certIssued && (
                      <div>
                        <span>有效期起始</span>
                        <strong>{activeTab.certIssued}</strong>
                      </div>
                    )}
                  </motion.div>
                )}
                <div className={styles.certFoot}>此站点的权限　Cookie 和站点数据</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <span className={styles.toolIcons} aria-hidden="true">
          <Heart size={15} />
          <MoreHorizontal size={16} />
        </span>
        <span className={styles.copilot} aria-hidden="true" />
      </div>

      {loading && <span className={styles.loadBar} aria-hidden="true" />}

      <div key={`${activeTabId}-${reloadKey}`} className={styles.viewport} onClick={() => certOpen && setCertOpen(false)}>
        {children}
      </div>
    </div>
  );
}
