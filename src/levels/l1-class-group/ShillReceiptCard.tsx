import { CheckCircle2 } from 'lucide-react';
import { Clue } from '../../core/clues/Clue';
import styles from './Level.module.css';

export function ShillReceiptCard({ onInspectSender }: { onInspectSender?: () => void }) {
  return (
    <Clue id="shill" className={styles.receiptCard} onInspect={onInspectSender}>
      <div className={styles.receiptTop}>
        <CheckCircle2 size={18} aria-hidden="true" />
        <span>支付成功</span>
      </div>
      <div className={styles.receiptAmount}>¥268.00</div>
      <div className={styles.receiptMeta}>
        <span>收款方</span>
        <strong>个人用户 · *辉</strong>
      </div>
      <div className={styles.receiptMeta}>
        <span>备注</span>
        <span>刘佳琪 教材费</span>
      </div>
    </Clue>
  );
}
