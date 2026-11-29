import { useEffect, useState, type ReactNode } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  ScreenShare,
  MessageSquare,
  PhoneOff,
  User,
  ZoomIn,
} from 'lucide-react';
import clsx from 'clsx';
import { Dialog } from '../../ui/Dialog';
import styles from './MeetingApp.module.css';

export interface MeetingChatMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
  custom?: ReactNode;
}

export interface MeetingQuickReply {
  id: string;
  label: string;
}

interface MeetingAppProps {
  meetingTitle: string;
  meetingCode: string;
  hostName: string;
  hostVideoSrc?: string;
  hostPortraitSrc?: string;
  subtitle?: string;
  isScreenSharing: boolean;
  messages: MeetingChatMessage[];
  quickReplies?: MeetingQuickReply[];
  onQuickReply?: (reply: MeetingQuickReply) => void;
  onShareEntireScreen: () => void;
  onShareWindowOnly?: () => void;
  onStopShare?: () => void;
  onLeave: () => void;
  onInspectHost?: () => void;
  renderHostOverlay?: ReactNode;
  renderShareButton?: (defaultBtn: ReactNode) => ReactNode;
}

export function MeetingApp({
  meetingTitle,
  meetingCode,
  hostName,
  hostVideoSrc,
  hostPortraitSrc,
  subtitle,
  isScreenSharing,
  messages,
  quickReplies = [],
  onQuickReply,
  onShareEntireScreen,
  onShareWindowOnly,
  onStopShare,
  onLeave,
  onInspectHost,
  renderHostOverlay,
  renderShareButton,
}: MeetingAppProps) {
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [chatOpen, setChatOpen] = useState(true);
  const [sharePickerOpen, setSharePickerOpen] = useState(false);
  const [videoErr, setVideoErr] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const secs = String(elapsed % 60).padStart(2, '0');
  const showFallback = !hostVideoSrc || videoErr;

  const shareBtn = (
    <button
      type="button"
      className={clsx(styles.toolBtn, styles.shareBtn, isScreenSharing && styles.shareActive)}
      onClick={() => {
        if (isScreenSharing) {
          onStopShare?.();
        } else {
          setSharePickerOpen(true);
        }
      }}
    >
      <ScreenShare size={18} aria-hidden="true" />
      <span>{isScreenSharing ? '停止共享' : '共享屏幕'}</span>
    </button>
  );

  return (
    <div className={styles.meeting}>
      <div className={styles.topBar}>
        <div className={styles.meetingInfo}>
          <span className={styles.title}>{meetingTitle}</span>
          <span className={styles.code}>会议号 {meetingCode}</span>
        </div>
        <span className={styles.clock}>{mins}:{secs}</span>
      </div>

      <div className={styles.body}>
        <div className={styles.stageArea}>
          <div className={styles.hostTile}>
            <button
              type="button"
              className={styles.hostFeedBtn}
              onClick={onInspectHost}
              aria-label={`放大查看 ${hostName} 视频画面`}
            >
              {!showFallback ? (
                <video
                  className={styles.hostMedia}
                  src={hostVideoSrc}
                  poster={hostPortraitSrc}
                  autoPlay
                  loop
                  muted
                  playsInline
                  onError={() => setVideoErr(true)}
                />
              ) : (
                <img
                  className={styles.hostMedia}
                  src={hostPortraitSrc}
                  alt={hostName}
                />
              )}
              <span className={styles.inspectBadge}>
                <ZoomIn size={13} aria-hidden="true" />
                点击细节检视
              </span>
            </button>

            <div className={styles.nameTag}>{hostName} · 主持人</div>
            {renderHostOverlay}

            {subtitle && <div className={styles.subtitleBar}>{subtitle}</div>}
          </div>

          <div className={styles.selfTile}>
            <div className={styles.selfAvatar}>
              <User size={26} aria-hidden="true" />
            </div>
            <span className={styles.selfLabel}>我（候选人）</span>
          </div>
        </div>

        {chatOpen && (
          <aside className={styles.chatPanel} aria-label="会议聊天室">
            <div className={styles.chatHead}>聊天</div>
            <div className={styles.chatList}>
              {messages.map((m) => (
                <div key={m.id} className={styles.chatItem}>
                  <div className={styles.chatMeta}>
                    <strong>{m.sender}</strong>
                    <span>{m.time}</span>
                  </div>
                  <div className={styles.chatText}>{m.text}</div>
                  {m.custom}
                </div>
              ))}
            </div>
            {quickReplies.length > 0 && (
              <div className={styles.replyBox}>
                {quickReplies.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className={styles.replyBtn}
                    onClick={() => onQuickReply?.(r)}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            )}
          </aside>
        )}
      </div>

      <footer className={styles.toolbar}>
        <button
          type="button"
          className={styles.toolBtn}
          aria-pressed={!micOn}
          onClick={() => setMicOn((v) => !v)}
        >
          {micOn ? <Mic size={18} aria-hidden="true" /> : <MicOff size={18} aria-hidden="true" />}
          <span>{micOn ? '静音' : '解除静音'}</span>
        </button>

        <button
          type="button"
          className={styles.toolBtn}
          aria-pressed={!camOn}
          onClick={() => setCamOn((v) => !v)}
        >
          {camOn ? <Video size={18} aria-hidden="true" /> : <VideoOff size={18} aria-hidden="true" />}
          <span>{camOn ? '停止视频' : '开启视频'}</span>
        </button>

        {renderShareButton ? renderShareButton(shareBtn) : shareBtn}

        <button
          type="button"
          className={styles.toolBtn}
          aria-pressed={chatOpen}
          onClick={() => setChatOpen((v) => !v)}
        >
          <MessageSquare size={18} aria-hidden="true" />
          <span>聊天</span>
        </button>

        <button
          type="button"
          className={clsx(styles.toolBtn, styles.leaveBtn)}
          onClick={onLeave}
        >
          <PhoneOff size={18} aria-hidden="true" />
          <span>离开会议</span>
        </button>
      </footer>

      <Dialog
        open={sharePickerOpen}
        onClose={() => setSharePickerOpen(false)}
        title="选择要共享的内容"
      >
        <div className={styles.pickerGrid}>
          <button
            type="button"
            className={styles.pickerCard}
            onClick={() => {
              setSharePickerOpen(false);
              onShareEntireScreen();
            }}
          >
            <strong>整个屏幕（桌面 1）</strong>
            <span>对方将实时看到你的桌面通知、短信弹窗与全部窗口</span>
          </button>

          {onShareWindowOnly && (
            <button
              type="button"
              className={styles.pickerCard}
              onClick={() => {
                setSharePickerOpen(false);
                onShareWindowOnly();
              }}
            >
              <strong>仅共享当前文档窗口</strong>
              <span>隐藏其他应用与通知弹窗</span>
            </button>
          )}
        </div>
        <div className={styles.pickerFooter}>
          <button
            type="button"
            className={styles.pickerCancel}
            onClick={() => setSharePickerOpen(false)}
          >
            取消共享
          </button>
        </div>
      </Dialog>
    </div>
  );
}
