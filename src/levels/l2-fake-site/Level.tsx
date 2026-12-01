import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  Download,
  FileBox,
  FolderOpen,
  Globe,
  Info,
  Play,
  QrCode,
  Search,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import type { LevelProps } from '../../core/levels/types';
import { DesktopOS, type DesktopNotification } from '../../shells/desktop/DesktopOS';
import { Browser, type BrowserTab } from '../../shells/browser/Browser';
import { fun } from '../../core/fun/store';
import { fx } from '../../core/audio/sfx';
import { useTapEgg } from '../../ui/useTapEgg';
import styles from './Level.module.css';

type TabId = 'search' | 'fake' | 'official' | 'official-chat' | 'docs';

const TABS_MAP: Record<TabId, BrowserTab> = {
  search: {
    id: 'search',
    title: '灵析 AI - 寻知搜索',
    url: 'https://xunzhi.search/search?q=灵析AI',
    secure: true,
    certIssuer: 'GlobalSign GCC R3',
    certOrg: '寻知信息科技有限公司',
    certIssued: '2025 年 8 月',
  },
  fake: {
    id: 'fake',
    title: '灵析 AI - 探索未至之境',
    url: 'https://cdn-lingxi-nw.hl.cn/',
    secure: true,
    certIssuer: "Let's Encrypt E6 (DV)",
    certOrg: '未包含组织信息',
    certIssued: '2026 年 11 月 27 日（有效期 90 天）',
  },
  official: {
    id: 'official',
    title: '灵析 AI - 探索未至之境',
    url: 'https://lingxi.ai/',
    secure: true,
    certIssuer: 'DigiCert Global G2 (OV)',
    certOrg: '灵析科技（杭州）有限公司',
    certIssued: '2024 年 11 月',
  },
  'official-chat': {
    id: 'official-chat',
    title: '灵析 AI 对话',
    url: 'https://chat.lingxi.ai/',
    secure: true,
    certIssuer: 'DigiCert Global G2 (OV)',
    certOrg: '灵析科技（杭州）有限公司',
    certIssued: '2024 年 11 月',
  },
  docs: {
    id: 'docs',
    title: '安全公告 - 灵析帮助中心',
    url: 'https://docs.lingxi.ai/security-notice',
    secure: true,
    certIssuer: 'DigiCert Global G2 (OV)',
    certOrg: '灵析科技（杭州）有限公司',
    certIssued: '2024 年 11 月',
  },
};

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

const DEFAULT_PROMPT = '帮我梳理一下计算机网络 TCP 三次握手的实验分析步骤';

