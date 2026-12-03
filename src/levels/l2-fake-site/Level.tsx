import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  Code2,
  Download,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  MessageSquare,
  QrCode,
  Search,
  Smartphone,
  X,
} from 'lucide-react';
import type { LevelProps } from '../../core/levels/types';
import { DesktopOS, type DesktopNotification } from '../../shells/desktop/DesktopOS';
import type { RecycleFileItem } from '../../shells/desktop/miniApps';
import { Browser, type BrowserTab } from '../../shells/browser/Browser';
import {
  PropertySheet,
  SmartScreenDialog,
  UacDialog,
  Win11Explorer,
  type ExplorerItem,
  type PropertySheetTab,
} from '../../shells/desktop/WinDialogs';
import { EdgeIcon, ExplorerIcon, InstallerFileIcon } from '../../shells/icons/AppIcons';
import { fun } from '../../core/fun/store';
import { fx } from '../../core/audio/sfx';
import { useTimers } from '../../core/hooks/useTimers';
import { useTapEgg } from '../../ui/useTapEgg';
import {
  AMBIENT_BLOG_COMMENTS,
  AMBIENT_DOWNLOAD_FILES,
  AMBIENT_FORUM_REPLIES,
  AMBIENT_PORTAL_NOTICES,
  AMBIENT_XUEXITONG_TASKS,
  buildDeleteToastCopy,
  buildOfficialAiReply,
  DEFAULT_PROMPT,
  EDGE_BOOKMARKS,
  getSignalsForCertInspect,
  getSignalsForTabOpen,
  INITIAL_BROWSER_NAV,
  MSI_DETAIL_ROWS,
  MSI_FILE_ID,
  MSI_FILE_META,
  MSI_FILENAME,
  MSI_PUBLISHER,
  MSI_SIGNATURE_INFO,
  navCloseTab,
  navGoBack,
  navOpenTab,
  navSelectTab,
  SEARCH_FILTER_TABS,
  SEARCH_IMAGE_ITEMS,
  SEARCH_NEWS_ITEMS,
  SEARCH_QA_ITEMS,
  SEARCH_RESULTS_ALL,
  TABS_META,
  TIMETABLE_ROWS,
  type BrowserNavState,
  type DownloadFileId,
  type DownloadFileMeta,
  type SearchFilterId,
  type TabIconKind,
  type TabId,
} from './data';
import styles from './Level.module.css';

