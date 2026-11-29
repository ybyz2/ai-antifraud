import type { ReactNode } from 'react';
import { ChevronLeft, MessageCircle, Phone, Video, ShieldAlert } from 'lucide-react';
import type { ChatContact } from './types';
import styles from './ChatApp.module.css';

interface ContactProfileViewProps {
  contact: ChatContact;
  onBack: () => void;
  onMessage?: () => void;
  onVoiceCall?: () => void;
  onVideoCall?: () => void;
  onReport?: () => void;
  renderSourceField?: (defaultNode: ReactNode) => ReactNode;
  renderMomentsField?: (defaultNode: ReactNode) => ReactNode;
  extraRows?: ReactNode;
}

export function ContactProfileView({
  contact,
  onBack,
  onMessage,
  onVoiceCall,
  onVideoCall,
  onReport,
  renderSourceField,
  renderMomentsField,
  extraRows,
}: ContactProfileViewProps) {
  const sourceNode = (
    <div className={styles.infoRow}>
      <span className={styles.infoLabel}>来源</span>
      <span className={styles.infoVal}>{contact.source || '群聊成员'}</span>
    </div>
  );

  const momentsNode = (
    <div className={styles.infoRow}>
      <span className={styles.infoLabel}>朋友圈</span>
      <span className={styles.infoVal}>
        {contact.momentsNote || (contact.momentsThumbs?.length ? '查看动态' : '暂无内容')}
      </span>
    </div>
  );

  return (
    <div className={styles.shell}>
      <header className={styles.navBar}>
        <button type="button" className={styles.navIconBtn} aria-label="返回" onClick={onBack}>
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <h2 className={styles.navTitle}>详细资料</h2>
        <span className={styles.navSpacer} />
      </header>

      <div className={styles.subScroll}>
        <section className={styles.profileHeader}>
          <img className={styles.avatar60} src={contact.avatar} alt={contact.name} />
          <div className={styles.profileMeta}>
            <div className={styles.profileName}>{contact.name}</div>
            {contact.wechatId && <div className={styles.profileSub}>微信号：{contact.wechatId}</div>}
            {contact.region && <div className={styles.profileSub}>地区：{contact.region}</div>}
          </div>
        </section>

        <section className={styles.whiteCard}>
          <div className={styles.infoRow}>
            <span className={styles.infoLabel}>好友状态</span>
            <span className={styles.infoVal}>{contact.isFriend ? '已添加好友' : '非好友'}</span>
          </div>
          {renderSourceField ? renderSourceField(sourceNode) : sourceNode}
          {renderMomentsField ? renderMomentsField(momentsNode) : momentsNode}
          {extraRows}
        </section>

        <section className={styles.whiteCard}>
          {onMessage && (
            <button type="button" className={styles.profileActionBtn} onClick={onMessage}>
              <MessageCircle size={17} aria-hidden="true" />
              <span>发消息</span>
            </button>
          )}
          {onVoiceCall && (
            <button type="button" className={styles.profileActionBtn} onClick={onVoiceCall}>
              <Phone size={17} aria-hidden="true" />
              <span>语音通话</span>
            </button>
          )}
          {onVideoCall && (
            <button type="button" className={styles.profileActionBtn} onClick={onVideoCall}>
              <Video size={17} aria-hidden="true" />
              <span>视频通话</span>
            </button>
          )}
          {onReport && (
            <button
              type="button"
              className={`${styles.profileActionBtn} ${styles.profileActionDanger}`}
              onClick={onReport}
            >
              <ShieldAlert size={17} aria-hidden="true" />
              <span>投诉 / 拉黑</span>
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
