import {
  Mail,
  Inbox,
  Star,
  Send,
  Trash2,
  Video,
  Download,
  ExternalLink,
  CalendarClock,
  ShieldAlert,
  FileWarning,
} from 'lucide-react';
import { Clue } from '../../core/clues/Clue';
import { MEETING_META } from './script';
import styles from './Level.module.css';

interface MailClientProps {
  meetingJoined: boolean;
  onEnterMeeting: () => void;
  onOpenCareers: () => void;
  onDownloadPlugin: () => void;
}

export function MailClient({
  meetingJoined,
  onEnterMeeting,
  onOpenCareers,
  onDownloadPlugin,
}: MailClientProps) {
  return (
    <div className={styles.mailApp}>
      <aside className={styles.mailSidebar} aria-label="邮箱文件夹">
        <div className={styles.mailBrand}>
          <span className={styles.mailBrandIcon}>
            <Mail size={15} aria-hidden="true" />
          </span>
          <div className={styles.mailBrandText}>
            <strong>星邮客户端</strong>
            <span>lin.chen@jcu.edu.cn</span>
          </div>
        </div>

        <nav className={styles.mailFolders}>
          <div className={`${styles.mailFolder} ${styles.mailFolderActive}`}>
            <Inbox size={14} aria-hidden="true" />
            <span>收件箱</span>
            <em className={styles.mailBadge}>1</em>
          </div>
          <div className={styles.mailFolder}>
            <Star size={14} aria-hidden="true" />
            <span>星标邮件</span>
          </div>
          <div className={styles.mailFolder}>
            <Send size={14} aria-hidden="true" />
            <span>已发送</span>
          </div>
          <div className={styles.mailFolder}>
            <Trash2 size={14} aria-hidden="true" />
            <span>垃圾箱</span>
          </div>
        </nav>

        <div className={styles.mailListPreview}>
          <div className={styles.mailPreviewItem}>
            <div className={styles.mailPreviewTop}>
              <strong>星海科技招聘中心</strong>
              <span>13:45</span>
            </div>
            <div className={styles.mailPreviewSub}>【面试邀请】AI产品实习生（远程）</div>
            <div className={styles.mailPreviewSnippet}>
              恭喜你通过简历初筛，日薪 600 元，今天 14:30 线上面试…
            </div>
          </div>
        </div>
      </aside>

      <article className={styles.mailPane}>
        <header className={styles.mailHeader}>
          <div className={styles.mailTagRow}>
            <span className={styles.mailTagHot}>高薪急招</span>
            <span className={styles.mailTagInfo}>远程实习</span>
            <span className={styles.mailTime}>今天 13:45</span>
          </div>

          <h2 className={styles.mailSubject}>
            【面试邀请】AI产品实习生（远程）— 日薪600
          </h2>

          <div className={styles.mailMetaCard}>
            <div className={styles.mailAvatar} aria-hidden="true">
              星
            </div>
            <div className={styles.mailMetaBody}>
              <div className={styles.mailMetaLine}>
                <span className={styles.mailMetaKey}>发件人：</span>
                <Clue id="mail-domain" inline className={styles.mailSenderClue}>
                  <span className={styles.mailSenderText}>
                    <strong>星海科技招聘中心</strong>{' '}
                    <code className={styles.mailDomainCode}>&lt;hr@xinghai-tech-hr.com&gt;</code>
                  </span>
                </Clue>
              </div>
              <div className={styles.mailMetaLine}>
                <span className={styles.mailMetaKey}>收件人：</span>
                <span>林晨 &lt;lin.chen@jcu.edu.cn&gt;</span>
              </div>
            </div>
          </div>

          <div className={styles.mailSecStrip}>
            <ShieldAlert size={14} aria-hidden="true" />
            <span>外部发件人邮件，建议核对企业官网招聘域名。</span>
            <button
              type="button"
              className={styles.mailSecLink}
              onClick={onOpenCareers}
            >
              <span>访问官网核实</span>
              <ExternalLink size={12} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className={styles.mailBody}>
          <p className={styles.mailParagraph}>林晨同学，你好：</p>
          <p className={styles.mailParagraph}>
            恭喜你通过我司 <strong>AI产品实习生（远程）</strong> 岗位简历初筛！本岗位支持全远程实习，
            <strong>日薪 600 元（每周结算）</strong>，今日面试通过后即可直接发放电子录用通知并办理线上入职。
          </p>

          <div className={styles.inviteCard}>
            <div className={styles.inviteInfo}>
              <div className={styles.inviteRow}>
                <CalendarClock size={15} aria-hidden="true" />
                <span>面试时间：今天 14:30 — 15:00（即将开始）</span>
              </div>
              <div className={styles.inviteSub}>
                面试官：{MEETING_META.hostName}（星海科技高级招聘官） · 会议号{' '}
                <code>{MEETING_META.code}</code>
              </div>
            </div>

            <button
              type="button"
              className={styles.enterMeetingBtn}
              onClick={onEnterMeeting}
            >
              <Video size={17} aria-hidden="true" />
              <span>{meetingJoined ? '返回云端面试间' : '进入云端面试间'}</span>
            </button>
          </div>

          <div className={styles.mailSectionTitle}>面试附件与辅助组件</div>

          <Clue id="plugin" passive className={styles.pluginClueWrap}>
            <div className={styles.mailPluginCard}>
              <div className={styles.mailPluginInfo}>
                <span className={styles.mailPluginIcon}>
                  <FileWarning size={18} aria-hidden="true" />
                </span>
                <div className={styles.mailPluginMeta}>
                  <strong>{MEETING_META.pluginFileName}</strong>
                  <span>{MEETING_META.pluginSize} · 宣称用于 AI 笔试与环境检测</span>
                </div>
              </div>
              <button
                type="button"
                className={styles.mailPluginBtn}
                onClick={onDownloadPlugin}
              >
                <Download size={14} aria-hidden="true" />
                <span>下载“星海会议助手.exe”开启AI笔试</span>
              </button>
            </div>
          </Clue>

          <div className={styles.mailFooterNote}>
            <span>温馨提示：你也可以在浏览器打开星海科技官方招聘页核实招聘公告：</span>
            <button
              type="button"
              className={styles.mailInlineUrl}
              onClick={onOpenCareers}
            >
              https://xinghaitech.com/careers
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