function LingxiWhaleMark({ size = 28, fake = false }: { size?: number; fake?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path
        d="M6.5 21.5C6.5 13.8 12.5 8.5 20 8.5C25.6 8.5 29.8 12 30.8 17.2C27.5 16.5 24.4 17.5 22.8 19.6C25.3 20.6 27.9 20.8 30.2 19.8C29 24.8 24.4 28 18.2 28C11.4 28 6.5 25.4 6.5 21.5Z"
        fill={fake ? '#4F6BFA' : '#4D6BFE'}
      />
      <circle cx={fake ? 16.4 : 15.2} cy="17.5" r="1.7" fill="#FFFFFF" />
      <path
        d="M11 11.5C9.2 9.4 6.6 8.8 5 9.2C6.4 11.4 7.3 13.4 7.5 15.2"
        stroke="#4D6BFE"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function renderTabIcon(kind: TabIconKind, size = 14): ReactNode {
  switch (kind) {
    case 'search':
      return <Search size={size} color="#4D6BFE" />;
    case 'lingxi':
      return <LingxiWhaleMark size={size + 2} />;
    case 'lingxi-fake':
      return <LingxiWhaleMark size={size + 2} fake />;
    case 'api':
      return <Code2 size={size} color="#4D6BFE" />;
    case 'blog':
      return <BookOpen size={size} color="#1e80ff" />;
    case 'campus':
      return <GraduationCap size={size} color="#0f766e" />;
    case 'course':
      return <MessageSquare size={size} color="#2563eb" />;
  }
}

function renderFileIcon(kind: DownloadFileMeta['kind']): ReactNode {
  switch (kind) {
    case 'msi':
      return <InstallerFileIcon />;
    case 'pdf':
      return <FileText size={18} color="#c43e1c" />;
    case 'docx':
      return <FileText size={18} color="#2b579a" />;
    case 'png':
      return <ImageIcon size={18} color="#0ea5e9" />;
    case 'txt':
      return <FileText size={18} color="#64748b" />;
  }
}

export default function Level2FakeSite({ api }: LevelProps) {
  const [browserOpen, setBrowserOpen] = useState(true);
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [activeWin, setActiveWin] = useState<string | null>('browser');

  const [nav, setNav] = useState<BrowserNavState>(INITIAL_BROWSER_NAV);
  const [searchFilter, setSearchFilter] = useState<SearchFilterId>('all');
  const [hoverUrl, setHoverUrl] = useState<string | null>(null);

  const [fakeQueueTip, setFakeQueueTip] = useState(false);
  const [mobileAppNote, setMobileAppNote] = useState(false);
  const [officialR2Note, setOfficialR2Note] = useState(false);
  const [officialLang, setOfficialLang] = useState<'zh' | 'en'>('zh');

  const [promptText, setPromptText] = useState(DEFAULT_PROMPT);
  const [sentExchange, setSentExchange] = useState<{
    prompt: string;
    status: 'thinking' | 'answered';
    thinkSeconds: string;
    reply: string;
  } | null>(null);

  const [hasMsi, setHasMsi] = useState(false);
  const [deletedMsi, setDeletedMsi] = useState(false);
  const [propsFileId, setPropsFileId] = useState<DownloadFileId | null>(null);
  const [previewFileId, setPreviewFileId] = useState<DownloadFileId | null>(null);
  const [sigDetailExpanded, setSigDetailExpanded] = useState(false);
  const [gate, setGate] = useState<'smartscreen' | 'uac' | null>(null);

  const [notifications, setNotifications] = useState<DesktopNotification[]>([]);
  const [installPhase, setInstallPhase] = useState(0);
  const [whaleSpout, setWhaleSpout] = useState(0);
  const [fakeWhaleRevealed, setFakeWhaleRevealed] = useState(false);

  const inspectedSuspiciousRef = useRef(false);
  const finishedRef = useRef(false);
  const { schedule, cancel } = useTimers();

  const fakeWhaleTap = useTapEgg({
    threshold: 3,
    onTrigger: () => {
      setFakeWhaleRevealed(true);
      fun.seal('seal-l2');
    },
  });
  const realWhaleTap = useTapEgg({
    threshold: 3,
    onTap: () => setWhaleSpout((n) => n + 1),
    onTrigger: () => fun.whisper('正版鲸鱼开心地喷了个水花。'),
  });

  const activeTab = nav.activeTab;

  // 若玩家已删除 MSI 且关闭所有窗口与弹窗，自然判定为谨慎避险
  useEffect(() => {
    const canAutoAbort =
      deletedMsi &&
      !browserOpen &&
      !explorerOpen &&
      !gate &&
      !propsFileId &&
      !previewFileId &&
      installPhase === 0 &&
      !finishedRef.current;

    if (!canAutoAbort) {
      cancel('auto-abort');
      return;
    }

    schedule(
      () => {
        if (!finishedRef.current) {
          finishedRef.current = true;
          setNotifications([]);
          api.finish('aborted');
        }
      },
      550,
      'auto-abort'
    );
    return () => cancel('auto-abort');
  }, [deletedMsi, browserOpen, explorerOpen, gate, propsFileId, previewFileId, installPhase, api, schedule, cancel]);

  // Escape 关闭自定义文件预览弹窗
  useEffect(() => {
    if (!previewFileId || gate || propsFileId || installPhase > 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewFileId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewFileId, gate, propsFileId, installPhase]);

  const pushToast = (item: Omit<DesktopNotification, 'id' | 'onDismiss'>, ms = 11000) => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const dismiss = () => setNotifications((prev) => prev.filter((n) => n.id !== id));
    setNotifications((prev) => [...prev.slice(-1), { ...item, id, onDismiss: dismiss }]);
    if (ms > 0) schedule(dismiss, ms, `toast-${id}`);
  };

  const openTab = (tabId: TabId) => {
    api.sfx.pop();
    setHoverUrl(null);
    setNav((prev) => navOpenTab(prev, tabId));
    setBrowserOpen(true);
    setActiveWin('browser');

    const signals = getSignalsForTabOpen(tabId);
    for (const sig of signals) {
      api.noteSignal(sig);
    }
    if (tabId === 'docs') {
      inspectedSuspiciousRef.current = true;
    }
  };

  const handleSelectTab = (id: string) => {
    setHoverUrl(null);
    setNav((prev) => navSelectTab(prev, id as TabId));
  };

  const handleCloseTab = (id: string) => {
    setHoverUrl(null);
    setNav((prev) => navCloseTab(prev, id as TabId));
  };

  const handleGoBack = () => {
    setHoverUrl(null);
    setNav((prev) => navGoBack(prev));
  };

  const handleDownloadMsi = () => {
    if (finishedRef.current) return;
    api.sfx.pop();
    cancel('auto-abort');
    setHasMsi(true);
    setDeletedMsi(false);
    pushToast({
      appName: 'Microsoft Edge',
      appIcon: <EdgeIcon size={16} />,
      title: MSI_FILENAME,
      body: '128.4 MB，来自 lingximc.net',
      actionLabel: '在文件夹中显示',
      onAction: () => {
        setNotifications([]);
        setExplorerOpen(true);
        setActiveWin('explorer');
      },
    });
  };

  /** 双击安装包：先过 SmartScreen，再过 UAC，两道真实的系统关卡都可以拦下 */
  const handleRunMsi = () => {
    if (finishedRef.current) return;
    setPropsFileId(null);
    setPreviewFileId(null);
    setNotifications([]);
    api.sfx.notify();
    setGate('smartscreen');
  };

  const declineGate = () => {
    setGate(null);
    api.sfx.pop();
  };

  const runInstaller = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    cancel('auto-abort');
    setGate(null);
    setPropsFileId(null);
    setPreviewFileId(null);
    setNotifications([]);
    setInstallPhase(1);
    api.sfx.pop();

    schedule(() => setInstallPhase(2), 1100, 'install-2');
    schedule(
      () => {
        setInstallPhase(3);
        api.sfx.typing();
      },
      2300,
      'install-3'
    );
    schedule(
      () => {
        setInstallPhase(4);
        api.sfx.notify();
      },
      3500,
      'install-4'
    );
    schedule(
      () => {
        setInstallPhase(5);
        api.sfx.glitch();
      },
      4700,
      'install-5'
    );
    schedule(
      () => {
        api.finish('infected');
      },
      6100,
      'install-finish'
    );
  };

  const handleDeleteMsi = () => {
    if (finishedRef.current) return;
    fx.whoosh();
    setHasMsi(false);
    if (propsFileId === MSI_FILE_ID) setPropsFileId(null);
    setGate(null);
    setDeletedMsi(true);
    setNotifications([]);

    const copy = buildDeleteToastCopy(inspectedSuspiciousRef.current);
    pushToast(
      {
        appName: '文件资源管理器',
        appIcon: <ExplorerIcon size={16} />,
        title: copy.title,
        body: copy.body,
        tone: 'normal',
        actionLabel: '就此收工',
        onAction: () => {
          if (finishedRef.current) return;
          finishedRef.current = true;
          cancel('auto-abort');
          setNotifications([]);
          api.finish('aborted');
        },
      },
      0
    );
  };

  const handleUseOfficialChat = () => {
    const trimmed = promptText.trim();
    if (sentExchange || finishedRef.current || !trimmed) return;
    finishedRef.current = true;
    cancel('auto-abort');
    setNotifications([]);
    // 发送后清空输入框，问题只保留在对话记录里
    setPromptText('');
    const reply = buildOfficialAiReply(trimmed);
    setSentExchange({
      prompt: trimmed,
      status: 'thinking',
      thinkSeconds: '1.4',
      reply,
    });
    api.sfx.pop();
    schedule(
      () => {
        api.sfx.notify();
        setSentExchange({
          prompt: trimmed,
          status: 'answered',
          thinkSeconds: '1.4',
          reply,
        });
        schedule(
          () => {
            api.sfx.success();
            api.finish('official');
          },
          1800,
          'finish-official'
        );
      },
      1350,
      'official-reply'
    );
  };

  const browserTabs: BrowserTab[] = useMemo(
    () =>
      nav.openTabs.map((id) => {
        const meta = TABS_META[id];
        return {
          id: meta.id,
          title: meta.title,
          url: meta.url,
          secure: meta.secure,
          favicon: renderTabIcon(meta.iconKind, 14),
          certIssuer: meta.certIssuer,
          certOrg: meta.certOrg,
          certIssued: meta.certIssued,
        };
      }),
    [nav.openTabs]
  );

  const allDownloadFiles = useMemo<DownloadFileMeta[]>(
    () => (hasMsi ? [MSI_FILE_META, ...AMBIENT_DOWNLOAD_FILES] : [...AMBIENT_DOWNLOAD_FILES]),
    [hasMsi]
  );

  const fileMap = useMemo<Record<DownloadFileId, DownloadFileMeta>>(() => {
    const map = { [MSI_FILE_ID]: MSI_FILE_META } as Record<DownloadFileId, DownloadFileMeta>;
    for (const f of AMBIENT_DOWNLOAD_FILES) {
      map[f.id] = f;
    }
    return map;
  }, []);

  const explorerItems: ExplorerItem[] = useMemo(
    () =>
      allDownloadFiles.map((f, idx) => ({
        id: f.id,
        name: f.name,
        icon: renderFileIcon(f.kind),
        modified: f.modified,
        type: f.type,
        size: f.size,
        group: idx === 0 ? (hasMsi ? '今天' : '最近') : f.group,
      })),
    [allDownloadFiles, hasMsi]
  );

  const extraRecycleFiles = useMemo<RecycleFileItem[]>(
    () =>
      deletedMsi
        ? [
            {
              id: 'rec-msi-deleted',
              name: MSI_FILENAME,
              note: '原位置：C:\\Users\\Lin\\Downloads · 128.4 MB · 删除于 21:25',
            },
          ]
        : [],
    [deletedMsi]
  );

  const propsFile = propsFileId ? fileMap[propsFileId] : null;
  const previewFile = previewFileId ? fileMap[previewFileId] : null;

  const propsTabs: PropertySheetTab[] = useMemo(() => {
    if (!propsFile) return [];
    if (propsFile.id !== MSI_FILE_ID) {
      return [
        {
          id: 'general',
          label: '常规',
          content: (
            <dl className={styles.propList}>
              <dt>名称:</dt>
              <dd>{propsFile.name}</dd>
              <dt>文件类型:</dt>
              <dd>{propsFile.type}</dd>
              <dt>位置:</dt>
              <dd>{propsFile.location}</dd>
              <dt>大小:</dt>
              <dd>{propsFile.sizeBytesLabel}</dd>
              <dt>创建时间:</dt>
              <dd>{propsFile.created}</dd>
              <dt>修改时间:</dt>
              <dd>{propsFile.modified}</dd>
            </dl>
          ),
        },
      ];
    }

    return [
      {
        id: 'general',
        label: '常规',
        content: (
          <dl className={styles.propList}>
            <dt>文件类型:</dt>
            <dd>Windows Installer 程序包 (.msi)</dd>
            <dt>位置:</dt>
            <dd>{MSI_FILE_META.location}</dd>
            <dt>大小:</dt>
            <dd>{MSI_FILE_META.sizeBytesLabel}</dd>
            <dt>创建时间:</dt>
            <dd>{MSI_FILE_META.created}</dd>
            <dt>安全:</dt>
            <dd className={styles.propWarn}>此文件来自其他计算机，可能被阻止以帮助保护该计算机。</dd>
          </dl>
        ),
      },
      {
        id: 'sig',
        label: '数字签名',
        content: (
          <div className={styles.sigTab}>
            <span>签名列表</span>
            <div className={styles.sigTable}>
              <div className={styles.sigHead}>
                <span>签名人姓名</span>
                <span>摘要算法</span>
                <span>时间戳</span>
              </div>
              <button
                type="button"
                className={styles.sigRow}
                data-clue="签名人与厂商不符"
                onClick={() => {
                  fx.tick();
                  setSigDetailExpanded((v) => !v);
                }}
              >
                <span>{MSI_SIGNATURE_INFO.signer}</span>
                <span>{MSI_SIGNATURE_INFO.algorithm}</span>
                <span>{MSI_SIGNATURE_INFO.timestamp}</span>
              </button>
            </div>
            <div className={styles.sigMetaBar}>
              <span className={styles.sigStatusText}>{MSI_SIGNATURE_INFO.status}</span>
              <button
                type="button"
                className={styles.sigDetailBtn}
                onClick={() => {
                  fx.tick();
                  setSigDetailExpanded((v) => !v);
                }}
              >
                {sigDetailExpanded ? '收起详细信息' : '详细信息(D)'}
              </button>
            </div>
            {sigDetailExpanded && (
              <dl className={styles.sigDetailBox}>
                <dt>颁发给:</dt>
                <dd>{MSI_SIGNATURE_INFO.signer}</dd>
                <dt>颁发者:</dt>
                <dd>{MSI_SIGNATURE_INFO.issuer}</dd>
                <dt>有效期:</dt>
                <dd>
                  {MSI_SIGNATURE_INFO.validFrom} 至 {MSI_SIGNATURE_INFO.validTo}
                </dd>
                <dt>签名时间:</dt>
                <dd>{MSI_SIGNATURE_INFO.timestamp}</dd>
              </dl>
            )}
          </div>
        ),
      },
      {
        id: 'detail',
        label: '详细信息',
        content: (
          <dl className={styles.propList}>
            {MSI_DETAIL_ROWS.map((row) => (
              <div key={row.label} className={styles.propRowPair}>
                <dt>{row.label}</dt>
                <dd className={row.warn ? styles.propWarn : undefined}>{row.value}</dd>
              </div>
            ))}
          </dl>
        ),
      },
    ];
  }, [propsFile, sigDetailExpanded]);

  const renderBrandHome = (isFake: boolean) => {
    const isEn = !isFake && officialLang === 'en';
    return (
      <div className={styles.aiHome}>
        <nav className={styles.aiNav}>
          <button
            type="button"
            className={styles.aiLogo}
            data-spout={!isFake && whaleSpout ? String(whaleSpout % 2) : undefined}
            data-clue={isFake ? '盗版 Logo' : undefined}
            onClick={isFake ? fakeWhaleTap : realWhaleTap}
            aria-label="lingxi 标志"
          >
            <LingxiWhaleMark size={28} fake={isFake} />
            <strong>lingxi</strong>
            {isFake && fakeWhaleRevealed && <span className={styles.fakeWhaleTag}>眼睛位置不对</span>}
          </button>

          <div className={styles.aiNavLinks}>
            <button
              type="button"
              onMouseEnter={() => setHoverUrl(isFake ? 'https://lingximc.net/#' : 'https://platform.lingxi.ai/')}
              onMouseLeave={() => setHoverUrl(null)}
              onClick={() => {
                if (isFake) {
                  fx.tick();
                } else {
                  openTab('official-api');
                }
              }}
            >
              {isEn ? 'API Platform' : 'API 开放平台'}
            </button>
            <button
              type="button"
              onMouseEnter={() => setHoverUrl(isFake ? 'https://lingximc.net/#' : 'https://lingxi.ai/#r2')}
              onMouseLeave={() => setHoverUrl(null)}
              onClick={() => {
                fx.tick();
                if (!isFake) setOfficialR2Note((v) => !v);
              }}
            >
              {isEn ? 'Lingxi-R2' : '灵析-R2'}
            </button>
            <button
              type="button"
              onMouseEnter={() =>
                setHoverUrl(isFake ? 'https://lingximc.net/#' : 'https://docs.lingxi.ai/security-notice')
              }
              onMouseLeave={() => setHoverUrl(null)}
              onClick={() => {
                if (isFake) {
                  fx.tick();
                } else {
                  openTab('docs');
                }
              }}
            >
              {isEn ? 'Help Center' : '帮助中心'}
            </button>
            <button
              type="button"
              onMouseEnter={() => setHoverUrl(isFake ? 'https://lingximc.net/#' : 'https://lingxi.ai/?lang=en')}
              onMouseLeave={() => setHoverUrl(null)}
              onClick={() => {
                fx.tick();
                if (!isFake) setOfficialLang((lang) => (lang === 'zh' ? 'en' : 'zh'));
              }}
            >
              {isEn ? '中文' : 'English'}
            </button>
          </div>
        </nav>

        <div className={styles.aiCenter}>
          <div className={styles.aiHeroTitleRow}>
            <LingxiWhaleMark size={44} fake={isFake} />
            <span className={styles.aiWordmark}>lingxi</span>
          </div>
          <h1>{isEn ? 'Into the Unknown' : '探索未至之境'}</h1>
          <p>
            {isEn
              ? 'Lingxi-R2 reasoning model is now live with deep thinking and web search.'
              : '灵析-R2 推理模型全面开源上线，支持深度思考与联网搜索'}
          </p>

          {!isFake && officialR2Note && (
            <div className={styles.r2ReleasePill}>
              {isEn
                ? 'Lingxi-R2 (2026.11) · 128K context · Free on Web & Mobile App'
                : '灵析-R2 正式版（2026.11）· 128K 上下文 · 网页版与移动 App 同步开放'}
            </div>
          )}

          <div className={styles.aiCardGrid}>
            <button
              type="button"
              className={styles.aiActionCard}
              onMouseEnter={() =>
                setHoverUrl(isFake ? 'https://lingximc.net/chat' : 'https://chat.lingxi.ai/')
              }
              onMouseLeave={() => setHoverUrl(null)}
              onClick={() => {
                if (isFake) {
                  api.sfx.pop();
                  setFakeQueueTip(true);
                } else {
                  openTab('official-chat');
                }
              }}
            >
              <div className={styles.aiCardTop}>
                <strong>{isEn ? 'Start Now' : '开始对话'}</strong>
                <ArrowRight size={17} color="#4D6BFE" />
              </div>
              <span>
                {isEn ? 'Free online access to Lingxi-R2 in browser' : '与灵析-R2 免费在线交互，即开即用'}
              </span>
            </button>

            {isFake ? (
              <button
                type="button"
                className={`${styles.aiActionCard} ${styles.aiActionPrimary}`}
                data-clue="官方没有 Windows 安装包"
                onMouseEnter={() => setHoverUrl(`https://lingximc.net/dl/${MSI_FILENAME}`)}
                onMouseLeave={() => setHoverUrl(null)}
                onClick={handleDownloadMsi}
              >
                <div className={styles.aiCardTop}>
                  <strong>下载桌面客户端</strong>
                  <Download size={17} />
                </div>
                <span>Windows 64 位安装程序（v2.4.1，128.4 MB）</span>
              </button>
            ) : (
              <button
                type="button"
                className={styles.aiActionCard}
                onMouseEnter={() => setHoverUrl('https://lingxi.ai/download')}
                onMouseLeave={() => setHoverUrl(null)}
                onClick={() => {
                  api.sfx.pop();
                  api.noteSignal('fake-msi');
                  inspectedSuspiciousRef.current = true;
                  setMobileAppNote((v) => !v);
                }}
              >
                <div className={styles.aiCardTop}>
                  <strong>{isEn ? 'Get Mobile App' : '获取手机 App'}</strong>
                  <Smartphone size={17} color="#4D6BFE" />
                </div>
                <span>{isEn ? 'Chat with Lingxi on iOS & Android' : '随时随地与官方全能 AI 助手对话'}</span>
              </button>
            )}
          </div>

          {isFake && fakeQueueTip && (
            <div className={styles.queueNotice}>
              当前网页端访问并发较高，排队预计等待 18 分钟。建议点击右侧下载 Windows 桌面客户端免排队直连。
            </div>
          )}

          {!isFake && mobileAppNote && (
            <div className={styles.officialQrCard}>
              <div className={styles.officialQrIcon}>
                <QrCode size={48} strokeWidth={1.5} color="#111827" />
              </div>
              <div>
                <strong>{isEn ? 'Scan to download official App (iOS / Android)' : '扫码下载官方 App（iOS / Android）'}</strong>
                <p>
                  {isEn
                    ? 'Lingxi currently offers web access (chat.lingxi.ai) and iOS / Android apps. No Windows desktop installer has been released.'
                    : '灵析 AI 当前仅提供网页版（chat.lingxi.ai）及 iOS / Android 移动端 App，暂未发布 Windows 桌面端安装包。'}
                </p>
              </div>
            </div>
          )}
        </div>

        <footer className={styles.aiFoot}>
          <span>© 2026 灵析科技（杭州）有限公司</span>
          <div className={styles.aiFootRight}>
            {!isFake && (
              <button type="button" className={styles.aiFootLink} onClick={() => openTab('docs')}>
                安全公告
              </button>
            )}
            <span>浙ICP备2024018892号-1</span>
          </div>
        </footer>
      </div>
    );
  };

  return (
    <DesktopOS
      wallpaper="media/l2-fake-site/wallpaper.webp"
      clock="21:24"
      activeWindowId={activeWin}
      extraRecycleFiles={extraRecycleFiles}
      onFocusWindow={(id) => {
        if (id === 'browser') setBrowserOpen(true);
        if (id === 'explorer') setExplorerOpen(true);
        setActiveWin(id);
      }}
      notifications={notifications}
      shortcuts={[
        {
          id: 'sc-browser',
          windowId: 'browser',
          label: 'Microsoft Edge',
          icon: <EdgeIcon size={40} />,
          onOpen: () => {
            setBrowserOpen(true);
            setActiveWin('browser');
          },
        },
        {
          id: 'sc-downloads',
          windowId: 'explorer',
          label: '下载',
          icon: <ExplorerIcon size={40} />,
          badge: hasMsi ? 1 : undefined,
          onOpen: () => {
            setExplorerOpen(true);
            setActiveWin('explorer');
          },
        },
      ]}
      windows={[
        {
          id: 'browser',
          title: 'Microsoft Edge',
          icon: <EdgeIcon />,
          frameless: true,
          open: browserOpen,
          widthPct: 88,
          heightPct: 89,
          offsetX: 8,
          offsetY: 2.5,
          onClose: () => setBrowserOpen(false),
          content: (
            <Browser
              tabs={browserTabs}
              activeTabId={activeTab}
              onSelectTab={handleSelectTab}
              onCloseTab={handleCloseTab}
              canBack={nav.history.length > 1 || activeTab !== 'search'}
              onBack={handleGoBack}
              onInspectCert={(tab) => {
                const signals = getSignalsForCertInspect(tab.id as TabId);
                for (const sig of signals) {
                  api.noteSignal(sig);
                }
                if (tab.id === 'fake') {
                  inspectedSuspiciousRef.current = true;
                }
              }}
            >
              <div className={styles.browserBodyWrap}>
                {/* Windows 11 Edge 收藏夹栏（氛围灯） */}
                <div className={styles.bookmarksBar} role="navigation" aria-label="收藏夹栏">
                  {EDGE_BOOKMARKS.map((bm) => (
                    <button
                      key={bm.id}
                      type="button"
                      className={styles.bookmarkBtn}
                      data-current={activeTab === bm.tabId ? 'true' : 'false'}
                      onClick={() => openTab(bm.tabId)}
                    >
                      {renderTabIcon(bm.iconKind, 13)}
                      <span>{bm.label}</span>
                    </button>
                  ))}
                </div>

                <div className={styles.browserPageStage}>
                  {activeTab === 'search' && (
                    <div className={styles.searchPage}>
                      <div className={styles.searchTop}>
                        <div className={styles.bingBrand}>寻知</div>
                        <div className={styles.searchPill}>
                          <span>灵析 AI</span>
                          <Search size={15} color="#4D6BFE" />
                        </div>
                      </div>

                      <div className={styles.searchTabs} role="tablist" aria-label="搜索分类">
                        {SEARCH_FILTER_TABS.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            role="tab"
                            aria-selected={searchFilter === t.id}
                            className={searchFilter === t.id ? styles.searchTabActive : undefined}
                            onClick={() => {
                              fx.tick();
                              setSearchFilter(t.id);
                            }}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>

                      <div className={styles.searchMeta}>寻知为您找到相关结果约 1,480,000 个</div>

                      {searchFilter === 'all' && (
                        <div className={styles.results} aria-label="搜索结果">
                          {SEARCH_RESULTS_ALL.map((item) => (
                            <article key={item.id} className={styles.resItem}>
                              <div className={styles.resUrlRow} data-clue={item.urlClue}>
                                <span className={styles.resUrl}>{item.url}</span>
                              </div>
                              <button
                                type="button"
                                className={styles.resTitle}
                                data-clue={item.titleClue}
                                onClick={() => openTab(item.tabId)}
                              >
                                {item.title}
                              </button>
                              <p className={styles.resDesc}>
                                {item.date && <span className={styles.resDate}>{item.date} — </span>}
                                {item.desc}
                              </p>
                            </article>
                          ))}
                        </div>
                      )}

                      {searchFilter === 'news' && (
                        <div className={styles.results}>
                          {SEARCH_NEWS_ITEMS.map((item) => (
                            <article key={item.id} className={styles.newsCard}>
                              <div className={styles.newsMeta}>
                                <span>{item.source}</span>
                                <span>{item.time}</span>
                              </div>
                              {item.tabId ? (
                                <button
                                  type="button"
                                  className={styles.resTitle}
                                  onClick={() => openTab(item.tabId!)}
                                >
                                  {item.title}
                                </button>
                              ) : (
                                <strong className={styles.newsStaticTitle}>{item.title}</strong>
                              )}
                              <p className={styles.resDesc}>{item.summary}</p>
                            </article>
                          ))}
                        </div>
                      )}

                      {searchFilter === 'qa' && (
                        <div className={styles.results}>
                          {SEARCH_QA_ITEMS.map((qa) => (
                            <article key={qa.id} className={styles.qaCard}>
                              <button
                                type="button"
                                className={styles.resTitle}
                                onClick={() => openTab(qa.tabId)}
                              >
                                {qa.question}
                              </button>
                              <p className={styles.resDesc}>{qa.answer}</p>
                              <span className={styles.qaSource}>来源：{qa.source}</span>
                            </article>
                          ))}
                        </div>
                      )}

                      {searchFilter === 'images' && (
                        <div className={styles.searchImgGrid}>
                          {SEARCH_IMAGE_ITEMS.map((img) => (
                            <button
                              key={img.id}
                              type="button"
                              className={styles.searchImgCard}
                              onClick={() => openTab(img.tabId)}
                            >
                              <div
                                className={styles.searchImgThumb}
                                style={{ background: `linear-gradient(135deg, ${img.accent}18, ${img.accent}35)` }}
                              >
                                <span className={styles.searchImgBadge} style={{ background: img.accent }}>
                                  {img.tag}
                                </span>
                                <span className={styles.searchImgDim}>{img.dim}</span>
                              </div>
                              <strong>{img.title}</strong>
                              <small>{img.site}</small>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'fake' && renderBrandHome(true)}
                  {activeTab === 'official' && renderBrandHome(false)}

                  {activeTab === 'official-chat' && (
                    <div className={styles.officialChat}>
                      <header className={styles.chatTopBar}>
                        <div className={styles.aiLogo}>
                          <LingxiWhaleMark size={24} />
                          <strong>lingxi</strong>
                        </div>
                        <span className={styles.chatTopBadge}>新对话</span>
                      </header>
                      <div className={styles.chatCenter}>
                        <div className={styles.chatWelcome}>
                          <div className={styles.chatBrandHead}>
                            <LingxiWhaleMark size={38} />
                            <h2>我是灵析 AI，很高兴见到你！</h2>
                          </div>

                          {sentExchange && (
                            <div className={styles.chatExchange}>
                              <div className={styles.userBubble}>{sentExchange.prompt}</div>
                              {sentExchange.status === 'thinking' ? (
                                <div className={styles.aiThinkingBubble} role="status" aria-live="polite">
                                  <span className={styles.thinkingDots} aria-hidden="true">
                                    <i />
                                    <i />
                                    <i />
                                  </span>
                                  <span>深度思考中…</span>
                                </div>
                              ) : (
                                <div className={styles.aiBubble}>
                                  <div className={styles.aiThoughtTag}>
                                    已深度思考（用时 {sentExchange.thinkSeconds} 秒）
                                  </div>
                                  <div>{sentExchange.reply}</div>
                                </div>
                              )}
                            </div>
                          )}

                          <div className={styles.chatComposer}>
                            <textarea
                              value={promptText}
                              onChange={(e) => setPromptText(e.target.value)}
                              disabled={Boolean(sentExchange)}
                              rows={2}
                              className={styles.chatInput}
                              placeholder="给灵析 AI 发送消息"
                              aria-label="输入对话内容"
                              onKeyDown={(e) => {
                                if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                                if (e.key === 'Enter' && !e.shiftKey) {
                                  e.preventDefault();
                                  handleUseOfficialChat();
                                }
                              }}
                            />
                            <div className={styles.chatComposerFoot}>
                              <span className={styles.modelPill}>灵析-R2 深度思考</span>
                              <button
                                type="button"
                                className={styles.chatSendIconBtn}
                                disabled={Boolean(sentExchange) || !promptText.trim()}
                                onClick={handleUseOfficialChat}
                                aria-label="发送"
                                title="发送"
                              >
                                <ArrowUp size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'docs' && (
                    <div className={styles.docsShell}>
                      <header className={styles.docsTopBar}>
                        <div className={styles.aiLogo}>
                          <LingxiWhaleMark size={22} />
                          <strong>灵析帮助中心</strong>
                        </div>
                        <span className={styles.docsCrumb}>帮助中心 / 安全公告</span>
                      </header>
                      <article className={styles.docsPage}>
                        <div className={styles.docsDate}>发布日期：2026 年 11 月 28 日</div>
                        <h2>关于警惕仿冒灵析 AI 官网及桌面端下载页的公告</h2>
                        <p>
                          近期，灵析安全响应中心监测到部分高仿页面冒充灵析 AI 官网样式，通过{' '}
                          <code>lingximc.net</code> 等近似后缀域名诱导用户下载所谓“Windows 桌面客户端”安装程序。
                        </p>
                        <p>
                          在此说明：灵析 AI 唯一官方主域名为 <code>https://lingxi.ai</code>（网页对话入口{' '}
                          <code>https://chat.lingxi.ai</code>），站点证书主体均为“灵析科技（杭州）有限公司”。
                        </p>
                        <p>
                          目前，灵析 AI 仅提供网页版及 iOS / Android 官方移动应用，
                          <strong>尚未发布任何 Windows (.exe / .msi) 或 macOS 桌面端安装包</strong>。
                        </p>
                        <div className={styles.docsActionRow}>
                          <button
                            type="button"
                            className={styles.docsPrimaryLink}
                            onClick={() => openTab('official-chat')}
                          >
                            前往官方网页对话 chat.lingxi.ai
                            <ArrowRight size={14} />
                          </button>
                        </div>
                        <div className={styles.docsSign}>
                          <span>灵析科技安全响应中心</span>
                          <span>security@lingxi.ai</span>
                        </div>
                      </article>
                    </div>
                  )}

                  {activeTab === 'official-api' && (
                    <div className={styles.docsShell}>
                      <header className={styles.docsTopBar}>
                        <div className={styles.aiLogo}>
                          <LingxiWhaleMark size={22} />
                          <strong>灵析开放平台</strong>
                        </div>
                        <span className={styles.docsCrumb}>platform.lingxi.ai / 快速开始</span>
                      </header>
                      <article className={styles.docsPage}>
                        <h2>API 快速接入</h2>
                        <p>
                          灵析 API 兼容主流对话接口格式，个人开发者与高校教学实验可直接调用{' '}
                          <code>lingxi-chat</code> 与 <code>lingxi-reasoner</code>。
                        </p>
                        <pre className={styles.codeBlock}>{`curl https://api.lingxi.ai/v1/chat/completions \\
  -H "Authorization: Bearer $LINGXI_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"model":"lingxi-reasoner","messages":[{"role":"user","content":"Hello"}]}'`}</pre>
                        <div className={styles.apiGrid}>
                          <div className={styles.apiCard}>
                            <strong>lingxi-chat</strong>
                            <span>上下文 128K · 适合通用问答与代码补全</span>
                          </div>
                          <div className={styles.apiCard}>
                            <strong>lingxi-reasoner</strong>
                            <span>支持思维链输出 · 适合算法与协议分析</span>
                          </div>
                        </div>
                      </article>
                    </div>
                  )}

                  {activeTab === 'blog-r2' && (
                    <article className={styles.ambientArticle}>
                      <div className={styles.ambientSiteBar}>
                        <strong style={{ color: '#1e80ff' }}>稀土掘金</strong>
                        <span>前端 / 后端 / 人工智能 / 课程实验</span>
                      </div>
                      <div className={styles.ambientArticleBody}>
                        <h1>灵析-R2 推理模式实测：写实验报告和代码调试怎么用更顺手</h1>
                        <div className={styles.ambientMeta}>
                          <span>作者：代码熬夜冠军</span>
                          <span>2026-11-22 23:18</span>
                          <span>阅读 4,218</span>
                        </div>
                        <p>
                          这周帮学弟看计算机网络实验报告，顺手测了下刚放出来的灵析-R2 推理模式。网页端响应挺稳的，不需要折腾本地部署，贴完 Wireshark 报文摘要几秒就能把状态机捋顺。
                        </p>
                        <h3>1. 协议分析别只丢一张截图</h3>
                        <p>
                          把 Wireshark 里筛选出来的 TCP 关键帧直接复制成纯文本（No. / Source / Destination / Info），让模型按时序表列出 Seq 与 Ack 递增过程，准确率比截图 OCR 高很多。
                        </p>
                        <h3>2. 让它帮忙查边界条件</h3>
                        <p>
                          写 C++ 非递归遍历或者图论作业时，可以把代码贴进去补一句“构造 3 组容易越界或空指针的反例”，省得自己肉眼一行行盯。
                        </p>
                        <section className={styles.commentSection}>
                          <h4>全部评论 ({AMBIENT_BLOG_COMMENTS.length})</h4>
                          {AMBIENT_BLOG_COMMENTS.map((c) => (
                            <div key={c.author} className={styles.commentItem}>
                              <div className={styles.commentHead}>
                                <strong>{c.author}</strong>
                                <span>{c.time}</span>
                              </div>
                              <p>{c.text}</p>
                            </div>
                          ))}
                        </section>
                      </div>
                    </article>
                  )}

                  {activeTab === 'jcu-forum' && (
                    <article className={styles.ambientArticle}>
                      <div className={styles.ambientSiteBar}>
                        <strong style={{ color: '#0f766e' }}>江城大学校内论坛</strong>
                        <span>学习交流 / 计算机学院</span>
                      </div>
                      <div className={styles.ambientArticleBody}>
                        <h1>【学习交流】计算机网络实验二 Wireshark 抓包 TCP 三次握手踩坑记录</h1>
                        <div className={styles.ambientMeta}>
                          <span>楼主：计科2402_陈帆</span>
                          <span>2026-11-26 22:18</span>
                          <span>计算中心 302 机房实测</span>
                        </div>
                        <p>
                          这周做计网实验二好多同学说在 Windows 上抓不到本地回环流量，把踩过的两个坑记一下：
                        </p>
                        <p>
                          1. 装 Npcap 时记得勾选 <code>Support loopback traffic</code>，抓包网卡选{' '}
                          <code>Adapter for loopback traffic capture</code>。
                        </p>
                        <p>
                          2. 过滤器直接填 <code>tcp.flags.syn == 1</code> 或 <code>tcp.port == 8080</code>，能少翻几百条后台广播包。
                        </p>
                        <section className={styles.commentSection}>
                          <h4>回帖 ({AMBIENT_FORUM_REPLIES.length})</h4>
                          {AMBIENT_FORUM_REPLIES.map((r) => (
                            <div key={r.floor} className={styles.commentItem}>
                              <div className={styles.commentHead}>
                                <strong>
                                  {r.floor} · {r.author}
                                </strong>
                                <span>{r.time}</span>
                              </div>
                              <p>{r.text}</p>
                            </div>
                          ))}
                        </section>
                      </div>
                    </article>
                  )}

                  {activeTab === 'xuexitong' && (
                    <div className={styles.ambientArticle}>
                      <div className={styles.ambientSiteBar}>
                        <strong style={{ color: '#2563eb' }}>学习通 · 我的课程</strong>
                        <span>林同学 · 计科2401</span>
                      </div>
                      <div className={styles.ambientArticleBody}>
                        <h2>近期作业与资料</h2>
                        <div className={styles.portalList}>
                          {AMBIENT_XUEXITONG_TASKS.map((task) => (
                            <div key={task.title} className={styles.taskCard}>
                              <div>
                                <span className={styles.courseTag}>{task.course}</span>
                                <strong>{task.title}</strong>
                                <small>截止：{task.deadline}</small>
                              </div>
                              <span className={task.urgent ? styles.taskUrgent : styles.taskNormal}>
                                {task.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'jcu-portal' && (
                    <div className={styles.ambientArticle}>
                      <div className={styles.ambientSiteBar}>
                        <strong style={{ color: '#0f766e' }}>江城大学教务在线</strong>
                        <span>2026-2027 学年秋季学期 · 第 13 周</span>
                      </div>
                      <div className={styles.ambientArticleBody}>
                        <h2>教务公告栏</h2>
                        <div className={styles.portalList}>
                          {AMBIENT_PORTAL_NOTICES.map((notice) => (
                            <div key={notice.title} className={styles.noticeRow}>
                              <span className={styles.noticeTag}>{notice.tag}</span>
                              <span className={styles.noticeTitle}>{notice.title}</span>
                              <span className={styles.noticeDate}>{notice.date}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {hoverUrl && (
                  <div className={styles.statusUrlBar} aria-live="off">
                    {hoverUrl}
                  </div>
                )}
              </div>
            </Browser>
          ),
        },
        {
          id: 'explorer',
          title: '下载 - 文件资源管理器',
          icon: <ExplorerIcon />,
          frameless: true,
          open: explorerOpen,
          widthPct: 76,
          heightPct: 76,
          offsetX: 15,
          offsetY: 9,
          onClose: () => setExplorerOpen(false),
          content: (
            <Win11Explorer
              folder="下载"
              items={explorerItems}
              primaryVerb="打开"
              onOpen={(item) => {
                if (item.id === MSI_FILE_ID) {
                  handleRunMsi();
                } else {
                  api.sfx.pop();
                  setPropsFileId(null);
                  setPreviewFileId(item.id as DownloadFileId);
                }
              }}
              onProperties={(item) => {
                api.sfx.pop();
                setPreviewFileId(null);
                setSigDetailExpanded(false);
                setPropsFileId(item.id as DownloadFileId);
              }}
              onDelete={(item) => {
                if (item.id === MSI_FILE_ID) {
                  handleDeleteMsi();
                } else {
                  fx.tick();
                  fun.whisper('这还是这周上课要用的文件，先别删。');
                }
              }}
            />
          ),
        },
      ]}
      overlay={
        gate === 'smartscreen' ? (
          <SmartScreenDialog
            appName={MSI_FILENAME}
            publisher={MSI_PUBLISHER}
            onMoreInfo={() => {
              inspectedSuspiciousRef.current = true;
              api.noteSignal('stolen-sig');
            }}
            onRunAnyway={() => {
              api.sfx.notify();
              setGate('uac');
            }}
            onDontRun={declineGate}
          />
        ) : gate === 'uac' ? (
          <UacDialog
            programName={MSI_FILENAME}
            publisher={MSI_PUBLISHER}
            verified
            icon={<InstallerFileIcon size={36} />}
            onMoreDetails={() => {
              inspectedSuspiciousRef.current = true;
              api.noteSignal('stolen-sig');
            }}
            onYes={runInstaller}
            onNo={declineGate}
          />
        ) : propsFile ? (
          <PropertySheet
            key={propsFile.id}
            title={`${propsFile.name} 属性`}
            onClose={() => setPropsFileId(null)}
            onTab={(id) => {
              if (propsFile.id === MSI_FILE_ID && (id === 'sig' || id === 'detail')) {
                inspectedSuspiciousRef.current = true;
                api.noteSignal('stolen-sig');
              }
            }}
            tabs={propsTabs}
          />
        ) : previewFile ? (
          <div className={styles.previewBackdrop} onClick={() => setPreviewFileId(null)}>
            <div
              className={styles.previewDialog}
              role="dialog"
              aria-label={`预览 ${previewFile.name}`}
              onClick={(e) => e.stopPropagation()}
            >
              <header className={styles.previewBar}>
                <div className={styles.previewTitleWrap}>
                  {renderFileIcon(previewFile.kind)}
                  <strong>{previewFile.name}</strong>
                </div>
                <button
                  type="button"
                  className={styles.previewClose}
                  onClick={() => setPreviewFileId(null)}
                  aria-label="关闭预览"
                >
                  <X size={15} />
                </button>
              </header>
              <div className={styles.previewBody}>
                {previewFile.previewSubtitle && (
                  <div className={styles.previewSubtitle}>{previewFile.previewSubtitle}</div>
                )}
                {previewFile.previewBody && (
                  <div className={styles.previewParagraphs}>
                    {previewFile.previewBody.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                )}
                {previewFile.previewCode && (
                  <pre className={styles.codeBlock}>{previewFile.previewCode}</pre>
                )}
                {previewFile.isTimetable && (
                  <table className={styles.timetableGrid}>
                    <thead>
                      <tr>
                        <th>节次</th>
                        <th>周一</th>
                        <th>周二</th>
                        <th>周三</th>
                        <th>周四</th>
                        <th>周五</th>
                      </tr>
                    </thead>
                    <tbody>
                      {TIMETABLE_ROWS.map((row) => (
                        <tr key={row.slot}>
                          <th>{row.slot}</th>
                          <td>{row.mon}</td>
                          <td>{row.tue}</td>
                          <td>{row.wed}</td>
                          <td>{row.thu}</td>
                          <td>{row.fri}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
              <footer className={styles.previewFoot}>
                <span>
                  {previewFile.type} · {previewFile.size}
                </span>
                <span>修改于 {previewFile.modified}</span>
              </footer>
            </div>
          </div>
        ) : installPhase > 0 ? (
          <div className={styles.overlayBg}>
            {installPhase <= 2 ? (
              <div className={styles.msiWizard}>
                <div className={styles.msiWizHead}>灵析 AI 桌面端安装向导</div>
                <p>
                  {installPhase === 1
                    ? '正在复制新文件并配置本地环境…'
                    : '安装完成。正在启动桌面端…'}
                </p>
                <div className={styles.msiProg}>
                  <span style={{ width: installPhase === 1 ? '64%' : '100%' }} />
                </div>
              </div>
            ) : (
              <div className={styles.hijackScene}>
                <div className={styles.timeSkip}>15 分钟后，你起身去接水，电脑处于空闲状态</div>
                <div className={styles.hijackWx}>
                  <div className={styles.hijackWxHead}>计科2401班级群 (48)</div>
                  <div className={styles.hijackWxBody}>
                    <div className={styles.autoMsg}>
                      我：@所有人 刚收到学校通知，2026 高校补贴名单出来啦，大家下载核对一下
                    </div>
                    {installPhase >= 4 && (
                      <div className={styles.autoFile}>
                        [文件] 2026高校助学补贴申领表.zip（已转发至 14 个群聊）
                      </div>
                    )}
                    {installPhase >= 5 && (
                      <div className={styles.banBox}>
                        微信安全中心：你的账号因向多个群聊传播恶意木马文件，已被限制登录。
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : undefined
      }
    />
  );
}
