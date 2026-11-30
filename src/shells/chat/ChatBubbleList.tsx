import { useEffect, useRef, type ReactNode } from 'react';
import type { ChatMessage } from './types';
import styles from './ChatBubbleList.module.css';

interface ChatBubbleListProps {
  messages: ChatMessage[];
  showSenderNames?: boolean;
  typingLabel?: string | null;
  playingVoiceId?: string | null;
  onSenderClick?: (senderId: string) => void;
  onVoicePlay?: (msg: ChatMessage) => void;
  renderCustom?: (msg: ChatMessage) => ReactNode;
}

function WechatVoiceWaves({ playing }: { playing: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 18 18"
      fill="none"
      className={styles.waveSvg}
      data-playing={playing ? 'true' : 'false'}
      aria-hidden="true"
    >
      <circle cx="3.5" cy="9" r="1.4" fill="currentColor" />
      <path
        d="M7.2 6.2a4 4 0 0 1 0 5.6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        className={styles.arc1}
      />
      <path
        d="M10.4 3.8a7.4 7.4 0 0 1 0 10.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        className={styles.arc2}
      />
    </svg>
  );
}

export function ChatBubbleList({
  messages,
  showSenderNames = false,
  typingLabel,
  playingVoiceId,
  onSenderClick,
  onVoicePlay,
  renderCustom,
}: ChatBubbleListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, typingLabel]);

  return (
    <div className={styles.scroll}>
      {messages.map((msg) => {
        if (msg.kind === 'system') {
          return (
            <div key={msg.id} className={styles.systemRow}>
              <span className={styles.systemPill}>{msg.text}</span>
            </div>
          );
        }

        const isSelf = Boolean(msg.isSelf);
        const playing = playingVoiceId === msg.id;

        return (
          <div key={msg.id} className={styles.msgRow} data-self={isSelf ? 'true' : 'false'}>
            {!isSelf && (
              <button
                type="button"
                className={styles.avatarBtn}
                onClick={() => onSenderClick?.(msg.senderId)}
                disabled={!onSenderClick}
                aria-label={msg.senderName ? `查看 ${msg.senderName} 资料` : '头像'}
              >
                {msg.senderAvatar ? (
                  <img src={msg.senderAvatar} alt={msg.senderName ?? ''} className={styles.avatarImg} />
                ) : (
                  <span className={styles.avatarFallback}>
                    {(msg.senderName ?? '?').slice(0, 1)}
                  </span>
                )}
              </button>
            )}

            <div className={styles.msgCol}>
              {!isSelf && showSenderNames && msg.senderName && (
                <button
                  type="button"
                  className={styles.senderName}
                  onClick={() => onSenderClick?.(msg.senderId)}
                  disabled={!onSenderClick}
                >
                  {msg.senderName}
                </button>
              )}

              {msg.kind === 'text' && (
                <div className={styles.bubble} data-self={isSelf ? 'true' : 'false'}>
                  {msg.text}
                </div>
              )}

              {msg.kind === 'voice' && (
                <div className={styles.voiceWrap}>
                  <button
                    type="button"
                    className={styles.voiceBubble}
                    data-playing={playing ? 'true' : 'false'}
                    style={{ width: `${Math.min(206, 98 + (msg.voiceDuration ?? 4) * 16)}px` }}
                    onClick={() => onVoicePlay?.(msg)}
                  >
                    <WechatVoiceWaves playing={playing} />
                    <span className={styles.voiceDur}>{msg.voiceDuration ?? 4}&Prime;</span>
                  </button>
                  {msg.voiceTranscript && (
                    <div className={styles.transcript}>{msg.voiceTranscript}</div>
                  )}
                </div>
              )}

              {msg.kind === 'custom' && (renderCustom ? renderCustom(msg) : msg.custom)}
            </div>

            {isSelf && (
              <div className={styles.selfAvatar} aria-hidden="true">
                我
              </div>
            )}
          </div>
        );
      })}

      {typingLabel && <div className={styles.typing}>{typingLabel}</div>}
      <div ref={bottomRef} />
    </div>
  );
}
