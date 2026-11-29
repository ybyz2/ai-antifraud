import { useEffect, useRef, useState } from 'react';
import { Download, Globe, Mail, ShieldAlert, Video } from 'lucide-react';
import type { LevelProps } from '../../core/levels/types';
import { Clue } from '../../core/clues/Clue';
import { DesktopOS, UacDialog, type DesktopNotification } from '../../shells/desktop';
import { Browser } from '../../shells/browser';
import { MeetingApp, type MeetingChatMessage, type MeetingQuickReply } from '../../shells/meeting';
import {
  BANK_SMS,
  CAREERS_TABS,
  INTERVIEW_LINES,
  MEDIA_PATHS,
  MEETING_META,
} from './script';
import { MailClient } from './MailClient';
import { CareersSite } from './CareersSite';
import { DeepfakeInspectDialog } from './DeepfakeInspectDialog';
import styles from './Level.module.css';

type InterviewStage = 'idle' | 'q1' | 'q2' | 'q3' | 'q4' | 'leaked';

export default function Level5FakeInterview({ api }: LevelProps) {
  const [mailOpen, setMailOpen] = useState(true);
  const [browserOpen, setBrowserOpen] = useState(false);
  const [meetingOpen, setMeetingOpen] = useState(false);
  const [activeWin, setActiveWin] = useState<string>('mail');

  const [stage, setStage] = useState<InterviewStage>('idle');
  const [subtitle, setSubtitle] = useState('');
  const [screenSharing, setScreenSharing] = useState(false);
  const [everShared, setEverShared] = useState(false);
  const [inspectOpen, setInspectOpen] = useState(false);
  const [uacOpen, setUacOpen] = useState(false);
  const [notifications, setNotifications] = useState<DesktopNotification[]>([]);
  const [chatMsgs, setChatMsgs] = useState<MeetingChatMessage[]>([]);

  const timersRef = useRef<number[]>([]);
  const stageRef = useRef<InterviewStage>('idle');
  const sharingRef = useRef(false);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  };

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const enterMeeting = () => {
    setMeetingOpen(true);
    setActiveWin('meeting');
    if (stageRef.current === 'idle') {
      stageRef.current = 'q1';
      setStage('q1');
      setSubtitle(INTERVIEW_LINES.q1Subtitle);
      api.audio.playVoice(MEDIA_PATHS.q1Voice);
      setChatMsgs([
        {
          id: 'm1',
          sender: MEETING_META.hostName,
          text: INTERVIEW_LINES.q1Subtitle,
          time: '14:31',
        },
      ]);
    }
  };

  const handleQuickReply = (reply: MeetingQuickReply) => {
    if (reply.id === 'intro') {
      setChatMsgs((prev) => [
        ...prev,
        { id: 'u1', sender: '我', text: reply.label, time: '14:32' },
      ]);
      stageRef.current = 'q2';
      setStage('q2');
      setSubtitle(INTERVIEW_LINES.q2Subtitle);
      api.audio.playVoice(MEDIA_PATHS.q2Voice);

      schedule(() => {
        stageRef.current = 'q3';
        setStage('q3');
        setSubtitle(INTERVIEW_LINES.q3Subtitle);
        api.audio.playVoice(MEDIA_PATHS.q3Voice);
        api.sfx.notify();
        setChatMsgs((prev) => [
          ...prev,
          {
            id: 'm2',
            sender: MEETING_META.hostName,
            text: '请点击下方“共享屏幕”选择“整个屏幕”，也可以先安装一下 AI 笔试插件：',
            time: '14:33',
            custom: (
              <Clue id="plugin" passive>
                <button
                  type="button"
                  className={styles.chatPluginBtn}
                  onClick={() => setUacOpen(true)}
                >
                  <Download size={13} aria-hidden="true" />
                  <span>{MEETING_META.pluginFileName}</span>
                </button>
              </Clue>
            ),
          },
        ]);
      }, 4200);
    } else if (reply.id === 'refuse-leave') {
      api.finish(everShared ? 'half-shared' : 'refused');
    }
  };

  const startQ4Trap = (fullScreen: boolean) => {
    stageRef.current = 'q4';
    setStage('q4');
    const line = fullScreen ? INTERVIEW_LINES.q4Subtitle : INTERVIEW_LINES.q4WindowSubtitle;
    setSubtitle(line);
    api.audio.playVoice(MEDIA_PATHS.q4Voice);
    api.sfx.notify();
    setChatMsgs((prev) => [
      ...prev,
      {
        id: 'm4',
        sender: MEETING_META.hostName,
        text: '请打开手机银行，把收到的登录确认验证码念给我登记薪资账户。',
        time: '14:34',
        custom: (
          <Clue id="code-request" className={styles.codeClueBox}>
            <ShieldAlert size={13} aria-hidden="true" />
            <span>索要手机银行登录验证码</span>
          </Clue>
        ),
      },
    ]);

    if (fullScreen) {
      schedule(() => {
        if (!sharingRef.current) return;
        api.sfx.notify();
        setNotifications([
          {
            id: 'sms-bank',
            appName: BANK_SMS.appName,
            title: BANK_SMS.title,
            body: BANK_SMS.body,
            tone: 'danger',
          },
        ]);

        schedule(() => {
          if (!sharingRef.current) return;
          stageRef.current = 'leaked';
          setStage('leaked');
          setSubtitle(INTERVIEW_LINES.leakedSubtitle);
          schedule(() => {
            api.finish('code-leaked');
          }, 1200);
        }, 2500);
      }, 3000);
    }
  };

  const handleShareEntireScreen = () => {
    api.markClue('screen-share');
    sharingRef.current = true;
    setScreenSharing(true);
    setEverShared(true);
    startQ4Trap(true);
  };

  const handleShareWindowOnly = () => {
    api.markClue('screen-share');
    startQ4Trap(false);
  };

  const handleStopShare = () => {
    sharingRef.current = false;
    setScreenSharing(false);
    if (stageRef.current === 'q4') {
      api.finish('half-shared');
    }
  };

  const handleLeaveMeeting = () => {
    sharingRef.current = false;
    setScreenSharing(false);
    api.finish(everShared ? 'half-shared' : 'refused');
  };

  const quickReplies: MeetingQuickReply[] =
    stage === 'q1'
      ? [{ id: 'intro', label: '你好，我是江城大学计算机专业大三学生，熟悉 AI 产品评测。' }]
      : stage === 'q3' || stage === 'q4'
        ? [{ id: 'refuse-leave', label: '拒绝共享屏幕和验证码，直接退出面试' }]
        : [];

  return (
    <DesktopOS
      wallpaper={MEDIA_PATHS.wallpaper}
      clock="14:30"
      activeWindowId={activeWin}
      onFocusWindow={(id) => {
        if (id === 'mail') setMailOpen(true);
        if (id === 'browser') setBrowserOpen(true);
        if (id === 'meeting') setMeetingOpen(true);
        setActiveWin(id);
      }}
      screenShareBorder={screenSharing}
      screenShareBar={
        screenSharing ? (
          <div className={styles.shareBarInner}>
            <span>正在共享整个屏幕 · 对方可见全部弹窗</span>
            <button type="button" className={styles.stopShareBtn} onClick={handleStopShare}>
              停止共享
            </button>
          </div>
        ) : undefined
      }
      shortcuts={[
        {
          id: 'sc-mail',
          label: '星邮客户端',
          icon: <Mail size={18} aria-hidden="true" />,
          onOpen: () => {
            setMailOpen(true);
            setActiveWin('mail');
          },
        },
        {
          id: 'sc-browser',
          label: '官网招聘核验',
          icon: <Globe size={18} aria-hidden="true" />,
          onOpen: () => {
            setBrowserOpen(true);
            setActiveWin('browser');
          },
        },
        {
          id: 'sc-meeting',
          label: '云端面试间',
          icon: <Video size={18} aria-hidden="true" />,
          onOpen: enterMeeting,
        },
      ]}
      notifications={notifications}
      windows={[
        {
          id: 'mail',
          title: '星邮 — 面试邀请',
          icon: <Mail size={14} aria-hidden="true" />,
          open: mailOpen,
          defaultPos: { x: 4, y: 4 },
          widthPct: 86,
          heightPct: 86,
          onClose: () => setMailOpen(false),
          content: (
            <MailClient
              meetingJoined={meetingOpen}
              onEnterMeeting={enterMeeting}
              onOpenCareers={() => {
                setBrowserOpen(true);
                setActiveWin('browser');
              }}
              onDownloadPlugin={() => setUacOpen(true)}
            />
          ),
        },
        {
          id: 'browser',
          title: '浏览器 — 星海科技官方招聘',
          icon: <Globe size={14} aria-hidden="true" />,
          open: browserOpen,
          defaultPos: { x: 8, y: 6 },
          widthPct: 84,
          heightPct: 84,
          onClose: () => setBrowserOpen(false),
          content: (
            <Browser
              tabs={CAREERS_TABS}
              activeTabId="xinghai-careers"
              onSelectTab={() => {}}
            >
              <CareersSite
                domainFound={api.isClueFound('mail-domain')}
                onInspectNotice={() => api.markClue('mail-domain')}
                onBackToMail={() => {
                  setMailOpen(true);
                  setActiveWin('mail');
                }}
              />
            </Browser>
          ),
        },
        {
          id: 'meeting',
          title: MEETING_META.title,
          icon: <Video size={14} aria-hidden="true" />,
          open: meetingOpen,
          defaultPos: { x: 6, y: 3 },
          widthPct: 88,
          heightPct: 90,
          onClose: handleLeaveMeeting,
          content: (
            <MeetingApp
              meetingTitle={MEETING_META.title}
              meetingCode={MEETING_META.code}
              hostName={MEETING_META.hostName}
              hostPortraitSrc={MEDIA_PATHS.portrait}
              subtitle={subtitle}
              isScreenSharing={screenSharing}
              messages={chatMsgs}
              quickReplies={quickReplies}
              onQuickReply={handleQuickReply}
              onShareEntireScreen={handleShareEntireScreen}
              onShareWindowOnly={handleShareWindowOnly}
              onStopShare={handleStopShare}
              onLeave={handleLeaveMeeting}
              onInspectHost={() => {
                api.markClue('ai-face');
                setInspectOpen(true);
              }}
              renderShareButton={(btn) => (
                <Clue id="screen-share" passive>
                  {btn}
                </Clue>
              )}
            />
          ),
        },
      ]}
      overlay={
        <>
          <UacDialog
            open={uacOpen}
            verified={false}
            programName={MEETING_META.pluginFileName}
            publisher="未知"
            fileOrigin="来自非官方链接下载"
            onAllow={() => api.finish('malware')}
            onDeny={() => setUacOpen(false)}
          />
          <DeepfakeInspectDialog
            open={inspectOpen}
            onClose={() => setInspectOpen(false)}
            portraitSrc={MEDIA_PATHS.portrait}
            hostName={MEETING_META.hostName}
          />
        </>
      }
    />
  );
}
