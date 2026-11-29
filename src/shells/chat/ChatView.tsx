import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ChevronLeft,
  MoreHorizontal,
  FileText,
  Volume2,
  ArrowRightLeft,
  CreditCard,
  Send,
  Mic,
  PlusCircle,
} from 'lucide-react';
import clsx from 'clsx';
import type { ChatMessage, QuickReplyOption } from './types';
import styles from './ChatApp.module.css';

interface ChatViewProps {
  title: string;
  subtitle?: string;
  showSenderNames?: boolean;
  messages: ChatMessage[];
  typingLabel?: string | null;
  quickReplies?: QuickReplyOption[];
  footerExtra?: ReactNode;
  onBack?: () => void;
  onMoreClick?: () => void;
  onSenderClick?: (senderId: string) => void;
  onImageClick?: (msg: ChatMessage) => void;
  onCardClick?: (msg: ChatMessage) => void;
  onVoicePlay?: (msg: ChatMessage) => void;
  onQuickReply?: (option: QuickReplyOption) => void;
  onSendText?: (text: string) => void;
  renderMessageBody?: (msg: ChatMessage, defaultNode: ReactNode) => ReactNode;
  playingVoiceId?: string | null;
}

export function ChatView({
  title,
  subtitle,
  showSenderNames = false,
  messages,
  typingLabel,
  quickReplies = [],
  footerExtra,
  onBack,
  onMoreClick,
  onSenderClick,
  onImageClick,
  onCardClick,
  onVoicePlay,
  onQuickReply,
  onSendText,
  renderMessageBody,
  playingVoiceId,
}: ChatViewProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [expandedTranscripts, setExpandedTranscripts] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState('');

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages.length, typingLabel]);

  const toggleTranscript = (id: string) => {
    setExpandedTranscripts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderDefaultBody = (msg: ChatMessage): ReactNode => {
    if (msg.kind === 'custom') {
      return msg.customContent ?? null;
    }

    if (msg.kind === 'text') {
      return (
        <div className={clsx(styles.bubble, msg.isSelf ? styles.bubbleSelf : styles.bubbleOther)}>
          {msg.text}
        </div>
      );
    }

    if (msg.kind === 'image') {
      return (
        <button
          type="button"
          className={styles.imageBubbleBtn}
          onClick={() => onImageClick?.(msg)}
          aria-label={msg.imageAlt || '查看图片'}
        >
          {msg.imageSrc ? (
            <img src={msg.imageSrc} alt={msg.imageAlt || '图片消息'} className={styles.msgImg} />
          ) : (
            <div className={styles.imgFallback}>{msg.imageAlt || '图片'}</div>
          )}
          {msg.imageCaption && <span className={styles.imgCaption}>{msg.imageCaption}</span>}
        </button>
      );
    }

    if (msg.kind === 'voice') {
      const playing = playingVoiceId === msg.id;
      const shown = Boolean(expandedTranscripts[msg.id]);
      const sec = msg.voiceDuration ?? 4;
      const widthPx = Math.min(200, Math.max(92, 68 + sec * 11));
      return (
        <div className={styles.voiceWrap}>
          <div className={styles.voiceRow}>
            <button
              type="button"
              className={clsx(
                styles.voiceBubble,
                msg.isSelf ? styles.bubbleSelf : styles.bubbleOther,
                playing && styles.voicePlaying
              )}
              style={{ width: `${widthPx}px` }}
              onClick={() => onVoicePlay?.(msg)}
              aria-label={`播放语音 ${sec} 秒`}
            >
              <Volume2 size={16} className={styles.voiceIcon} aria-hidden="true" />
              <span className={styles.voiceWave} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className={styles.voiceSec}>{sec}″</span>
            </button>
            {msg.voiceTranscript && (
              <button
                type="button"
                className={styles.transcriptToggle}
                onClick={() => toggleTranscript(msg.id)}
              >
                {shown ? '收起' : '转文字'}
              </button>
            )}
          </div>
          {shown && msg.voiceTranscript && (
            <div className={styles.transcriptBox}>{msg.voiceTranscript}</div>
          )}
        </div>
      );
    }

    if (msg.kind === 'transfer') {
      return (
        <button
          type="button"
          className={clsx(
            styles.transferCard,
            msg.transferColor === 'green' && styles.transferGreen
          )}
          onClick={() => onCardClick?.(msg)}
        >
          <div className={styles.transferTop}>
            <span className={styles.transferIcon}>
              <ArrowRightLeft size={18} aria-hidden="true" />
            </span>
            <div className={styles.transferMeta}>
              <div className={styles.transferAmount}>{msg.transferAmount}</div>
              <div className={styles.transferTitle}>{msg.transferTitle}</div>
            </div>
          </div>
          <div className={styles.transferFooter}>{msg.transferSub || '微信转账'}</div>
        </button>
      );
    }

    if (msg.kind === 'bank-card') {
      return (
        <button
          type="button"
          className={styles.bankCard}
          onClick={() => onCardClick?.(msg)}
        >
          <div className={styles.bankTop}>
            <CreditCard size={17} aria-hidden="true" />
            <span>{msg.bankName || '银行卡收款账户'}</span>
          </div>
          <div className={styles.bankNum}>{msg.bankCardNumber}</div>
          <div className={styles.bankHolder}>户名：{msg.bankHolder}</div>
        </button>
      );
    }

    if (msg.kind === 'file') {
      return (
        <button
          type="button"
          className={styles.fileCard}
          onClick={() => onCardClick?.(msg)}
        >
          <div className={styles.fileInfo}>
            <div className={styles.fileName}>{msg.fileName}</div>
            <div className={styles.fileSize}>{msg.fileSize}</div>
          </div>
          <div className={styles.fileIcon}>
            <FileText size={22} aria-hidden="true" />
          </div>
        </button>
      );
    }

    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !onSendText) return;
    onSendText(trimmed);
    setDraft('');
  };

  return (
    <div className={styles.shell}>
      <header className={styles.navBar}>
        {onBack ? (
          <button
            type="button"
            className={styles.navIconBtn}
            aria-label="返回"
            onClick={onBack}
          >
            <ChevronLeft size={22} aria-hidden="true" />
          </button>
        ) : (
          <span className={styles.navSpacer} />
        )}

        <div className={styles.navTitleWrap}>
          <h2 className={styles.navTitle}>{title}</h2>
          {subtitle && <span className={styles.navSub}>{subtitle}</span>}
        </div>

        <div className={styles.navRight}>
          {onMoreClick && (
            <button
              type="button"
              className={styles.navIconBtn}
              aria-label="聊天信息与更多操作"
              onClick={onMoreClick}
            >
              <MoreHorizontal size={21} aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      <div ref={scrollRef} className={styles.chatScroll}>
        {messages.map((msg) => {
          if (msg.kind === 'system') {
            return (
              <div key={msg.id} className={styles.systemMsg}>
                {msg.text}
              </div>
            );
          }

          const defaultBody = renderDefaultBody(msg);
          const renderedBody = renderMessageBody ? renderMessageBody(msg, defaultBody) : defaultBody;

          return (
            <div
              key={msg.id}
              className={clsx(styles.msgRow, msg.isSelf ? styles.msgRowSelf : styles.msgRowOther)}
            >
              {!msg.isSelf && (
                <button
                  type="button"
                  className={styles.avatarBtn}
                  onClick={() => onSenderClick?.(msg.senderId)}
                  aria-label={`查看 ${msg.senderName || '用户'} 的资料`}
                >
                  {msg.senderAvatar ? (
                    <img
                      className={styles.avatar38}
                      src={msg.senderAvatar}
                      alt={msg.senderName || ''}
                    />
                  ) : (
                    <span className={styles.avatarPlaceholder}>
                      {(msg.senderName || '?').slice(0, 1)}
                    </span>
                  )}
                </button>
              )}

              <div className={styles.msgContentCol}>
                {!msg.isSelf && showSenderNames && msg.senderName && (
                  <button
                    type="button"
                    className={styles.senderNameBtn}
                    onClick={() => onSenderClick?.(msg.senderId)}
                  >
                    {msg.senderName}
                  </button>
                )}
                {renderedBody}
              </div>

              {msg.isSelf && (
                <div className={styles.selfAvatarBox} aria-hidden="true">
                  {msg.senderAvatar ? (
                    <img className={styles.avatar38} src={msg.senderAvatar} alt="" />
                  ) : (
                    <span className={styles.avatarSelfPlaceholder}>我</span>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {typingLabel && <div className={styles.typingPill}>{typingLabel}</div>}
      </div>

      {quickReplies.length > 0 && (
        <div className={styles.quickReplyBar}>
          {quickReplies.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={clsx(
                styles.quickChip,
                opt.variant === 'primary' && styles.quickChipPrimary,
                opt.variant === 'danger' && styles.quickChipDanger
              )}
              onClick={() => onQuickReply?.(opt)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {footerExtra}

      <form className={styles.inputBar} onSubmit={handleSubmit}>
        <span className={styles.inputIcon} aria-hidden="true">
          <Mic size={19} />
        </span>
        <input
          type="text"
          className={styles.inputField}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={onSendText ? '发消息…' : '点击上方选项或查看群聊信息'}
          disabled={!onSendText}
          aria-label="聊天输入框"
        />
        {onSendText && draft.trim() ? (
          <button type="submit" className={styles.sendBtn} aria-label="发送">
            <Send size={15} aria-hidden="true" />
          </button>
        ) : (
          <span className={styles.inputIcon} aria-hidden="true">
            <PlusCircle size={20} />
          </span>
        )}
      </form>
    </div>
  );
}
