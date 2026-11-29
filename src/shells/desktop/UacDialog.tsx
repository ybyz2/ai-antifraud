import { useState, type ReactNode } from 'react';
import { ShieldAlert, ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';
import styles from './DesktopOS.module.css';

interface UacDialogProps {
  open: boolean;
  verified: boolean;
  programName: string;
  publisher: string;
  fileOrigin: string;
  extraDetail?: string;
  onAllow: () => void;
  onDeny: () => void;
  renderPublisher?: (defaultNode: ReactNode) => ReactNode;
}

export function UacDialog({
  open,
  verified,
  programName,
  publisher,
  fileOrigin,
  extraDetail,
  onAllow,
  onDeny,
  renderPublisher,
}: UacDialogProps) {
  const [expanded, setExpanded] = useState(false);

  if (!open) return null;

  const publisherNode = (
    <div className={styles.uacField}>
      <span className={styles.uacKey}>已验证的发布者：</span>
      <strong className={verified ? styles.uacVerifiedText : styles.uacUnknownText}>
        {publisher}
      </strong>
    </div>
  );

  return (
    <div className={styles.uacBackdrop} role="dialog" aria-label="用户账户控制">
      <div className={styles.uacCard}>
        <div
          className={styles.uacHeader}
          data-verified={verified ? 'true' : 'false'}
        >
          <span className={styles.uacSubhead}>用户账户控制</span>
          <div className={styles.uacHeadline}>
            {verified ? (
              <ShieldCheck size={24} aria-hidden="true" />
            ) : (
              <ShieldAlert size={24} aria-hidden="true" />
            )}
            <span>
              {verified
                ? '你要允许此应用对你的设备进行更改吗？'
                : '你要允许来自未知发布者的此应用对你的设备进行更改吗？'}
            </span>
          </div>
        </div>

        <div className={styles.uacBody}>
          <div className={styles.uacProgram}>{programName}</div>

          {renderPublisher ? renderPublisher(publisherNode) : publisherNode}

          <div className={styles.uacField}>
            <span className={styles.uacKey}>文件来源：</span>
            <span>{fileOrigin}</span>
          </div>

          <button
            type="button"
            className={styles.uacMoreBtn}
            onClick={() => setExpanded((v) => !v)}
          >
            <span>{expanded ? '隐藏详细信息' : '显示更多详细信息'}</span>
            {expanded ? <ChevronUp size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}
          </button>

          {expanded && (
            <div className={styles.uacExtraBox}>
              {extraDetail ||
                (verified
                  ? '数字签名有效，证书链已通过受信任根证书颁发机构验证。'
                  : '警告：该可执行文件缺少有效数字签名，安装程序可能包含远程控制或恶意模块。')}
            </div>
          )}

          <div className={styles.uacActions}>
            <button type="button" className={styles.uacBtnPrimary} onClick={onAllow}>
              是
            </button>
            <button type="button" className={styles.uacBtnSecondary} onClick={onDeny} autoFocus>
              否
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
