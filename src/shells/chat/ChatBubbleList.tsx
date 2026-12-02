import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { fx } from '../../core/audio/sfx';
import { fun } from '../../core/fun/store';
import { haptic } from '../../core/fun/feedback';
import { useTimers } from '../../core/hooks/useTimers';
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
  /** ios：手机微信（#EDEDED 底、白气泡）；pc：电脑微信 4.x（白底、浅灰气泡） */
  variant?: 'ios' | 'pc';
  /** 自己的头像，不传则显示“我” */
  selfAvatar?: string;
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
  variant = 'ios',
  selfAvatar,
}: ChatBubbleListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const [pats, setPats] = useState<Array<{ id: string; afterId: string; text: string }>>([]);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const patCounts = useRef<Record<string, number>>({});
  const patSeqRef = useRef(0);
  const { schedule } = useTimers();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, typingLabel, pats.length]);

  /** 微信同款拍一拍：双击头像触发 */
  const pat = (msg: ChatMessage, self = false) => {
    const who = self ? '自己' : msg.senderName ?? '对方';
    const key = self ? '__self' : msg.senderId;
    const n = (patCounts.current[key] = (patCounts.current[key] ?? 0) + 1);
    const text =
      n >= 3
        ? `你拍了拍${who}的肩膀，${self ? '冷静一下' : '对方肩膀都麻了'}`
        : self
          ? '你拍了拍自己，提醒自己别冲动'
          : `你拍了拍“${who}”`;
    fx.tick();
    haptic([8, 30, 8]);
    setShakeId(msg.id);
    schedule(() => setShakeId((cur) => (cur === msg.id ? null : cur)), 520, 'pat-shake');
    patSeqRef.current += 1;
    setPats((prev) => [
      ...prev,
      { id: `pat-${patSeqRef.current}`, afterId: messages[messages.length - 1]?.id ?? msg.id, text },
    ]);
    fun.unlock('pat');
  };

  return (
    <div className={styles.scroll} data-variant={variant}>
      {messages.map((msg) => {
        const patRows = pats
          .filter((p) => p.afterId === msg.id)
          .map((p) => (
            <div key={p.id} className={styles.systemRow} data-pat="true">
              <span className={styles.systemPill}>{p.text}</span>
            </div>
          ));
        if (msg.kind === 'system') {
          return (
            <Fragment key={msg.id}>
              <div className={styles.systemRow}>
                <span className={styles.systemPill}>{msg.text}</span>
              </div>
              {patRows}
            </Fragment>
          );
        }

        const isSelf = Boolean(msg.isSelf);
        const playing = playingVoiceId === msg.id;

        return (
          <Fragment key={msg.id}>
          <div className={styles.msgRow} data-self={isSelf ? 'true' : 'false'} data-kind={msg.kind}>
            {!isSelf && (
              <button
                type="button"
                className={styles.avatarBtn}
                data-shake={shakeId === msg.id ? 'true' : 'false'}
                onClick={() => onSenderClick?.(msg.senderId)}
                onDoubleClick={() => pat(msg)}
                aria-label={msg.senderName ? `查看 ${msg.senderName} 资料（双击拍一拍）` : '头像（双击拍一拍）'}
                title="双击拍一拍"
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
              <button
                type="button"
                className={styles.selfAvatar}
                data-shake={shakeId === msg.id ? 'true' : 'false'}
                onDoubleClick={() => pat(msg, true)}
                aria-label="我（双击拍一拍自己）"
              >
                {selfAvatar ? <img src={selfAvatar} alt="" className={styles.avatarImg} /> : '我'}
              </button>
            )}
          </div>
          {patRows}
          </Fragment>
        );
      })}

      {typingLabel && <div className={styles.typing}>{typingLabel}</div>}
      <div ref={bottomRef} />
    </div>
  );
}
