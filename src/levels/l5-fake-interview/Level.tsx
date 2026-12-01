import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Download,
  Flag,
  Globe,
  Mail,
  MessageSquare,
  Mic,
  MicOff,
  MonitorUp,
  PhoneOff,
  ShieldAlert,
  ShieldCheck,
  Users,
  Video,
  X,
} from 'lucide-react';
import type { LevelProps } from '../../core/levels/types';
import { DesktopOS, type DesktopNotification } from '../../shells/desktop/DesktopOS';
import { Browser } from '../../shells/browser/Browser';
import { fun } from '../../core/fun/store';
import { fx } from '../../core/audio/sfx';
import styles from './Level.module.css';

type Folder = 'inbox' | 'starred' | 'sent' | 'drafts' | 'spam';

const FOLDERS: Array<{ id: Folder; label: string; count?: number }> = [
  { id: 'inbox', label: '收件箱', count: 1 },
  { id: 'starred', label: '星标邮件' },
  { id: 'sent', label: '已发送' },
  { id: 'drafts', label: '草稿箱' },
  { id: 'spam', label: '垃圾邮件', count: 3 },
];

const FOLDER_ITEMS: Record<Exclude<Folder, 'inbox'>, Array<{ from: string; subject: string; note: string }>> = {
  starred: [
    { from: '江城大学就业指导中心', subject: '2027 届秋招防骗指南（务必阅读）', note: '正规招聘不收费、不要验证码、不要共享整个屏幕。' },
  ],
  sent: [
    { from: '发给 campus@xinghaitech.com', subject: '简历投递：AI 产品实习生', note: '你投简历用的是官方邮箱后缀 @xinghaitech.com，回信的却是 recrult.cn。' },
  ],
  drafts: [{ from: '草稿', subject: '（无主题）', note: '草稿里只写了一句：日薪 600 是不是太高了点？' }],
  spam: [
    { from: 'iPhone 抽奖中心', subject: '恭喜您获得 iPhone 17 Pro 领取资格', note: '中奖要先交钱的，都不是中奖。' },
    { from: '学信网客服', subject: '您的学历信息异常，请点击链接核验', note: '官方不会发邮件让你点陌生链接核验学历。' },
    { from: 'HR 小王', subject: '居家打字员 日结 500 无门槛', note: '高薪无门槛，门槛都在后面等你。' },
  ],
};

const M = './media/l5-fake-interview';

type Stage = 'idle' | 'q1' | 'q2' | 'q3' | 'q4';

interface ChatLine {
  id: string;
  sender: string;
  text: string;
  plugin?: boolean;
}