export default function Level2FakeSite({ api }: LevelProps) {
  const [browserOpen, setBrowserOpen] = useState(true);
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [activeWin, setActiveWin] = useState<string | null>('browser');

  const [openTabs, setOpenTabs] = useState<TabId[]>(['search']);
  const [activeTab, setActiveTab] = useState<TabId>('search');

  const [fakeQueueTip, setFakeQueueTip] = useState(false);
  const [mobileAppNote, setMobileAppNote] = useState(false);
  const [promptText, setPromptText] = useState(DEFAULT_PROMPT);
  const [chatSent, setChatSent] = useState(false);

  const [hasMsi, setHasMsi] = useState(false);
  const [deletedMsi, setDeletedMsi] = useState(false);
  const [propsOpen, setPropsOpen] = useState(false);
  const [propsTab, setPropsTab] = useState<'sig' | 'files'>('sig');

  const [notifications, setNotifications] = useState<DesktopNotification[]>([]);
  const [installPhase, setInstallPhase] = useState(0);
  const [whaleSpout, setWhaleSpout] = useState(0);
  const [fakeWhaleRevealed, setFakeWhaleRevealed] = useState(false);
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

  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // If the player deletes the suspicious MSI and closes all windows, naturally finish as cautious abort
  useEffect(() => {
    if (!deletedMsi || browserOpen || explorerOpen || finishedRef.current) return;
    const id = window.setTimeout(() => {
      if (!finishedRef.current) {
        finishedRef.current = true;
        api.finish('aborted');
      }
    }, 550);
    return () => window.clearTimeout(id);
  }, [deletedMsi, browserOpen, explorerOpen, api]);

  const pushToast = (item: Omit<DesktopNotification, 'id' | 'onDismiss'>, ms = 11000) => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const dismiss = () => setNotifications((prev) => prev.filter((n) => n.id !== id));
    setNotifications((prev) => [...prev.slice(-1), { ...item, id, onDismiss: dismiss }]);
    if (ms > 0) schedule(dismiss, ms);
  };

  const openTab = (tabId: TabId) => {
    api.sfx.pop();
    setOpenTabs((prev) => (prev.includes(tabId) ? prev : [...prev, tabId]));
    setActiveTab(tabId);
    setBrowserOpen(true);
    setActiveWin('browser');
    if (tabId === 'fake') {
      api.noteSignal('ad-domain');
    }
    if (tabId === 'docs') {
      api.noteSignal('fake-msi');
    }
  };

  const handleDownloadMsi = () => {
    api.sfx.pop();
    setHasMsi(true);
    setDeletedMsi(false);
    pushToast({
      appName: 'Edge 下载',
      title: 'Lingxi_Desktop_v2.4.1_x64.msi',
      body: '128.4 MB，来自 cdn-lingxi-nw.hl.cn',
      actionLabel: '在文件夹中显示',
      onAction: () => {
        setNotifications([]);
        setExplorerOpen(true);
        setActiveWin('explorer');
      },
    });
  };

  const handleRunMsi = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setPropsOpen(false);
    setNotifications([]);
    setInstallPhase(1);
    api.sfx.pop();

    schedule(() => setInstallPhase(2), 1100);
    schedule(() => {
      setInstallPhase(3);
      api.sfx.typing();
    }, 2300);
    schedule(() => {
      setInstallPhase(4);
      api.sfx.notify();
    }, 3500);
    schedule(() => {
      setInstallPhase(5);
      api.sfx.glitch();
    }, 4700);
    schedule(() => {
      api.finish('infected');
    }, 6100);
  };

  const handleDeleteMsi = () => {
    api.sfx.pop();
    setHasMsi(false);
    setPropsOpen(false);
    setDeletedMsi(true);
    setNotifications([]);
    pushToast(
      {
        appName: '回收站',
        title: '已删除 Lingxi_Desktop_v2.4.1_x64.msi',
        body: '可疑安装包已清理。可以去官网用网页版，也可以就此收工。',
        tone: 'warn',
        actionLabel: '就此收工',
        onAction: () => {
          if (finishedRef.current) return;
          finishedRef.current = true;
          setNotifications([]);
          api.finish('aborted');
        },
      },
      0
    );
  };

  const handleUseOfficialChat = () => {
    if (chatSent || finishedRef.current || !promptText.trim()) return;
    setChatSent(true);
    api.sfx.pop();
    schedule(() => {
      api.sfx.success();
      finishedRef.current = true;
      api.finish('official');
    }, 1500);
  };

  const renderBrandHome = (isFake: boolean) => (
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
          {['API 开放平台', '灵析-R2', 'English'].map((label) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                fx.tick();
                fun.whisper(isFake ? '这个导航链接是空的，仿冒站只抄了门面。' : '官网的每个页面，域名都是 lingxi.ai。');
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>

      <div className={styles.aiCenter}>
        <div className={styles.aiHeroTitleRow}>
          <LingxiWhaleMark size={44} fake={isFake} />
          <span className={styles.aiWordmark}>lingxi</span>
        </div>
        <h1>探索未至之境</h1>
        <p>灵析-R2 推理模型全面开源上线，支持深度思考与联网搜索</p>

        <div className={styles.aiCardGrid}>
          <button
            type="button"
            className={styles.aiActionCard}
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
              <strong>开始对话</strong>
              <ArrowRight size={17} color="#4D6BFE" />
            </div>
            <span>与灵析-R2 免费在线交互，即开即用</span>
          </button>

          {isFake ? (
            <button
              type="button"
              className={`${styles.aiActionCard} ${styles.aiActionPrimary}`}
              data-clue="官方没有 Windows 安装包"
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
              onClick={() => {
                api.sfx.pop();
                api.noteSignal('fake-msi');
                setMobileAppNote((v) => !v);
              }}
            >
              <div className={styles.aiCardTop}>
                <strong>获取手机 App</strong>
                <Smartphone size={17} color="#4D6BFE" />
              </div>
              <span>随时随地与官方全能 AI 助手对话</span>
            </button>
          )}
        </div>

        {isFake && fakeQueueTip && (
          <div className={styles.queueNotice}>
            当前网页端并发较高，正在排队中。建议点击右侧下载 Windows 桌面客户端免排队直连。
          </div>
        )}

        {!isFake && mobileAppNote && (
          <div className={styles.officialQrCard}>
            <div className={styles.officialQrIcon}>
              <QrCode size={48} strokeWidth={1.5} color="#111827" />
            </div>
            <div>
              <strong>扫码下载官方 App（iOS / Android）</strong>
              <p>
                官方目前仅提供网页版（chat.lingxi.ai）及移动端 App，暂未发布 Windows 桌面端安装包。
              </p>
            </div>
          </div>
        )}
      </div>

      <footer className={styles.aiFoot}>
        <span>© 2026 灵析科技（杭州）有限公司</span>
        <span>浙ICP备2024018892号-1</span>
      </footer>
    </div>
  );

  return (
    <DesktopOS
      wallpaper="media/l2-fake-site/wallpaper.webp"
      clock="21:24"
      activeWindowId={activeWin}
      onFocusWindow={(id) => {
        if (id === 'browser') setBrowserOpen(true);
        if (id === 'explorer') setExplorerOpen(true);
        setActiveWin(id);
      }}
      notifications={notifications}
      shortcuts={[
        {
          id: 'sc-browser',
          label: 'Edge 浏览器',
          icon: <Globe size={18} />,
          onOpen: () => {
            setBrowserOpen(true);
            setActiveWin('browser');
          },
        },
        {
          id: 'sc-downloads',
          label: '下载',
          icon: <FolderOpen size={18} />,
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
          title: 'Edge 浏览器',
          icon: <Globe size={14} />,
          open: browserOpen,
          widthPct: 88,
          heightPct: 89,
          offsetX: 8,
          offsetY: 2.5,
          onClose: () => setBrowserOpen(false),
          content: (
            <Browser
              tabs={openTabs.map((id) => TABS_MAP[id])}
              activeTabId={activeTab}
              onSelectTab={(id) => setActiveTab(id as TabId)}
              onCloseTab={(id) => {
                setOpenTabs((prev) => {
                  if (prev.length <= 1) return prev;
                  const next = prev.filter((t) => t !== id);
                  if (activeTab === id) setActiveTab(next[next.length - 1]);
                  return next;
                });
              }}
              canBack={activeTab !== 'search'}
              onBack={() => setActiveTab('search')}
              onInspectCert={(tab) => {
                if (tab.id === 'fake') {
                  api.noteSignal('dv-cert');
                  api.noteSignal('ad-domain');
                }
              }}
            >
              {activeTab === 'search' && (
                <div className={styles.searchPage}>
                  <div className={styles.searchTop}>
                    <div className={styles.bingBrand}>寻知</div>
                    <div className={styles.searchPill}>
                      <span>灵析 AI</span>
                      <Search size={15} color="#4D6BFE" />
                    </div>
                  </div>
                  <div className={styles.searchTabs}>
                    <span className={styles.searchTabActive}>全部</span>
                    {[
                      ['图片', '图片搜索里的 Logo 和官网一模一样，靠图认不出真假。'],
                      ['视频', '某视频教程：如何三步下载灵析 AI 电脑版……评论区全在问为什么电脑卡了。'],
                      ['资讯', '资讯：多地警方提醒，警惕仿冒 AI 官网传播银狐木马。'],
                    ].map(([label, note]) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => {
                          fx.tick();
                          fun.whisper(note);
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className={styles.results}>
                    <article className={styles.resItem}>
                      <div className={styles.resUrlRow} data-clue="广告位与可疑域名">
                        <span className={styles.adMark}>广告</span>
                        <span className={styles.resUrl}>https://cdn-lingxi-nw.hl.cn</span>
                      </div>
                      <button
                        type="button"
                        className={styles.resTitle}
                        onClick={() => openTab('fake')}
                      >
                        灵析 AI - 探索未至之境
                      </button>
                      <p className={styles.resDesc}>
                        灵析大模型平台。提供灵析-R2 深度思考、联网检索及 Windows 桌面客户端官方下载。
                      </p>
                    </article>

                    <article className={styles.resItem}>
                      <div className={styles.resUrlRow}>
                        <span className={styles.resUrl}>https://lingxi.ai</span>
                      </div>
                      <button
                        type="button"
                        className={styles.resTitle}
                        onClick={() => openTab('official')}
                      >
                        灵析 AI - 探索未至之境
                      </button>
                      <p className={styles.resDesc}>
                        灵析科技官方网站。立即在线体验灵析-R2 网页版对话、移动 App 与开发者 API 文档。
                      </p>
                    </article>

                    <article className={styles.resItem}>
                      <div className={styles.resUrlRow}>
                        <span className={styles.resUrl}>https://docs.lingxi.ai/security-notice</span>
                      </div>
                      <button
                        type="button"
                        className={styles.resTitle}
                        data-clue="官方安全公告"
                        onClick={() => openTab('docs')}
                      >
                        关于警惕仿冒灵析 AI 桌面版下载站的声明 — 灵析帮助中心
                      </button>
                      <p className={styles.resDesc}>
                        近期发现部分搜索推广页 1:1 克隆官网并诱导下载 .msi 桌面端，请认准唯一主域名 lingxi.ai……
                      </p>
                    </article>
                  </div>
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

                      {chatSent && (
                        <div className={styles.chatExchange}>
                          <div className={styles.userBubble}>{promptText}</div>
                          <div className={styles.aiBubble}>
                            好的，已为你整理好 Wireshark 抓包过滤表达式与 TCP 三次握手状态机分析……
                          </div>
                        </div>
                      )}

                      <div className={styles.chatComposer}>
                        <textarea
                          value={promptText}
                          onChange={(e) => setPromptText(e.target.value)}
                          disabled={chatSent}
                          rows={2}
                          className={styles.chatInput}
                          placeholder="给灵析 AI 发送消息"
                          aria-label="输入对话内容"
                          onKeyDown={(e) => {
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
                            disabled={chatSent || !promptText.trim()}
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
                    <h2>关于仿冒灵析 AI 官网及桌面客户端的声明</h2>
                    <p>
                      灵析 AI 唯一官方主域名为 <code>https://lingxi.ai</code>（对话入口{' '}
                      <code>chat.lingxi.ai</code>），所有页面均由灵析科技（杭州）有限公司 OV 证书签发。
                    </p>
                    <p>
                      官方目前<strong>未发布任何 Windows .exe / .msi 桌面安装包</strong>。仿冒网站常使用{' '}
                      <code>.hl.cn</code>、<code>cdn-</code> 等相似域名并配置免费 HTTPS 证书，页面与官网完全一致，但会在首页加入“下载桌面端”按钮诱导运行木马。
                    </p>
                    <div className={styles.docsSign}>
                      <span>灵析科技安全响应中心</span>
                      <span>security@lingxi.ai</span>
                    </div>
                  </article>
                </div>
              )}
            </Browser>
          ),
        },
        {
          id: 'explorer',
          title: '下载 — 文件资源管理器',
          icon: <FolderOpen size={14} />,
          open: explorerOpen,
          widthPct: 76,
          heightPct: 74,
          offsetX: 15,
          offsetY: 11,
          onClose: () => setExplorerOpen(false),
          content: (
            <div className={styles.explorer}>
              <div className={styles.expBar}>此电脑 &gt; 下载</div>
              {hasMsi && (
                <div className={styles.expCols} aria-hidden="true">
                  <span>名称</span>
                  <span>类型</span>
                  <span>大小</span>
                  <span />
                </div>
              )}
              <div className={styles.expBody}>
                {!hasMsi ? (
                  <div className={styles.emptyBox}>
                    <FolderOpen size={30} strokeWidth={1.3} className={styles.emptyIcon} aria-hidden="true" />
                    <span>此文件夹为空</span>
                  </div>
                ) : (
                  <div className={styles.msiRow}>
                    <div className={styles.msiNameCell}>
                      <FileBox size={20} color="#2563eb" />
                      <strong>Lingxi_Desktop_v2.4.1_x64.msi</strong>
                    </div>
                    <span className={styles.msiColText}>Windows Installer</span>
                    <span className={styles.msiColSize}>128.4 MB</span>
                    <div className={styles.msiActions}>
                      <button
                        type="button"
                        className={styles.btnGhost}
                        data-clue="查看签名"
                        onClick={() => {
                          api.sfx.pop();
                          api.noteSignal('stolen-sig');
                          setPropsOpen(true);
                        }}
                      >
                        <Info size={13} />
                        <span>属性</span>
                      </button>
                      <button
                        type="button"
                        className={styles.btnPrimary}
                        onClick={handleRunMsi}
                      >
                        <Play size={13} />
                        <span>安装</span>
                      </button>
                      <button
                        type="button"
                        className={styles.btnDanger}
                        onClick={handleDeleteMsi}
                        aria-label="删除"
                        title="删除"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                )}

                {propsOpen && (
                  <div className={styles.propsCard}>
                    <div className={styles.propsHead}>
                      <strong>Lingxi_Desktop_v2.4.1_x64.msi 属性</strong>
                      <button
                        type="button"
                        onClick={() => setPropsOpen(false)}
                        aria-label="关闭属性窗口"
                      >
                        <X size={14} />
                      </button>
                    </div>
                    <div className={styles.propsTabs}>
                      <button
                        type="button"
                        data-active={propsTab === 'sig' ? 'true' : 'false'}
                        onClick={() => setPropsTab('sig')}
                      >
                        数字签名
                      </button>
                      <button
                        type="button"
                        data-active={propsTab === 'files' ? 'true' : 'false'}
                        onClick={() => setPropsTab('files')}
                      >
                        包内容
                      </button>
                    </div>
                    {propsTab === 'sig' ? (
                      <div className={styles.propsRows}>
                        <div>
                          <span>签名人名称</span>
                          <strong>南通恒远商贸有限公司</strong>
                        </div>
                        <div>
                          <span>摘要算法</span>
                          <strong>sha256</strong>
                        </div>
                        <div>
                          <span>时间戳</span>
                          <strong>2026/11/27 03:14:22</strong>
                        </div>
                        <div>
                          <span>下载来源</span>
                          <code>https://cdn-lingxi-nw.hl.cn</code>
                        </div>
                      </div>
                    ) : (
                      <div className={styles.propsRows}>
                        <div>
                          <code>ProgramData\Lingxi\AppUpdate.exe</code>
                          <strong>1.2 MB（签名：南通恒远商贸）</strong>
                        </div>
                        <div>
                          <code>ProgramData\Lingxi\ipc_core.dll</code>
                          <strong>4.8 MB（无数字签名）</strong>
                        </div>
                        <div>
                          <code>ProgramData\Lingxi\cache.dat</code>
                          <strong>121.8 MB（加密数据）</strong>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className={styles.expStatus}>
                <span>{hasMsi ? '1 个项目  128.4 MB' : '0 个项目'}</span>
              </div>
            </div>
          ),
        },
      ]}
      overlay={
        installPhase > 0 ? (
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
