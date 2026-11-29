import { Clue } from '../../core/clues/Clue';
import styles from './Level.module.css';

interface NoticeDocumentProps {
  compact?: boolean;
  onOpenFull?: () => void;
}

export function NoticeDocument({ compact = false, onOpenFull }: NoticeDocumentProps) {
  if (compact) {
    return (
      <button
        type="button"
        className={styles.noticeThumb}
        onClick={onOpenFull}
        aria-label="点击查看大图：关于缴纳《人工智能通识》教材与实训账号费用的通知"
      >
        <div className={styles.noticeThumbRed}>江城大学计算机学院文件</div>
        <div className={styles.noticeThumbTitle}>
          关于统一缴纳《人工智能通识》教材及 AI 实训账号费用的紧急通知
        </div>
        <div className={styles.noticeThumbQrRow}>
          <div className={styles.miniQr} aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className={styles.noticeThumbMeta}>
            <span>标准：¥268.00 / 人</span>
            <span className={styles.noticeThumbWarn}>今晚 22:00 前截止</span>
          </div>
        </div>
        <div className={styles.noticeThumbHint}>点击查看原图 / 识别二维码</div>
      </button>
    );
  }

  return (
    <article className={styles.noticeSheet}>
      <header className={styles.noticeRedHead}>
        <div className={styles.noticeOrg}>江城大学计算机学院文件</div>
        <div className={styles.noticeDocNo}>江计教字〔2026〕41 号</div>
        <div className={styles.noticeRedLine} />
      </header>

      <h3 className={styles.noticeMainTitle}>
        关于统一缴纳《人工智能通识》教材及实训平台账号费用的通知
      </h3>

      <p className={styles.noticeBody}>
        计科 2401 班全体同学：因课程实训模块升级，现统一征订新版 AI 实训教材并开通专属云端实训账号，费用合计 <strong>人民币 268 元/人</strong>。
      </p>

      <Clue id="urgency" className={styles.noticeUrgencyClue}>
        <p className={styles.noticeUrgency}>
          请务必于 <strong>今晚 22:00 前</strong> 完成扫码缴费，逾期系统关闭将直接影响本学期期末成绩评定与学分录入！
        </p>
      </Clue>

      <Clue id="personal-qr" className={styles.qrCard}>
        <div className={styles.qrHeader}>微信收款 · 推荐扫码</div>
        <svg
          className={styles.qrSvg}
          viewBox="0 0 120 120"
          role="img"
          aria-label="收款二维码"
        >
          <rect width="120" height="120" fill="#fff" />
          <rect x="8" y="8" width="28" height="28" stroke="#111" strokeWidth="5" fill="none" />
          <rect x="16" y="16" width="12" height="12" fill="#111" />
          <rect x="84" y="8" width="28" height="28" stroke="#111" strokeWidth="5" fill="none" />
          <rect x="92" y="16" width="12" height="12" fill="#111" />
          <rect x="8" y="84" width="28" height="28" stroke="#111" strokeWidth="5" fill="none" />
          <rect x="16" y="92" width="12" height="12" fill="#111" />
          <path
            d="M46 12h8v8h-8zm16 0h12v6h-12zm-16 16h14v8h-14zm22 6h8v14h-8zM12 46h12v8H12zm20 0h8v16h-8zm16 4h20v8H48zm32-4h10v10H80zm18 4h12v10H98zM46 66h12v12H46zm20 0h10v8H66zm18 6h12v12H84zM46 86h16v8H46zm22 6h12v16H68zm20 4h22v10H88z"
            fill="#111"
          />
        </svg>
        <div className={styles.qrPayee}>个人收款码 · *辉</div>
      </Clue>

      <footer className={styles.noticeFooter}>
        <div className={styles.fakeSeal} aria-label="公章：江城大学计算计学院教务处">
          <span>江城大学计算计学院</span>
          <strong>★</strong>
          <small>教务专用章</small>
        </div>
        <div className={styles.noticeDate}>
          <div>江城大学计算机学院</div>
          <div>2026年11月29日</div>
        </div>
      </footer>
    </article>
  );
}
