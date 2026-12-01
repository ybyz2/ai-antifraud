import type { ReactNode } from 'react';
import { fx } from '../../core/audio/sfx';
import styles from './WechatIos.module.css';

/** iOS 微信导航栏：返回箭头带未读数，标题居中，右侧三个点 */
export function WxNavBar({
  title,
  unread,
  onBack,
  right,
  dark = false,
}: {
  title: ReactNode;
  unread?: number;
  onBack?: () => void;
  right?: ReactNode;
  dark?: boolean;
}) {
  return (
    <header className={styles.nav} data-dark={dark ? 'true' : 'false'}>
      <button
        type="button"
        className={styles.back}
        onClick={() => {
          fx.tick();
          onBack?.();
        }}
        aria-label="返回"
      >
        <svg width="12" height="20" viewBox="0 0 12 20" aria-hidden="true">
          <path d="M10 2 2 10l8 8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {unread ? <span>{unread}</span> : null}
      </button>
      <h2 className={styles.title}>{title}</h2>
      <div className={styles.right}>
        {right ?? (
          <svg width="22" height="6" viewBox="0 0 22 6" aria-hidden="true">
            <circle cx="3" cy="3" r="2.4" fill="currentColor" />
            <circle cx="11" cy="3" r="2.4" fill="currentColor" />
            <circle cx="19" cy="3" r="2.4" fill="currentColor" />
          </svg>
        )}
      </div>
    </header>
  );
}

export type WxTool = 'voice' | 'field' | 'emoji' | 'plus';

/** iOS 微信输入栏：语音、输入框、表情、加号，上方可放快捷回复 */
export function WxInputBar({ chips, onTool, placeholder }: { chips?: ReactNode; onTool?: (t: WxTool) => void; placeholder?: string }) {
  const tap = (t: WxTool) => {
    fx.tick();
    onTool?.(t);
  };
  return (
    <div className={styles.composer}>
      {chips && <div className={styles.chips}>{chips}</div>}
      <div className={styles.bar}>
        <button type="button" className={styles.tool} onClick={() => tap('voice')} aria-label="按住说话">
          <svg viewBox="0 0 28 28" aria-hidden="true">
            <circle cx="14" cy="14" r="12.2" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M11 11.2a4 4 0 0 1 0 5.6M14 8.8a7.4 7.4 0 0 1 0 10.4M17 6.6a10.6 10.6 0 0 1 0 14.8" transform="translate(-2 0)" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
        <button type="button" className={styles.field} onClick={() => tap('field')}>
          {placeholder ?? ''}
        </button>
        <button type="button" className={styles.tool} onClick={() => tap('emoji')} aria-label="表情">
          <svg viewBox="0 0 28 28" aria-hidden="true">
            <circle cx="14" cy="14" r="12.2" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="10" cy="11.5" r="1.4" fill="currentColor" />
            <circle cx="18" cy="11.5" r="1.4" fill="currentColor" />
            <path d="M8.8 16.2c1.2 2 3 3 5.2 3s4-1 5.2-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
        <button type="button" className={styles.tool} onClick={() => tap('plus')} aria-label="更多功能">
          <svg viewBox="0 0 28 28" aria-hidden="true">
            <circle cx="14" cy="14" r="12.2" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M14 8v12M8 14h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}

/** 输入栏上方的快捷回复按钮 */
export function WxChip({ children, onClick, tone = 'default' }: { children: ReactNode; onClick: () => void; tone?: 'default' | 'primary' | 'muted' }) {
  return (
    <button type="button" className={styles.chip} data-tone={tone} onClick={onClick}>
      {children}
    </button>
  );
}
