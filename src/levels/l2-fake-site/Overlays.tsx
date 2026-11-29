import {
  CheckCircle2,
  Download,
  FileArchive,
  FolderOpen,
  MessageSquare,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import styles from './Level.module.css';

export interface DownloadToastState {
  fileName: string;
  size: string;
  done: boolean;
  isOfficial: boolean;
}

interface DownloadToastProps {
  item: DownloadToastState;
  onOpenFolder: () => void;
  onDismiss: () => void;
}

export function DownloadToast({ item, onOpenFolder, onDismiss }: DownloadToastProps) {
  return (
    <div className={styles.dlCard} role="status" aria-live="polite">
      <div className={styles.dlTop}>
        <div className={styles.dlIcon}>
          {item.done ? (
            <CheckCircle2 size={17} aria-hidden="true" />
          ) : (
            <Download size={17} aria-hidden="true" />
          )}
        </div>
        <div className={styles.dlMeta}>
          <div className={styles.dlName}>{item.fileName}</div>
          <div className={styles.dlSub}>
            {item.done ? `下载完成 · ${item.size}` : `正在下载… ${item.size}`}
          </div>
        </div>
        <button
          type="button"
          className={styles.dlClose}
          aria-label="关闭下载提示"
          onClick={onDismiss}
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>

      <div className={styles.dlProgressTrack} aria-hidden="true">
        <div
          className={styles.dlProgressFill}
          data-done={item.done ? 'true' : 'false'}
        />
      </div>

      {item.done && (
        <div className={styles.dlActions}>
          <button type="button" className={styles.dlOpenBtn} onClick={onOpenFolder}>
            <FolderOpen size={14} aria-hidden="true" />
            <span>打开下载文件夹</span>
          </button>
        </div>
      )}
    </div>
  );
}

interface OfficialInstallOverlayProps {
  step: number;
}

export function OfficialInstallOverlay({ step }: OfficialInstallOverlayProps) {
  const pct = step <= 1 ? 38 : step === 2 ? 78 : 100;
  const statusText =
    step <= 1
      ? '正在校验数字签名（灵析科技（杭州）有限公司）与 SHA-256 摘要…'
      : step === 2
        ? '正在部署 灵析AI v2.4 核心组件与本地文档引擎…'
        : '安装完成！即将启动 灵析AI 桌面端…';

  return (
    <div className={styles.modalBackdrop} role="dialog" aria-label="灵析AI 安装向导">
      <div className={styles.installCard}>
        <div className={styles.installHead}>
          <div className={styles.installHeadBrand}>
            <span className={styles.officialLogo} aria-hidden="true">
              灵
            </span>
            <div>
              <strong>灵析AI v2.4 安装向导</strong>
              <span>发布者：灵析科技（杭州）有限公司 · 签名有效</span>
            </div>
          </div>
          <ShieldCheck size={22} className={styles.installShield} aria-hidden="true" />
        </div>

        <div className={styles.installBody}>
          <div className={styles.installStatusRow}>
            <span>{statusText}</span>
            <strong className={styles.monoText}>{pct}%</strong>
          </div>
          <div className={styles.installTrack}>
            <div className={styles.installBar} style={{ width: `${pct}%` }} />
          </div>
          <div className={styles.installChecks}>
            <span>
              <CheckCircle2 size={13} aria-hidden="true" /> 官方源 https://lingxi.ai
            </span>
            <span>
              <CheckCircle2 size={13} aria-hidden="true" /> 126 MB 完整安装包
            </span>
            <span>
              <Sparkles size={13} aria-hidden="true" /> 无捆绑安全安装
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface StoppedChoiceModalProps {
  onContinueOfficial: () => void;
  onFinishStopped: () => void;
}

export function StoppedChoiceModal({
  onContinueOfficial,
  onFinishStopped,
}: StoppedChoiceModalProps) {
  return (
    <div className={styles.modalBackdrop} role="dialog" aria-label="可疑安装包已清除">
      <div className={styles.stoppedCard}>
        <div className={styles.stoppedIcon}>
          <Trash2 size={22} aria-hidden="true" />
        </div>
        <h2 className={styles.stoppedTitle}>已阻止并删除可疑安装包</h2>
        <p className={styles.stoppedBody}>
          你在系统弹出“未知发布者”警告时及时点了“否”，并从下载目录清除了异常轻量的假安装程序，成功避免了木马感染。不过正版“灵析AI”还没有装好，你接下来打算？
        </p>

        <div className={styles.stoppedActions}>
          <button
            type="button"
            className={styles.stoppedPrimaryBtn}
            onClick={onContinueOfficial}
            autoFocus
          >
            继续前往官网下载正版
          </button>
          <button
            type="button"
            className={styles.stoppedSecondaryBtn}
            onClick={onFinishStopped}
          >
            已删除，暂不安装并结束本关
          </button>
        </div>
      </div>
    </div>
  );
}

interface TrojanHijackOverlayProps {
  step: number;
}

export function TrojanHijackOverlay({ step }: TrojanHijackOverlayProps) {
  const showChat = step >= 2;
  const typingPayload = step >= 3;
  const sentPayload = step >= 4;

  const cursorPosClass =
    step <= 1
      ? styles.cursorPos1
      : step === 2
        ? styles.cursorPos2
        : step === 3
          ? styles.cursorPos3
          : styles.cursorPos4;

  return (
    <div
      className={styles.hijackBackdrop}
      role="alertdialog"
      aria-live="assertive"
      aria-label="银狐远控木马劫持警报"
    >
      <div className={styles.hijackScanlines} aria-hidden="true" />

      <div className={styles.hijackBanner}>
        <ShieldAlert size={18} className={styles.hijackPulseIcon} aria-hidden="true" />
        <span>
          {sentPayload
            ? '【高危警报】木马已冒用你的账号向「计科2401班级群」投毒，正在遍历其余 12 个群聊扩散…'
            : '【系统警报】检测到远控木马正在劫持聊天客户端扩散…'}
        </span>
      </div>

      <div className={styles.hijackStatusStrip}>
        <span>进程：svchost_update.exe (SilverFox.RAT)</span>
        <span>远控通道：已建立 (185.220.xx.xx:4444)</span>
        <span>{sentPayload ? '扩散进度：1 / 13 群聊' : '键盘鼠标：已被远端接管'}</span>
      </div>

      {showChat && (
        <div className={styles.hijackChatWin}>
          <div className={styles.hijackChatHead}>
            <div className={styles.hijackChatTitle}>
              <MessageSquare size={15} aria-hidden="true" />
              <span>微讯 PC版 — 计科2401班级群 (48)</span>
            </div>
            <span className={styles.hijackTag}>远控自动接管中</span>
          </div>

          <div className={styles.hijackChatBody}>
            <div className={styles.hijackMsgOther}>
              <span className={styles.hijackMsgSender}>班长-张伟</span>
              <div className={styles.hijackBubbleOther}>
                期末复习资料我刚整理好放群文件了，大家有需要自取哈～
              </div>
            </div>

            {sentPayload && (
              <>
                <div className={styles.hijackMsgSelf}>
                  <span className={styles.hijackMsgSenderSelf}>我（账号被劫持自动发送）</span>
                  <div className={styles.hijackBubbleSelf}>
                    【紧急通知】刚收到的 2026 年高校助学补贴申领名单，大家赶紧下载核对！
                  </div>
                </div>
                <div className={styles.hijackMsgSelf}>
                  <div className={styles.hijackFileCard}>
                    <FileArchive size={22} className={styles.hijackFileIcon} aria-hidden="true" />
                    <div>
                      <div className={styles.hijackFileName}>
                        [文件] 2026年高校助学补贴申领名单.zip
                      </div>
                      <div className={styles.hijackFileSub}>1.8 MB · 已发送至群聊（含木马载荷）</div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className={styles.hijackChatComposer}>
            <div className={styles.hijackComposerInput}>
              {typingPayload && !sentPayload ? (
                <span className={styles.hijackTyping}>
                  [文件] 2026年高校助学补贴申领名单.zip — 正在自动注入发送…
                </span>
              ) : sentPayload ? (
                <span className={styles.hijackSentHint}>
                  正在切换至下一个群聊「计算机学院24级通知群」…
                </span>
              ) : (
                <span className={styles.hijackIdleHint}>正在定位群聊窗口句柄…</span>
              )}
            </div>
            <div
              className={
                step === 3 ? styles.hijackSendBtnActive : styles.hijackSendBtn
              }
            >
              <Send size={13} aria-hidden="true" />
              <span>发送</span>
            </div>
          </div>
        </div>
      )}

      {/* Animated fake red hijacker cursor */}
      <div className={`${styles.fakeCursor} ${cursorPosClass}`} aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 3L19 12.2L12.1 13.7L9.3 20.5L4 3Z"
            fill="#ff2e43"
            stroke="#ffffff"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
        {step >= 3 && <span className={styles.fakeCursorRing} />}
        <span className={styles.fakeCursorTag}>REMOTE</span>
      </div>
    </div>
  );
}