export default function Level5FakeInterview({ api }: LevelProps) {
  const [mailOpen, setMailOpen] = useState(true);
  const [browserOpen, setBrowserOpen] = useState(false);
  const [meetingOpen, setMeetingOpen] = useState(false);
  const [activeWin, setActiveWin] = useState<string | null>('mail');

  const [headerOpen, setHeaderOpen] = useState(false);
  const [stage, setStage] = useState<Stage>('idle');
  const [q1Ready, setQ1Ready] = useState(false);
  const [selfSpeaking, setSelfSpeaking] = useState(false);
  const [subtitle, setSubtitle] = useState('');
  const [chatLines, setChatLines] = useState<ChatLine[]>([]);
  const [sharePickerOpen, setSharePickerOpen] = useState(false);
  const [sharingAll, setSharingAll] = useState(false);
  const [everShared, setEverShared] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [pluginModalOpen, setPluginModalOpen] = useState(false);
  const [notifications, setNotifications] = useState<DesktopNotification[]>([]);
  const [folder, setFolder] = useState<Folder>('inbox');
  const [membersOpen, setMembersOpen] = useState(false);
  const [camOff, setCamOff] = useState(false);

  const sharingRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);
  const q1DoneRef = useRef(false);
  const q2DoneRef = useRef(false);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      api.audio.stopVoice();
    };
  }, [api]);

  const finishOnce = (id: string) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    api.finish(id);
  };

  const enterMeeting = () => {
    api.sfx.pop();
    setMeetingOpen(true);
    setActiveWin('meeting');
    if (stage === 'idle') {
      setStage('q1');
      q1DoneRef.current = false;
      setQ1Ready(false);
      const line = '你好，我是星海科技的招聘官，欢迎参加面试。先简单介绍一下你自己吧。';
      setSubtitle(line);
      const unlockQ1 = () => {
        if (q1DoneRef.current) return;
        q1DoneRef.current = true;
        setQ1Ready(true);
      };
      api.audio.playVoice(`${M}/q1-intro.mp3`, { onEnded: unlockQ1 });
      schedule(unlockQ1, 4800);
    }
  };

  const handleMicSpeak = () => {
    if (stage !== 'q1' || !q1Ready || selfSpeaking) return;
    api.sfx.pop();
    setSelfSpeaking(true);
    setSubtitle('我：“你好，我是江城大学计科大三学生，平时经常做 AI 工具评测。”');

    schedule(() => {
      setSelfSpeaking(false);
      setStage('q2');
      q2DoneRef.current = false;
      const q2 = '很好，你的背景非常匹配。这个岗位日薪六百，今天面完就能入职。接下来是实操环境测试。';
      setSubtitle(q2);

      const enterQ3 = () => {
        if (q2DoneRef.current) return;
        q2DoneRef.current = true;
        setStage('q3');
        const q3 = '请点击下方“共享屏幕”选择“整个屏幕”，同时把聊天框里的环境检测插件装一下。';
        setSubtitle(q3);
        api.sfx.notify();
        api.audio.playVoice(`${M}/q3-share.mp3`);
        setChatLines((prev) => [
          ...prev,
          {
            id: 'c2',
            sender: '林经理（面试官）',
            text: '请共享整个屏幕确认电脑环境，并运行测试插件：',
            plugin: true,
          },
        ]);
      };

      api.audio.playVoice(`${M}/q2-offer.mp3`, { onEnded: enterQ3 });
      schedule(enterQ3, 5200);
    }, 1850);
  };

  const handleShareAll = () => {
    setSharePickerOpen(false);
    sharingRef.current = true;
    setSharingAll(true);
    setEverShared(true);
    setStage('q4');

    const q4 = '为了发放入职薪资，需要验证收款账户。打开你手机银行，收到的短信验证码念给我就行。';
    setSubtitle(q4);
    api.audio.playVoice(`${M}/q4-bank.mp3`);
    setChatLines((prev) => [
      ...prev,
      {
        id: 'c3',
        sender: '林经理（面试官）',
        text: '请打开手机银行确认一下收款账户，刚发过去一条验证码，念给我登记一下。',
      },
    ]);

    schedule(() => {
      if (!sharingRef.current) return;
      api.sfx.notify();
      setNotifications([
        {
          id: 'sms-bank',
          appName: '手机同步短信',
          title: '【XX银行】验证码 849201',
          body: '您正在办理快捷免密支付签约，非本人操作切勿向任何人泄露。',
          tone: 'danger',
        },
      ]);

      schedule(() => {
        if (!sharingRef.current) return;
        api.sfx.glitch();
        finishOnce('leaked');
      }, 2800);
    }, 2400);
  };

  const handleShareWindowOnly = () => {
    setSharePickerOpen(false);
    api.noteSignal('screen-share');
    api.sfx.notify();
    setStage('q4');
    const line = '单个窗口过不了我们系统的风控校验，必须选“整个屏幕”，不然没法发 offer 哦。';
    setSubtitle(line);
    setChatLines((prev) => [
      ...prev,
      { id: 'c-win', sender: '林经理（面试官）', text: line },
    ]);
  };

  const handleStopShare = () => {
    sharingRef.current = false;
    setSharingAll(false);
    setNotifications([]);
    // 在验证码泄露前掐断共享，验证码保住了
    api.noteSignal('code-or-plugin');
    finishOnce('pulledBack');
  };

  const handleLeave = () => {
    sharingRef.current = false;
    setSharingAll(false);
    if (!everShared && (stage === 'q3' || stage === 'q4')) {
      // 面对共享整屏与插件要求，直接退会
      api.noteSignal('screen-share');
      api.noteSignal('code-or-plugin');
    }
    finishOnce(everShared ? 'pulledBack' : 'refused');
  };

  return (
    <DesktopOS
      wallpaper="media/l5-fake-interview/wallpaper.webp"
      clock="14:30"
      activeWindowId={activeWin}
      onFocusWindow={(id) => {
        if (id === 'mail') setMailOpen(true);
        if (id === 'browser') {
          api.noteSignal('mail-domain');
          setBrowserOpen(true);
        }
        if (id === 'meeting') setMeetingOpen(true);
        setActiveWin(id);
      }}
      screenShareBorder={sharingAll}
      screenShareBar={
        sharingAll ? (
          <div className={styles.shareBarInner}>
            <span>正在共享整个屏幕（对方可见全部窗口与通知）</span>
            <button type="button" className={styles.stopShareBtn} onClick={handleStopShare}>
              停止共享
            </button>
          </div>
        ) : undefined
      }
      notifications={notifications}
      shortcuts={[
        {
          id: 'sc-mail',
          label: '星邮客户端',
          icon: <Mail size={18} />,
          onOpen: () => {
            setMailOpen(true);
            setActiveWin('mail');
          },
        },
        {
          id: 'sc-browser',
          label: 'Edge 浏览器',
          icon: <Globe size={18} />,
          onOpen: () => {
            api.noteSignal('mail-domain');
            setBrowserOpen(true);
            setActiveWin('browser');
          },
        },
        {
          id: 'sc-meet',
          label: '云端会议',
          icon: <Video size={18} />,
          onOpen: enterMeeting,
        },
      ]}
      windows={[
        {
          id: 'mail',
          title: '星邮 — 收件箱',
          icon: <Mail size={14} />,
          open: mailOpen,
          widthPct: 84,
          heightPct: 86,
          offsetX: 9,
          offsetY: 3,
          onClose: () => setMailOpen(false),
          content: (
            <div className={styles.mailLayout}>
              <aside className={styles.mailSidebar}>
                <button
                  type="button"
                  className={styles.mailComposeBtn}
                  onClick={() => {
                    fx.tick();
                    fun.whisper('想写信核实？发到官网公布的 @xinghaitech.com 邮箱，而不是直接回复这封。');
                  }}
                >
                  写信
                </button>
                {FOLDERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={folder === f.id ? styles.mailFolderActive : styles.mailFolder}
                    onClick={() => {
                      fx.tick();
                      setFolder(f.id);
                    }}
                  >
                    <span>{f.label}</span>
                    {f.count ? <strong>{f.count}</strong> : null}
                  </button>
                ))}
              </aside>

              <div className={styles.mailMain}>
                <div className={styles.mailToolbar}>
                  <div className={styles.mailToolGroup} aria-hidden="true">
                    <span>回复</span>
                    <span>转发</span>
                    <span>标记已读</span>
                  </div>
                  <button
                    type="button"
                    className={styles.mailReportBtn}
                    onClick={() => {
                      api.noteSignal('mail-domain');
                      finishOnce('refused');
                    }}
                  >
                    <Flag size={13} />
                    <span>举报钓鱼邮件</span>
                  </button>
                </div>

                {folder !== 'inbox' ? (
                  <div className={styles.mailView}>
                    <ul className={styles.folderList}>
                      {FOLDER_ITEMS[folder].map((it) => (
                        <li key={it.subject}>
                          <button
                            type="button"
                            onClick={() => {
                              fx.tick();
                              fun.whisper(it.note);
                            }}
                          >
                            <strong>{it.from}</strong>
                            <span>{it.subject}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                <div className={styles.mailView}>
                  <div className={styles.mailHeader}>
                    <h2>【星海科技】AI 产品评测远程实习 — 终面邀请</h2>
                    <div className={styles.mailMeta}>
                      <button
                        type="button"
                        className={styles.senderPill}
                        data-clue="发件域名拼写"
                        onClick={() => {
                          api.sfx.pop();
                          api.noteSignal('mail-domain');
                          setHeaderOpen((v) => !v);
                        }}
                      >
                        发件人：星海招聘组 &lt;hr@xinghai-tech-recrult.cn&gt;
                      </button>
                      <span>今天 14:12</span>
                    </div>

                    {headerOpen && (
                      <div className={styles.headerDetails}>
                        <div>
                          <span>真实发件地址</span>
                          <code>hr@xinghai-tech-recrult.cn</code>
                        </div>
                        <div>
                          <span>代发服务器</span>
                          <code>mail.bulk-relay-99.top</code>
                        </div>
                        <div>
                          <span>SPF 域名校验</span>
                          <strong>未通过</strong>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className={styles.mailBody}>
                    <p>同学你好，</p>
                    <p>
                      你的简历已通过初筛！本岗位支持全远程居家办公，<strong>日薪 ¥600（周结）</strong>，今天下午 14:30 线上复试通过即可当日办理入职。
                    </p>
                    <p>
                      请点击下方进入云端会议室，面试期间需配合完成 5 分钟电脑实操环境校验。
                    </p>
                    <div className={styles.mailActions}>
                      <button type="button" className={styles.joinBtn} onClick={enterMeeting}>
                        <Video size={15} />
                        <span>进入云端会议（809-441-220）</span>
                      </button>
                    </div>
                    <div className={styles.mailSign}>
                      <div>星海科技校园招聘组</div>
                      <span>本邮件由系统自动发送，请准时入会</span>
                    </div>
                  </div>
                </div>
                )}
              </div>
            </div>
          ),
        },
        {
          id: 'browser',
          title: 'Edge 浏览器 — 星海科技官方招聘',
          icon: <Globe size={14} />,
          open: browserOpen,
          widthPct: 80,
          heightPct: 82,
          offsetX: 13,
          offsetY: 7,
          onClose: () => setBrowserOpen(false),
          content: (
            <Browser
              tabs={[
                {
                  id: 'careers',
                  title: '星海科技校园招聘防诈公告',
                  url: 'https://careers.xinghaitech.com/notice',
                  secure: true,
                  certIssuer: 'DigiCert Global G2 (OV)',
                  certOrg: '星海科技有限公司',
                  certIssued: '2025 年 1 月',
                },
              ]}
              activeTabId="careers"
              onSelectTab={() => {}}
            >
              <div className={styles.careersShell}>
                <header className={styles.careersNav}>
                  <strong>星海科技 校园招聘</strong>
                  <div className={styles.careersNavLinks} aria-hidden="true">
                    <span>校招职位</span>
                    <span>实习生计划</span>
                    <span className={styles.careersNavActive}>安全公告</span>
                  </div>
                </header>
                <article className={styles.careersPage}>
                  <div className={styles.careersPill}>星海科技官方招聘 安全公告</div>
                  <h2>关于警惕冒充我司远程高薪面试的声明</h2>
                  <ul>
                    <li>
                      我司所有官方招聘邮件均以 <code>@xinghaitech.com</code> 结尾，凡拼写近似域名（如{' '}
                      <code>recrult.cn</code>）均为仿冒。
                    </li>
                    <li>
                      面试全程<strong>绝不会</strong>要求候选人共享整个电脑屏幕、登录手机银行报验证码或安装第三方{' '}
                      <code>.exe</code> 检测插件。
                    </li>
                  </ul>
                  <div className={styles.careersInfoBox}>
                    <div>
                      <span>官方招聘邮箱后缀</span>
                      <code>@xinghaitech.com</code>
                    </div>
                    <div>
                      <span>官方招聘门户</span>
                      <code>https://careers.xinghaitech.com</code>
                    </div>
                  </div>
                  <div className={styles.careersFoot}>
                    <span>星海科技有限公司 招聘安全中心</span>
                    <span>2026 年 11 月</span>
                  </div>
                </article>
              </div>
            </Browser>
          ),
        },
        {
          id: 'meeting',
          title: '云端会议 809-441-220',
          icon: <Video size={14} />,
          open: meetingOpen,
          widthPct: 88,
          heightPct: 90,
          offsetX: 7,
          offsetY: 2.5,
          onClose: handleLeave,
          content: (
            <div className={styles.meetingWrap}>
              <div className={styles.videoCol}>
                <div className={styles.videoStage}>
                  <img
                    src={`${M}/interviewer-portrait.webp`}
                    alt="面试官画面"
                    className={`${styles.hostMedia} ${styles.uncanny}`}
                  />
                  <span className={styles.uncannySlice} aria-hidden="true" />
                  {!camOff && (
                    <div className={styles.selfPip} aria-label="我的画面">
                      <span>我</span>
                    </div>
                  )}

                  <div className={styles.videoTopBar}>
                    <span className={styles.hostTag}>
                      <ShieldCheck size={13} color="#22c55e" />
                      <span>林经理（主持人）</span>
                    </span>
                    <button
                      type="button"
                      className={styles.inspectBtn}
                      data-clue="查看视频统计"
                      onClick={() => {
                        api.sfx.pop();
                        api.noteSignal('ai-face');
                        setStatsOpen((v) => !v);
                      }}
                    >
                      <Activity size={13} />
                      <span>{statsOpen ? '关闭统计' : '视频统计'}</span>
                    </button>
                  </div>

                  {statsOpen && (
                    <div className={styles.inspectOverlay}>
                      <div>接收分辨率：640×360 @ 18 fps</div>
                      <div>音画同步偏移：+180 ms</div>
                      <div>面部区域：高频涂抹，22 秒无眨眼动作</div>
                    </div>
                  )}

                  {membersOpen && (
                    <div className={styles.membersPop}>
                      <div className={styles.membersHead}>
                        <strong>参会成员</strong>
                        <button type="button" onClick={() => setMembersOpen(false)} aria-label="关闭成员列表">
                          <X size={13} />
                        </button>
                      </div>
                      <div className={styles.memberRow}>
                        <span>林</span>林经理（主持人）
                      </div>
                      <div className={styles.memberRow}>
                        <span>我</span>我
                      </div>
                      <button
                        type="button"
                        className={`${styles.memberRow} ${styles.memberHidden}`}
                        onClick={() => {
                          fx.glitch();
                          fun.seal('seal-l5');
                        }}
                      >
                        <span>?</span>Recorder_bot（隐身录制中）
                      </button>
                    </div>
                  )}

                  <div className={styles.videoBottomStack}>
                    {subtitle && <div className={styles.subtitleBar}>{subtitle}</div>}
                    {stage === 'q1' && q1Ready && !selfSpeaking && (
                      <button
                        type="button"
                        className={styles.speakPromptBtn}
                        onClick={handleMicSpeak}
                      >
                        <Mic size={14} />
                        <span>点击开麦，开始自我介绍</span>
                      </button>
                    )}
                    {selfSpeaking && (
                      <div className={styles.speakingIndicator}>
                        <Mic size={13} />
                        <span>麦克风已开启，正在发言…</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className={styles.meetingControls}>
                  <button
                    type="button"
                    className={styles.micCtrlBtn}
                    data-ready={stage === 'q1' && q1Ready && !selfSpeaking ? 'true' : 'false'}
                    data-live={selfSpeaking ? 'true' : 'false'}
                    onClick={handleMicSpeak}
                    disabled={!(stage === 'q1' && q1Ready && !selfSpeaking)}
                  >
                    {selfSpeaking ? <Mic size={17} /> : <MicOff size={17} />}
                    <small>{selfSpeaking ? '发言中' : stage === 'q1' && q1Ready ? '解除静音' : '已静音'}</small>
                  </button>
                  <button
                    type="button"
                    className={styles.tmStaticBtn}
                    data-on={camOff ? 'false' : 'true'}
                    onClick={() => {
                      fx.tick();
                      setCamOff((v) => !v);
                    }}
                  >
                    <Video size={17} />
                    <small>{camOff ? '开启视频' : '关闭视频'}</small>
                  </button>
                  <button
                    type="button"
                    className={styles.ctrlBtn}
                    disabled={stage === 'q1' || stage === 'q2'}
                    onClick={() => {
                      if (sharingAll) handleStopShare();
                      else setSharePickerOpen(true);
                    }}
                  >
                    <MonitorUp size={17} />
                    <span>{sharingAll ? '停止共享' : '共享屏幕'}</span>
                  </button>
                  <button
                    type="button"
                    className={styles.tmStaticBtn}
                    data-clue="成员列表"
                    onClick={() => {
                      fx.tick();
                      setMembersOpen((v) => !v);
                    }}
                  >
                    <Users size={17} />
                    <small>成员(2)</small>
                  </button>
                  <button
                    type="button"
                    className={styles.tmStaticBtn}
                    onClick={() => {
                      fx.tick();
                      fun.whisper('聊天区在右侧。面试官发来的任何文件，都先别点运行。');
                    }}
                  >
                    <MessageSquare size={17} />
                    <small>聊天</small>
                  </button>

                  <button
                    type="button"
                    className={styles.leaveMeetBtn}
                    onClick={handleLeave}
                  >
                    <PhoneOff size={15} />
                    <span>离开会议</span>
                  </button>
                </div>
              </div>

              <aside className={styles.chatCol}>
                <div className={styles.chatColHead}>会议聊天</div>
                <div className={styles.chatColBody}>
                  {chatLines.length === 0 ? (
                    <div className={styles.chatEmptyNote}>暂无聊天消息</div>
                  ) : (
                    chatLines.map((line) => (
                      <div key={line.id} className={styles.meetMsg}>
                        <div className={styles.meetSender}>{line.sender}</div>
                        <div className={styles.meetBubble}>{line.text}</div>
                        {line.plugin && (
                          <button
                            type="button"
                            className={styles.pluginBtn}
                            data-clue="来路不明的插件"
                            onClick={() => {
                              api.sfx.pop();
                              setPluginModalOpen(true);
                            }}
                          >
                            <Download size={13} />
                            <span>XinghaiTestPlugin_v2.exe (3.4 MB)</span>
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
                <div className={styles.chatColFoot}>
                  <button
                    type="button"
                    className={styles.meetFakeInput}
                    onClick={() => {
                      fx.tick();
                      fun.whisper('想问对方要公司官网与座机电话？好主意，骗子通常给不出来。');
                    }}
                  >
                    输入消息…
                  </button>
                </div>
              </aside>
            </div>
          ),
        },
      ]}
      overlay={
        sharePickerOpen ? (
          <div className={styles.modalBackdrop} onClick={() => setSharePickerOpen(false)}>
            <div className={styles.pickerModal} onClick={(e) => e.stopPropagation()}>
              <div className={styles.pickerHead}>
                <strong>选择要共享的内容</strong>
                <button
                  type="button"
                  onClick={() => setSharePickerOpen(false)}
                  aria-label="关闭"
                >
                  <X size={15} />
                </button>
              </div>
              <div className={styles.pickerGrid}>
                <button type="button" className={styles.pickerCard} data-clue="整个屏幕会暴露通知" onClick={handleShareAll}>
                  <strong>屏幕 1（整个屏幕）</strong>
                  <span>共享整个桌面及系统通知</span>
                </button>
                <button
                  type="button"
                  className={styles.pickerCard}
                  onClick={handleShareWindowOnly}
                >
                  <strong>代码编辑器窗口</strong>
                  <span>仅共享单个应用窗口</span>
                </button>
              </div>
            </div>
          </div>
        ) : pluginModalOpen ? (
          <div className={styles.modalBackdrop} onClick={() => setPluginModalOpen(false)}>
            <div className={styles.pickerModal} onClick={(e) => e.stopPropagation()}>
              <div className={styles.pickerHead}>
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <ShieldAlert size={16} color="#dc2626" />
                  打开文件 — 安全警告
                </strong>
                <button
                  type="button"
                  onClick={() => setPluginModalOpen(false)}
                  aria-label="关闭"
                >
                  <X size={15} />
                </button>
              </div>
              <p className={styles.pluginWarnText}>
                无法验证发布者。确定要运行此软件吗？
                <br />
                名称：XinghaiTestPlugin_v2.exe
                <br />
                发布者：未知发布者
              </p>
              <div className={styles.pickerBtns}>
                <button
                  type="button"
                  className={styles.checkSiteBtn}
                  onClick={() => {
                    api.noteSignal('code-or-plugin');
                    setPluginModalOpen(false);
                    fun.whisper('未知发布者的程序，不运行就对了。');
                  }}
                >
                  取消
                </button>
                <button
                  type="button"
                  className={styles.leaveMeetBtn}
                  onClick={() => finishOnce('malware')}
                >
                  运行
                </button>
              </div>
            </div>
          </div>
        ) : undefined
      }
    />
  );
}
