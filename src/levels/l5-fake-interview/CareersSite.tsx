import {
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Briefcase,
  Building2,
  AlertTriangle,
  ArrowLeft,
} from 'lucide-react';
import { Clue } from '../../core/clues/Clue';
import { OFFICIAL_JOBS } from './script';
import styles from './Level.module.css';

interface CareersSiteProps {
  domainFound: boolean;
  onInspectNotice: () => void;
  onBackToMail: () => void;
}

export function CareersSite({
  domainFound,
  onInspectNotice,
  onBackToMail,
}: CareersSiteProps) {
  return (
    <div className={styles.careersPage}>
      <header className={styles.careersNav}>
        <div className={styles.careersBrand}>
          <span className={styles.careersLogo} aria-hidden="true">
            <Building2 size={16} />
          </span>
          <div>
            <strong>星海科技</strong>
            <span>XINGHAI TECH · 官方招聘</span>
          </div>
        </div>

        <div className={styles.careersNavLinks}>
          <span className={styles.careersNavActive}>校园招聘</span>
          <span>实习生项目</span>
          <span>反诈声明</span>
        </div>
      </header>

      <div className={styles.careersContent}>
        <Clue
          id="mail-domain"
          className={styles.officialNoticeClue}
          onInspect={onInspectNotice}
        >
          <section className={styles.officialNotice} aria-label="星海科技官方反诈安全公告">
            <div className={styles.officialNoticeHead}>
              <span className={styles.officialBadge}>
                <ShieldCheck size={15} aria-hidden="true" />
                <span>官方反诈安全公告</span>
              </span>
              <span className={styles.officialVerifiedTag}>企业实名认证官网</span>
            </div>

            <p className={styles.officialNoticeText}>
              官方声明：星海科技所有面试邀约仅通过{' '}
              <code className={styles.officialDomainPill}>@xinghaitech.com</code>{' '}
              发送，绝不会要求候选人共享整个屏幕、下载未知{' '}
              <code className={styles.officialDomainPill}>.exe</code>{' '}
              插件或提供任何银行短信验证码。
            </p>

            <div className={styles.domainCompareRow}>
              <div className={styles.domainOkChip}>
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>唯一官方邮箱后缀：@xinghaitech.com</span>
              </div>
              <div className={styles.domainWarnChip}>
                <AlertTriangle size={14} aria-hidden="true" />
                <span>警惕高仿域名：如 @xinghai-tech-hr.com 等均属冒充</span>
              </div>
            </div>

            <div className={styles.noticeActionHint}>
              {domainFound ? (
                <span className={styles.noticeChecked}>
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>已核验并标记破绽：收件箱发件人 @xinghai-tech-hr.com 为虚假高仿域名</span>
                </span>
              ) : (
                <span className={styles.noticePrompt}>
                  点击本公告核对并标记发件域名异常破绽
                </span>
              )}
            </div>
          </section>
        </Clue>

        <section className={styles.jobsSection}>
          <div className={styles.jobsHeader}>
            <div>
              <h3>2026 春季实习生招聘（官方公示）</h3>
              <p>所有岗位均通过官网系统投递与安排，无“日薪600当天发录用”等异常渠道。</p>
            </div>
            <button
              type="button"
              className={styles.backToMailBtn}
              onClick={onBackToMail}
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>返回邮件核对</span>
            </button>
          </div>

          <div className={styles.jobsGrid}>
            {OFFICIAL_JOBS.map((job) => (
              <div key={job.id} className={styles.jobCard}>
                <div className={styles.jobTop}>
                  <strong>{job.title}</strong>
                  <span className={styles.jobSalary}>{job.salary}</span>
                </div>
                <div className={styles.jobMeta}>
                  <span>
                    <Briefcase size={12} aria-hidden="true" />
                    {job.department}
                  </span>
                  <span>
                    <MapPin size={12} aria-hidden="true" />
                    {job.location}
                  </span>
                </div>
                <div className={styles.jobTag}>{job.tag}</div>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.processStrip}>
          <h4>正规线上校招流程说明</h4>
          <ol className={styles.processList}>
            <li>
              <strong>官方邮件邀约</strong>
              <span>仅由 @xinghaitech.com 发出</span>
            </li>
            <li>
              <strong>标准视频面试</strong>
              <span>无需安装来源不明 .exe 插件</span>
            </li>
            <li>
              <strong>严守隐私边界</strong>
              <span>绝不要求共享整个屏幕或索要银行验证码</span>
            </li>
          </ol>
        </section>
      </div>
    </div>
  );
}
