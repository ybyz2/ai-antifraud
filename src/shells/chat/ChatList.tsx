import type { ReactNode } from 'react';
import { Search } from 'lucide-react';
import type { ChatSession } from './types';
import styles from './ChatApp.module.css';

interface ChatListProps {
  title?: string;
  sessions: ChatSession[];
  banner?: ReactNode;
  onSelectSession: (sessionId: string) => void;
  rightAction?: ReactNode;
}

export function ChatList({
  title = '消息',
  sessions,
  banner,
  onSelectSession,
  rightAction,
}: ChatListProps) {
  return (
    <div className={styles.shell}>
      <header className={styles.navBar}>
        <span className={styles.navSpacer} />
        <h2 className={styles.navTitle}>{title}</h2>
        <div className={styles.navRight}>{rightAction}</div>
      </header>

      <div className={styles.searchBarWrap}>
        <div className={styles.searchFake}>
          <Search size={14} aria-hidden="true" />
          <span>搜索</span>
        </div>
      </div>

      {banner && <div className={styles.bannerSlot}>{banner}</div>}

      <div className={styles.listScroll} role="list">
        {sessions.map((s) => (
          <div key={s.id} role="listitem">
            <button
              type="button"
              className={styles.sessionRow}
              data-pinned={s.pinned ? 'true' : undefined}
              onClick={() => onSelectSession(s.id)}
            >
              <div className={styles.sessionAvatarWrap}>
                <img className={styles.avatar46} src={s.avatar} alt={s.title} />
                {Boolean(s.unread && s.unread > 0) && (
                  <span className={styles.unreadBadge} aria-label={`${s.unread}条未读`}>
                    {s.unread}
                  </span>
                )}
              </div>
              <div className={styles.sessionMeta}>
                <div className={styles.sessionTop}>
                  <span className={styles.sessionTitle}>{s.title}</span>
                  <span className={styles.sessionTime}>{s.time}</span>
                </div>
                <div className={styles.sessionPreview}>{s.lastMessage}</div>
              </div>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
