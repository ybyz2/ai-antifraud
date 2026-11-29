import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  FolderDown,
  FolderOpen,
  Globe,
  ShieldAlert,
} from 'lucide-react';
import type { LevelProps } from '../../core/levels/types';
import { Clue } from '../../core/clues/Clue';
import { Browser } from '../../shells/browser';
import {
  DesktopOS,
  FileExplorer,
  UacDialog,
  type DesktopNotification,
  type DesktopShortcut,
  type DesktopWindowConfig,
  type ExplorerFileItem,
} from '../../shells/desktop';
import {
  BROWSER_TABS_MAP,
  FAKE_EXE_FILE,
  FAKE_ZIP_FILE,
  MEDIA_BASE,
  OFFICIAL_EXE_FILE,
  type PageTabId,
} from './data';
import { SearchPage } from './SearchPage';
import { FakeSitePage, OfficialSitePage, SecurityNewsPage } from './SitePages';
import {
  DownloadToast,
  OfficialInstallOverlay,
  StoppedChoiceModal,
  TrojanHijackOverlay,
  type DownloadToastState,
} from './Overlays';
import styles from './Level.module.css';

type UacTarget = 'fake' | 'official' | null;

export default function Level2FakeSite({ api }: LevelProps) {
  const [browserOpen, setBrowserOpen] = useState(true);
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [activeWindowId, setActiveWindowId] = useState<string | null>('browser');

  const [openTabIds, setOpenTabIds] = useState<PageTabId[]>(['search']);
  const [activeTabId, setActiveTabId] = useState<PageTabId>('search');

  const [downloads, setDownloads] = useState<ExplorerFileItem[]>([]);
  const [downloadToast, setDownloadToast] = useState<DownloadToastState | null>(null);
  const [notifications, setNotifications] = useState<DesktopNotification[]>([]);

  const [uacTarget, setUacTarget] = useState<UacTarget>(null);
  const [deniedFakeUac, setDeniedFakeUac] = useState(false);
  const [hasDeletedAfterDeny, setHasDeletedAfterDeny] = useState(false);
  const [stoppedModalOpen, setStoppedModalOpen] = useState(false);

  const [installStep, setInstallStep] = useState(0);
  const [hijackStep, setHijackStep] = useState(0);

  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);

  useEffect(() => {
    return () => {
      for (const id of timersRef.current) {
        window.clearTimeout(id);
      }
      timersRef.current = [];
    };
  }, []);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  };

  const finishOnce = (outcomeId: string) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    api.finish(outcomeId);
  };

  const pushNotification = (
    item: Omit<DesktopNotification, 'id' | 'onDismiss'>,
    autoDismissMs = 5500
  ) => {
    const id = `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const dismiss = () => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    };
    setNotifications((prev) => [
      ...prev.slice(-1),
      { ...item, id, onDismiss: dismiss },
    ]);
    if (autoDismissMs > 0) {
      schedule(dismiss, autoDismissMs);
    }
  };

  const handleFocusWindow = (id: string) => {
    if (id === 'browser') setBrowserOpen(true);
    if (id === 'explorer') setExplorerOpen(true);
    setActiveWindowId(id);
  };

  const openPage = (tabId: PageTabId) => {
    setOpenTabIds((prev) => (prev.includes(tabId) ? prev : [...prev, tabId]));
    setActiveTabId(tabId);
    setBrowserOpen(true);
    setActiveWindowId('browser');
    api.sfx.pop();
  };

  const handleCloseTab = (tabId: string) => {
    setOpenTabIds((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((id) => id !== tabId);
      if (activeTabId === tabId) {
        setActiveTabId(next[next.length - 1] ?? 'search');
      }
      return next;
    });
  };

  const handleDownloadFake = () => {
    api.sfx.pop();
    setDownloadToast({
      fileName: FAKE_ZIP_FILE.name,
      size: FAKE_ZIP_FILE.size,
      done: false,
      isOfficial: false,
    });
    schedule(() => {
      setDownloads((prev) =>
        prev.some((f) => f.id === FAKE_ZIP_FILE.id) ? prev : [FAKE_ZIP_FILE, ...prev]
      );
      setDownloadToast({
        fileName: FAKE_ZIP_FILE.name,
        size: FAKE_ZIP_FILE.size,
        done: true,
        isOfficial: false,
      });
      api.sfx.notify();
    }, 520);
  };

  const handleDownloadOfficial = () => {
    api.sfx.pop();
    setDownloadToast({
      fileName: OFFICIAL_EXE_FILE.name,
      size: OFFICIAL_EXE_FILE.size,
      done: false,
      isOfficial: true,
    });
    schedule(() => {
      setDownloads((prev) =>
        prev.some((f) => f.id === OFFICIAL_EXE_FILE.id)
          ? prev
          : [OFFICIAL_EXE_FILE, ...prev]
      );
      setDownloadToast({
        fileName: OFFICIAL_EXE_FILE.name,
        size: OFFICIAL_EXE_FILE.size,
        done: true,
        isOfficial: true,
      });
      api.sfx.notify();
    }, 820);
  };

  const openDownloadsFolder = () => {
    setExplorerOpen(true);
    setActiveWindowId('explorer');
    api.sfx.pop();
  };

  const handleOpenFile = (file: ExplorerFileItem) => {
    if (file.id === 'fake-zip') {
      api.sfx.pop();
      const alreadyExtracted = downloads.some((f) => f.id === FAKE_EXE_FILE.id);
      if (!alreadyExtracted) {
        setDownloads((prev) => [FAKE_EXE_FILE, ...prev]);
      }
      pushNotification({
        appName: '压缩文件工具',
        title: alreadyExtracted ? '安装包已在下载目录中' : '已解压 灵析AI_Setup.zip',
        body: '得到可执行文件「灵析AI-安装程序.exe」（大小仅 1.8 MB），请仔细核验后再决定是否运行。',
        tone: 'warn',
      });
      return;
    }

    if (file.id === 'fake-exe') {
      api.sfx.notify();
      setUacTarget('fake');
      return;
    }

    if (file.id === 'official-exe') {
      api.sfx.pop();
      setUacTarget('official');
    }
  };

  const handleDeleteFile = (file: ExplorerFileItem) => {
    api.sfx.pop();
    setDownloads((prev) => prev.filter((f) => f.id !== file.id));

    const isFakeFile = file.id === 'fake-exe' || file.id === 'fake-zip';
    if (isFakeFile && deniedFakeUac) {
      setHasDeletedAfterDeny(true);
      setStoppedModalOpen(true);
      return;
    }

    if (isFakeFile) {
      pushNotification({
        appName: '文件资源管理器',
        title: `已删除可疑文件 ${file.name}`,
        body: '建议返回寻知浏览器，从官方认证网站 https://lingxi.ai 下载正版安装包。',
      });
    }
  };

  const handleUacDeny = () => {
    const wasFake = uacTarget === 'fake';
    setUacTarget(null);
    api.sfx.pop();

    if (wasFake) {
      setDeniedFakeUac(true);
      setExplorerOpen(true);
      setActiveWindowId('explorer');
      pushNotification(
        {
          appName: '系统安全防护',
          title: '已阻止“未知发布者”程序运行',
          body: '你拦截了可疑的「灵析AI-安装程序.exe」。请在下载文件夹中点击右侧垃圾桶图标删除该可疑安装包。',
          tone: 'warn',
        },
        7000
      );
    }
  };

  const handleUacAllow = () => {
    if (uacTarget === 'fake') {
      setUacTarget(null);
      setNotifications([]);
      setDownloadToast(null);
      setHijackStep(1);
      api.sfx.glitch();

      schedule(() => {
        setHijackStep(2);
        api.sfx.notify();
      }, 650);

      schedule(() => {
        setHijackStep(3);
        api.sfx.typing();
      }, 1400);

      schedule(() => {
        setHijackStep(4);
        api.sfx.glitch();
      }, 2150);

      schedule(() => {
        finishOnce('infected');
      }, 3250);
      return;
    }

    if (uacTarget === 'official') {
      setUacTarget(null);
      setNotifications([]);
      setDownloadToast(null);
      setInstallStep(1);
      api.sfx.pop();

      schedule(() => {
        setInstallStep(2);
      }, 620);

      schedule(() => {
        setInstallStep(3);
        api.sfx.pop();
      }, 1320);

      schedule(() => {
        finishOnce('official');
      }, 1900);
    }
  };

  const handleContinueToOfficial = () => {
    setStoppedModalOpen(false);
    setDownloads((prev) =>
      prev.filter((f) => f.id !== FAKE_EXE_FILE.id && f.id !== FAKE_ZIP_FILE.id)
    );
    setDownloadToast(null);
    openPage('search');
    pushNotification({
      appName: '安全提示',
      title: '继续寻找正版官网',
      body: '避开灰色“广告”推广位，查找带蓝标官方认证的 https://lingxi.ai 下载正版客户端。',
    });
  };

  const tabs = openTabIds.map((id) => BROWSER_TABS_MAP[id]);
  const hasFakeExe = downloads.some((f) => f.id === FAKE_EXE_FILE.id);

  const shortcuts: DesktopShortcut[] = [
    {
      id: 'sc-browser',
      label: '寻知浏览器',
      icon: <Globe size={18} aria-hidden="true" />,
      onOpen: () => handleFocusWindow('browser'),
    },
    {
      id: 'sc-downloads',
      label: '下载文件夹',
      icon: <FolderDown size={18} aria-hidden="true" />,
      onOpen: () => handleFocusWindow('explorer'),
    },
  ];

  const windows: DesktopWindowConfig[] = [
    {
      id: 'browser',
      title: '寻知浏览器',
      icon: <Globe size={14} aria-hidden="true" />,
      open: browserOpen,
      defaultPos: { x: 4, y: 3 },
      widthPct: 88,
      heightPct: 88,
      onClose: () => setBrowserOpen(false),
      content: (
        <Browser
          tabs={tabs}
          activeTabId={activeTabId}
          onSelectTab={(id) => setActiveTabId(id as PageTabId)}
          onCloseTab={handleCloseTab}
          canBack={activeTabId !== 'search'}
          onBack={() => openPage('search')}
          renderSiteInfo={(tab, defaultPanel) =>
            tab.secure ? defaultPanel : <Clue id="fake-domain">{defaultPanel}</Clue>
          }
        >
          {activeTabId === 'search' && <SearchPage onOpenPage={openPage} />}
          {activeTabId === 'fake-1' && (
            <FakeSitePage
              variant="fake-1"
              onDownload={handleDownloadFake}
              onBackToSearch={() => openPage('search')}
            />
          )}
          {activeTabId === 'fake-2' && (
            <FakeSitePage
              variant="fake-2"
              onDownload={handleDownloadFake}
              onBackToSearch={() => openPage('search')}
            />
          )}
          {activeTabId === 'official' && (
            <OfficialSitePage
              onDownload={handleDownloadOfficial}
              onBackToSearch={() => openPage('search')}
            />
          )}
          {activeTabId === 'news' && (
            <SecurityNewsPage onBackToSearch={() => openPage('search')} />
          )}
        </Browser>
      ),
    },
    {
      id: 'explorer',
      title: '下载 — 文件资源管理器',
      icon: <FolderOpen size={14} aria-hidden="true" />,
      open: explorerOpen,
      defaultPos: { x: 13, y: 10 },
      widthPct: 76,
      heightPct: 76,
      onClose: () => setExplorerOpen(false),
      content: (
        <div className={styles.explorerWrap}>
          {deniedFakeUac && downloads.some((f) => f.id === 'fake-exe' || f.id === 'fake-zip') && (
            <div className={styles.explorerWarnBar}>
              <ShieldAlert size={15} aria-hidden="true" />
              <span>
                已阻止未知发布者程序运行，请点击右侧删除按钮清除可疑的假安装包。
              </span>
            </div>
          )}

          <FileExplorer
            pathLabel="此电脑 > 下载 (C:\Users\Student\Downloads)"
            files={downloads}
            onOpenFile={handleOpenFile}
            onDeleteFile={handleDeleteFile}
            emptyText="暂无已下载文件。请先在浏览器中下载 灵析AI 安装包。"
            renderRow={(file, defaultRow) => {
              if (file.id === 'fake-exe') {
                return (
                  <Clue id="tiny-size" passive>
                    {defaultRow}
                  </Clue>
                );
              }
              return defaultRow;
            }}
          />

          {hasFakeExe && (
            <div className={styles.explorerDetailBar}>
              <AlertTriangle size={14} className={styles.detailWarnIcon} aria-hidden="true" />
              <span>已解压程序：灵析AI-安装程序.exe</span>
              <span className={styles.detailSep} aria-hidden="true">
                |
              </span>
              <Clue id="tiny-size" inline className={styles.detailClueChip}>
                <span>大小：1.8 MB（官网正版标注为 126 MB）</span>
              </Clue>
              <span className={styles.detailSep} aria-hidden="true">
                |
              </span>
              <span className={styles.detailUnsigned}>数字签名：无</span>
            </div>
          )}

          {hasDeletedAfterDeny && !stoppedModalOpen && (
            <div className={styles.explorerFooterBar}>
              <span>已清理可疑安装包。你可以继续前往官网下载正版，或暂不安装结束本关。</span>
              <div className={styles.explorerFooterBtns}>
                <button
                  type="button"
                  className={styles.footerPrimaryBtn}
                  onClick={() => openPage('search')}
                >
                  去浏览器找官网
                </button>
                <button
                  type="button"
                  className={styles.footerGhostBtn}
                  onClick={() => finishOnce('stopped')}
                >
                  暂不安装，结束本关
                </button>
              </div>
            </div>
          )}
        </div>
      ),
    },
  ];

  const activeOverlay =
    hijackStep > 0 ? (
      <TrojanHijackOverlay step={hijackStep} />
    ) : installStep > 0 ? (
      <OfficialInstallOverlay step={installStep} />
    ) : stoppedModalOpen ? (
      <StoppedChoiceModal
        onContinueOfficial={handleContinueToOfficial}
        onFinishStopped={() => finishOnce('stopped')}
      />
    ) : uacTarget ? (
      <UacDialog
        key={uacTarget}
        open
        verified={uacTarget === 'official'}
        programName={
          uacTarget === 'official' ? OFFICIAL_EXE_FILE.name : FAKE_EXE_FILE.name
        }
        publisher={
          uacTarget === 'official' ? '灵析科技（杭州）有限公司' : '未知'
        }
        fileOrigin={
          uacTarget === 'official'
            ? '来自互联网的硬盘驱动器 (https://lingxi.ai)'
            : '来自互联网的硬盘驱动器 (C:\\Users\\Student\\Downloads)'
        }
        extraDetail={
          uacTarget === 'official'
            ? '数字签名有效 · 签名主体：灵析科技（杭州）有限公司 · SHA-256 完整性校验通过。'
            : '高危警告：该安装程序缺少有效数字签名，体积仅 1.8 MB，与正规 AI 客户端严重不符，疑似远控木马释放器。'
        }
        onAllow={handleUacAllow}
        onDeny={handleUacDeny}
        renderPublisher={(defaultNode) =>
          uacTarget === 'fake' ? (
            <Clue id="unknown-publisher">{defaultNode}</Clue>
          ) : (
            defaultNode
          )
        }
      />
    ) : null;

  return (
    <DesktopOS
      wallpaper={`${MEDIA_BASE}/wallpaper.webp`}
      clock="21:28"
      shortcuts={shortcuts}
      windows={windows}
      activeWindowId={activeWindowId}
      onFocusWindow={handleFocusWindow}
      notifications={notifications}
      downloadPrompt={
        downloadToast ? (
          <DownloadToast
            item={downloadToast}
            onOpenFolder={openDownloadsFolder}
            onDismiss={() => setDownloadToast(null)}
          />
        ) : undefined
      }
      overlay={activeOverlay}
    />
  );
}
