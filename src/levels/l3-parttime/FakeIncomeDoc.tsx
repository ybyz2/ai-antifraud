import { CheckCircle2, Wifi, Battery, ZoomIn } from 'lucide-react';
import { Clue } from '../../core/clues/Clue';
import styles from './Level.module.css';

interface FakeIncomeDocProps {
  compact?: boolean;
  onOpenFull?: () => void;
}

export function FakeIncomeDoc({ compact = false, onOpenFull }: FakeIncomeDocProps) {
  if (compact) {
    return (
      <button
        type="button"
        className={styles.incomeThumb}
        onClick={onOpenFull}
        aria-label="点击放大查看学员收益截图原图"
      >
        <div className={styles.incomeThumbBar}>
          <span>25:41</span>
          <span>5G · 88%</span>
        </div>
        <div className={styles.incomeThumbCard}>
          <div className={styles.incomeThumbLabel}>学员兼职零钱余额</div>
          <div className={styles.incomeThumbAmount}>¥ 12,860.50</div>
          <div className={styles.incomeThumbPill}>昨日单结 +¥460.00</div>
        </div>
        <div className={styles.incomeThumbFooter}>
          <ZoomIn size={12} aria-hidden="true" />
          <span>点击查看收益截图原图</span>
        </div>
      </button>
    );
  }

  return (
    <article className={styles.fakePhoneShot} aria-label="学员收益截图原图">
      <Clue id="fake-income" className={styles.fakeShotStatusClue}>
        <div className={styles.fakeShotStatusBar}>
          <span className={styles.fakeShotTime}>25:41</span>
          <span className={styles.fakeShotIcons} aria-hidden="true">
            <span>5G</span>
            <Wifi size={12} />
            <Battery size={14} />
            <span>88%</span>
          </span>
        </div>
      </Clue>

      <div className={styles.fakeWalletNav}>
        <span>我的零钱 · 兼职收益明细</span>
        <span className={styles.fakeWalletPill}>
          <CheckCircle2 size={12} aria-hidden="true" />
          已实名
        </span>
      </div>

      <div className={styles.fakeWalletHero}>
        <div className={styles.fakeWalletHeroLabel}>账户可提现余额（元）</div>
        <Clue id="fake-income" className={styles.fakeAmountClue}>
          <div className={styles.fakeAmountSmudge} aria-label="余额 12860.50 元（数字存在明显拼贴涂抹）">
            <span className={styles.digitYuan}>¥</span>
            <span className={styles.digitA}>1</span>
            <span className={styles.digitB}>2</span>
            <span className={styles.digitComma}>,</span>
            <span className={styles.digitC}>8</span>
            <span className={styles.digitD}>6</span>
            <span className={styles.digitE}>0</span>
            <span className={styles.digitDec}>.50</span>
          </div>
        </Clue>
        <div className={styles.fakeWalletSub}>累计已提现 ¥18,420.00 · 实时到账</div>
      </div>

      <div className={styles.fakeWalletActions}>
        <span className={styles.fakeBtnGreen}>提现到银行卡</span>
        <span className={styles.fakeBtnGray}>收益明细</span>
      </div>

      <div className={styles.fakeLedger}>
        <div className={styles.fakeLedgerTitle}>近期兼职结算记录</div>
        <div className={styles.fakeLedgerRow}>
          <div>
            <div className={styles.fakeLedgerName}>AI口播带货剪辑（3条）</div>
            <div className={styles.fakeLedgerTime}>昨天 22:18 · 星耀智创结算</div>
          </div>
          <span className={styles.fakeLedgerPlus}>+460.00</span>
        </div>
        <div className={styles.fakeLedgerRow}>
          <div>
            <div className={styles.fakeLedgerName}>爆款播放激励奖金</div>
            <div className={styles.fakeLedgerTime}>前天 19:05 · 平台补贴</div>
          </div>
          <span className={styles.fakeLedgerPlus}>+180.00</span>
        </div>
        <div className={styles.fakeLedgerRow}>
          <div>
            <div className={styles.fakeLedgerName}>高价进阶单 · 美妆口播</div>
            <div className={styles.fakeLedgerTime}>3天前 16:40 · 星耀智创结算</div>
          </div>
          <span className={styles.fakeLedgerPlus}>+320.00</span>
        </div>
      </div>
    </article>
  );
}
