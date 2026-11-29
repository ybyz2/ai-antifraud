import type { ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import type { ChatContact } from './types';
import styles from './ChatApp.module.css';

interface GroupMembersViewProps {
  groupName: string;
  memberCount: number;
  members: ChatContact[];
  onBack: () => void;
  onSelectMember: (contact: ChatContact) => void;
  renderMemberCard?: (contact: ChatContact, defaultCard: ReactNode) => ReactNode;
  footerActions?: ReactNode;
}

export function GroupMembersView({
  groupName,
  memberCount,
  members,
  onBack,
  onSelectMember,
  renderMemberCard,
  footerActions,
}: GroupMembersViewProps) {
  return (
    <div className={styles.shell}>
      <header className={styles.navBar}>
        <button type="button" className={styles.navIconBtn} aria-label="返回聊天" onClick={onBack}>
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <h2 className={styles.navTitle}>聊天信息 ({memberCount})</h2>
        <span className={styles.navSpacer} />
      </header>

      <div className={styles.subScroll}>
        <section className={styles.whiteCard}>
          <div className={styles.memberGrid}>
            {members.map((m) => {
              const card = (
                <button
                  type="button"
                  className={styles.memberCell}
                  onClick={() => onSelectMember(m)}
                >
                  <img className={styles.avatar46} src={m.avatar} alt={m.name} />
                  <span className={styles.memberName}>{m.name}</span>
                  {m.roleLabel && <span className={styles.memberRole}>{m.roleLabel}</span>}
                </button>
              );
              return (
                <div key={m.id} className={styles.memberCellWrap}>
                  {renderMemberCard ? renderMemberCard(m, card) : card}
                </div>
              );
            })}
          </div>
        </section>

        <section className={styles.whiteCard}>
          <div className={styles.infoRow}>
            <span className={styles.infoLabel}>群聊名称</span>
            <span className={styles.infoVal}>{groupName}</span>
          </div>
          <div className={styles.infoRow}>
            <span className={styles.infoLabel}>群成员数</span>
            <span className={styles.infoVal}>{memberCount} 人</span>
          </div>
        </section>

        {footerActions && <div className={styles.subActions}>{footerActions}</div>}
      </div>
    </div>
  );
}
