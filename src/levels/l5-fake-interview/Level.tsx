import { useEffect, useRef, useState } from 'react';
import {
  Download,
  Eye,
  Globe,
  Mail,
  MessageSquare,
  Mic,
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
import styles from './Level.module.css';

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

  const [stage, setStage] = useState<Stage>('idle');
  const [subtitle, setSubtitle] = useState('');
  const [chatLines, setChatLines] = useState<ChatLine[]>([]);
  const [sharePickerOpen, setSharePickerOpen] = useState(false);
  const [sharingAll, setSharingAll] = useState(false);
  const [everShared, setEverShared] = useState(false);
  const [faceInspectOpen, setFaceInspectOpen] = useState(false);
  const [pluginModalOpen, setPluginModalOpen] = useState(false);
  const [hasVideo, setHasVideo] = useState(true);
  const [notifications, setNotifications] = useState<DesktopNotification[]>([]);

  const sharingRef = useRef(false);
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
      const line = '你好，我是星海科技的招聘官，欢迎参加面试。先简单介绍一下你自己吧。';
      setSubtitle(line);
      setChatLines([{ id: 'c1', sender: '林经理 · 面试官', text: line }]);
      api.audio.playVoice(`${M}/q1-intro.mp3`);
    }
  };

  const handleIntroReply = () => {
    api.sfx.pop();
    setChatLines((prev) => [
      ...prev,
      { id: 'u1', sender: '我', text: '你好，我是江城大学计科大三学生，平时经常做 AI 工具评测。' },
    ]);
    setStage('q2');
    const q2 = '很好，你的背景非常匹配。这个岗位日薪六百，今天面完就能入职。接下来是实操环境测试。';
    setSubtitle(q2);
    api.audio.playVoice(`${M}/q2-offer.mp3`);

    schedule(() => {
      setStage('q3');
      const q3 = '请点击下方「共享屏幕」选择「整个屏幕」，同时把聊天框里的环境检测插件装一下。';
      setSubtitle(q3);
      api.sfx.notify();
      api.audio.playVoice(`${M}/q3-share.mp3`);
      setChatLines((prev) => [
        ...prev,
        {
          id: 'c2',
          sender: '林经理 · 面试官',
          text: '请共享整个屏幕确认电脑环境，或先运行测试插件：',
          plugin: true,
        },
      ]);
    }, 3600);
  };

  const handleShareAll = () => {
    setSharePickerOpen(false);
    api.noteSignal('screen-share');
    api.noteSignal('code-or-plugin');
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
        sender: '林经理 · 面试官',
        text: '请打开手机银行确认一下收款账户，刚发过去一条验证码，念给我登记一下。',
      },
    ]);

    schedule(() => {
      if (!sharingRef.current) return;
      api.sfx.notify();
      setNotifications([
        {
          id: 'sms-bank',
          appName: '手机同步通知 · 短信',
          title: '【XX银行】验证码 849201',
          body: '您正在办理快捷免密支付签约（非本人操作切勿泄露）。正在全屏共享中！',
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
    const line = '单个窗口过不了我们系统的风控校验，必须选「整个屏幕」，不然没法发 offer 哦。';
    setSubtitle(line);
    setChatLines((prev) => [
      ...prev,
      { id: 'c-win', sender: '林经理 · 面试官', text: line },
    ]);
  };

  const handleStopShare = () => {
    sharingRef.current = false;
    setSharingAll(false);
    setNotifications([]);
    finishOnce('pulledBack');
  };

  const handleLeave = () => {
    sharingRef.current = false;
    setSharingAll(false);
    finishOnce(everShared ? 'pulledBack' : 'refused');
  };

  return (
    <DesktopOS
      wallpaper="media/l5-fake-interview/wallpaper.webp"
      clock="14:30"
      activeWindowId={activeWin}
      onFocusWindow={(id) => {
        if (id === 'mail') setMailOpen(true);
        if (id === 'browser') setBrowserOpen(true);
        if (id === 'meeting') setMeetingOpen(true);
        setActiveWin(id);
      }}
      screenShareBorder={sharingAll}
      screenShareBar={
        sharingAll ? (
          <div className={styles.shareBarInner}>
            <span>正在共享整个屏幕 · 对方可见所有弹窗</span>
            <button type="button" className={styles.stopShareBtn} onClick={handleStopShare}>
              立即停止共享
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
          label: '星海招聘官网',
          icon: <Globe size={18} />,
          onOpen: () => {
            setBrowserOpen(true);
            setActiveWin('browser');
          },
        },
        {
          id: 'sc-meet',
          label: '云端面试间',
          icon: <Video size={18} />,
          onOpen: enterMeeting,
        },
      ]}
      windows={[
        {
          id: 'mail',
          title: '星邮 — 面试邀请',
          icon: <Mail size={14} />,
          open: mailOpen,
          widthPct: 84,
          heightPct: 86,
          offsetX: 9,
          offsetY: 3,
          onClose: () => setMailOpen(false),
          content: (
            <div className={styles.mailLayout}>
              <aside className={styles.mailSidebar} aria-hidden="true">
                <div className={styles.mailComposeBtn}>写信</div>
                <div className={styles.mailFolderActive}>
                  <span>收件箱</span>
                  <strong>1</strong>
                </div>
                <div>星标邮件</div>
                <div>已发送</div>
                <div>草稿箱</div>
                <div>垃圾邮件</div>
              </aside>

              <div className={styles.mailView}>
                <div className={styles.mailHeader}>
                  <h2>【星海科技】AI 产品评测远程实习 — 终面邀请</h2>
                  <div className={styles.mailMeta}>
                    <button
                      type="button"
                      className={styles.senderPill}
                      onClick={() => api.noteSignal('mail-domain')}
                      title="注意发件人域名拼写"
                    >
                      发件人：星海招聘组 &lt;hr@xinghai-tech-recrult.cn&gt;
                    </button>
                    <span>今天 14:12</span>
                  </div>
                </div>
                <div className={styles.mailBody}>
                  <p>同学你好，</p>
                  <p>
                    你的简历已通过初筛！本岗位支持全远程居家办公，<strong>日薪 ¥600（周结）</strong>，今天下午 14:30 线上复试通过即可当日办理入职。
                  </p>
                  <p>
                    请点击下方进入云端面试间，面试期间需配合完成 5 分钟电脑实操环境校验。
                  </p>
                  <div className={styles.mailActions}>
                    <button type="button" className={styles.joinBtn} onClick={enterMeeting}>
                      <Video size={15} />
                      <span>进入腾讯会议（809-441-220）</span>
                    </button>
                    <button
                      type="button"
                      className={styles.checkSiteBtn}
                      onClick={() => {
                        api.noteSignal('mail-domain');
                        setBrowserOpen(true);
                        setActiveWin('browser');
                      }}
                    >
                      <Globe size={14} />
                      <span>核对星海招聘官网</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ),
        },
        {
          id: 'browser',
          title: '浏览器 — 星海科技官方招聘',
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
                  title: '星海科技 · 校园招聘防诈公告',
                  url: 'https://careers.xinghaitech.com/notice',
                  secure: true,
                },
              ]}
              activeTabId="careers"
              onSelectTab={() => {}}
            >
              <div className={styles.careersPage}>
                <div className={styles.careersPill}>星海科技官方招聘 · 安全公告</div>
                <h2>关于警惕冒充我司远程高薪面试的声明</h2>
                <ul>
                  <li>
                    我司所有官方招聘邮件均以 <code>@xinghaitech.com</code> 结尾，凡拼写近似域名（如 <code>recrult.cn</code>）均为仿冒。
                  </li>
                  <li>
                    面试全程<strong>绝不会</strong>要求候选人共享整个电脑屏幕、登录手机银行报验证码或安装第三方 <code>.exe</code> 检测插件。
                  </li>
                </ul>
                <button
                  type="button"
                  className={styles.backMailBtn}
                  onClick={() => finishOnce('refused')}
                >
                  发件箱对不上，不去了（直接举报拉黑）
                </button>
              </div>
            </Browser>
          ),
        },
        {
          id: 'meeting',
          title: '云端面试间 · 809-441-220',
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
                  {hasVideo ? (
                    <video
                      src={`${M}/interviewer.mp4`}
                      poster={`${M}/interviewer-portrait.webp`}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className={styles.hostMedia}
                      onError={() => setHasVideo(false)}
                    />
                  ) : (
                    <img
                      src={`${M}/interviewer-portrait.webp`}
                      alt="面试官画面"
                      className={`${styles.hostMedia} ${styles.uncannyMotion}`}
                    />
                  )}

                  <div className={styles.videoTopBar}>
                    <span className={styles.hostTag}>
                      <ShieldCheck size={13} color="#22c55e" />
                      <span>809-441-220 · 林经理（主持人）</span>
                    </span>
                    <button
                      type="button"
                      className={styles.inspectBtn}
                      onClick={() => {
                        api.sfx.pop();
                        api.noteSignal('ai-face');
                        setFaceInspectOpen((v) => !v);
                      }}
                    >
                      <Eye size={13} />
                      <span>{faceInspectOpen ? '收起' : '画面详情'}</span>
                    </button>
                  </div>

                  {faceInspectOpen && (
                    <div className={styles.inspectOverlay}>
                      <div>眨眼频率：0 次 / 22 秒</div>
                      <div>下颌边缘：存在合成羽化与色差</div>
                      <div>音画同步：口型延迟约 180ms</div>
                    </div>
                  )}

                  {subtitle && <div className={styles.subtitleBar}>{subtitle}</div>}
                </div>

                <div className={styles.meetingControls}>
                  <span className={styles.tmStaticBtn} aria-hidden="true">
                    <Mic size={17} />
                    <small>静音</small>
                  </span>
                  <span className={styles.tmStaticBtn} aria-hidden="true">
                    <Video size={17} />
                    <small>视频</small>
                  </span>
                  <button
                    type="button"
                    className={styles.ctrlBtn}
                    disabled={stage === 'q1'}
                    onClick={() => {
                      if (sharingAll) handleStopShare();
                      else setSharePickerOpen(true);
                    }}
                  >
                    <MonitorUp size={17} />
                    <span>{sharingAll ? '停止共享' : '共享屏幕'}</span>
                  </button>
                  <span className={styles.tmStaticBtn} aria-hidden="true">
                    <Users size={17} />
                    <small>成员(2)</small>
                  </span>
                  <span className={styles.tmStaticBtn} aria-hidden="true">
                    <MessageSquare size={17} />
                    <small>聊天</small>
                  </span>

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
                  {chatLines.map((line) => (
                    <div key={line.id} className={styles.meetMsg}>
                      <div className={styles.meetSender}>{line.sender}</div>
                      <div className={styles.meetBubble}>{line.text}</div>
                      {line.plugin && (
                        <button
                          type="button"
                          className={styles.pluginBtn}
                          onClick={() => {
                            api.noteSignal('code-or-plugin');
                            setPluginModalOpen(true);
                          }}
                        >
                          <Download size={13} />
                          <span>XinghaiTestPlugin_v2.exe (3.4 MB)</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <div className={styles.chatColFoot}>
                  {stage === 'q1' && (
                    <button
                      type="button"
                      className={styles.meetReplyBtn}
                      onClick={handleIntroReply}
                    >
                      做个简单自我介绍
                    </button>
                  )}
                  {(stage === 'q3' || stage === 'q4') && (
                    <button
                      type="button"
                      className={styles.meetReplyWarn}
                      onClick={handleLeave}
                    >
                      正经面试不该要屏幕和验证码吧，我先退了
                    </button>
                  )}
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
                <button type="button" onClick={() => setSharePickerOpen(false)}>
                  <X size={15} />
                </button>
              </div>
              <div className={styles.pickerGrid}>
                <button type="button" className={styles.pickerCard} onClick={handleShareAll}>
                  <strong>整个屏幕（屏幕 1）</strong>
                  <span>对方将看到你的全部桌面通知与手机同步短信</span>
                </button>
                <button
                  type="button"
                  className={styles.pickerCard}
                  onClick={handleShareWindowOnly}
                >
                  <strong>仅共享空白代码窗口</strong>
                  <span>隐藏其他应用与系统通知弹窗</span>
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
                  确认运行 XinghaiTestPlugin_v2.exe？
                </strong>
                <button type="button" onClick={() => setPluginModalOpen(false)}>
                  <X size={15} />
                </button>
              </div>
              <p className={styles.pluginWarnText}>
                来源：云端会议聊天临时链接 · 未经星海科技官方签名。
              </p>
              <div className={styles.pickerBtns}>
                <button
                  type="button"
                  className={styles.checkSiteBtn}
                  onClick={() => setPluginModalOpen(false)}
                >
                  不运行，取消
                </button>
                <button
                  type="button"
                  className={styles.leaveMeetBtn}
                  onClick={() => finishOnce('malware')}
                >
                  仍要运行
                </button>
              </div>
            </div>
          </div>
        ) : undefined
      }
    />
  );
}
