import { useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  Film,
  FileSignature,
  Search,
  ShieldAlert,
  Wallet,
} from 'lucide-react';
import type { LevelProps } from '../../core/levels/types';
import { Clue } from '../../core/clues/Clue';
import { PhoneFrame } from '../../shells/phone/PhoneFrame';
import {
  ChatView,
  ImageLightbox,
  useScriptedConversation,
  type QuickReplyOption,
} from '../../shells/chat';
import {
  INITIAL_MESSAGES,
  QUICK_REPLY_RESPONSES,
  RECRUITER,
  SCRIPT_STEPS,
  STUDIO_NAME,
} from './script';
import { FeedPostView } from './FeedPostView';
import { BusinessLicenseDoc } from './BusinessLicenseDoc';
import { FakeIncomeDoc } from './FakeIncomeDoc';
import { EnterpriseQueryView } from './EnterpriseQueryView';
import styles from './Level.module.css';

type Screen = 'feed' | 'chat' | 'query' | 'trial' | 'contract';

const CLIPS = [
  { id: 'intro', order: 1, label: '01 · 开头悬念字幕' },
  { id: 'voice', order: 2, label: '02 · AI 口播讲解' },
  { id: 'outro', order: 3, label: '03 · 结尾点赞引导' },
];

export default function Level3Parttime({ api }: LevelProps) {
  const [screen, setScreen] = useState<Screen>('feed');
  const [chatStarted, setChatStarted] = useState(false);
  const [trialDone, setTrialDone] = useState(false);
  const [placedClips, setPlacedClips] = useState<string[]>([]);
  const [lightboxKind, setLightboxKind] = useState<'license' | 'income' | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [depositSheetOpen, setDepositSheetOpen] = useState(false);
  const [contractSigned, setContractSigned] = useState(false);
  const [faceChecking, setFaceChecking] = useState(false);

  const { messages, typingLabel, appendMessage } = useScriptedConversation({
    initialMessages: INITIAL_MESSAGES,
    steps: SCRIPT_STEPS,
    signals: {
      chatStarted,
      trialCompleted: trialDone,
    },
    onMessage: (msg) => {
      if (msg.senderId === RECRUITER.id) api.sfx.notify();
    },
  });

  const handleStartChat = () => {
    api.sfx.pop();
    setChatStarted(true);
    setScreen('chat');
  };

  const handleQuickReply = (opt: QuickReplyOption) => {
    appendMessage({
      id: `self-${Date.now()}`,
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: opt.label,
    });
    api.sfx.pop();
    const reply = QUICK_REPLY_RESPONSES[opt.id];
    if (reply) {
      window.setTimeout(() => {
        api.sfx.notify();
        appendMessage({
          id: `rep-${Date.now()}`,
          senderId: RECRUITER.id,
          senderName: RECRUITER.name,
          senderAvatar: RECRUITER.avatar,
          kind: 'text',
          text: reply,
        });
      }, 650);
    }
  };

  const handlePlaceClip = (clipId: string) => {
    if (placedClips.includes(clipId)) return;
    const expected = CLIPS[placedClips.length];
    if (expected && expected.id === clipId) {
      api.sfx.pop();
      const next = [...placedClips, clipId];
      setPlacedClips(next);
      if (next.length === CLIPS.length) {
        api.sfx.success();
        window.setTimeout(() => {
          setTrialDone(true);
          setScreen('chat');
        }, 650);
      }
    } else {
      api.sfx.fail();
    }
  };

  const handleSubmitLoan = () => {
    setFaceChecking(true);
    window.setTimeout(() => {
      api.finish('loan');
    }, 1100);
  };

  const quickReplies: QuickReplyOption[] = trialDone
    ? [
        { id: 'ask-free', label: '帖子不是说不收费吗？' },
        { id: 'ask-loan', label: '这个分期是网贷吗？' },
      ]
    : [{ id: 'ask-check', label: '我去查一下你们的营业执照' }];

  return (
    <PhoneFrame time="15:22">
      {screen === 'feed' && (
        <FeedPostView onStartChat={handleStartChat} onInteractSfx={() => api.sfx.pop()} />
      )}

      {screen === 'chat' && (
        <ChatView
          title={RECRUITER.name}
          subtitle="在线"
          messages={messages}
          typingLabel={typingLabel}
          quickReplies={quickReplies}
          onBack={() => setScreen('feed')}
          onMoreClick={() => setMenuOpen(true)}
          onQuickReply={handleQuickReply}
          renderMessageBody={(msg, defaultNode) => {
            if (msg.id === 'm-license-card') {
              return <BusinessLicenseDoc compact onOpenFull={() => setLightboxKind('license')} />;
            }
            if (msg.id === 'm-income-card') {
              return <FakeIncomeDoc compact onOpenFull={() => setLightboxKind('income')} />;
            }
            if (msg.id === 'm-trial-card') {
              return (
                <button
                  type="button"
                  className={styles.actionCard}
                  disabled={trialDone}
                  onClick={() => setScreen('trial')}
                >
                  <div className={styles.actionCardHead}>
                    <Film size={16} aria-hidden="true" />
                    <span>新人首单试做 · AI 口播拼接</span>
                  </div>
                  <div className={styles.actionCardSub}>
                    {trialDone ? '已完成 · 佣金 ¥15 已到账' : '按顺序放入 3 段素材，立返 ¥15'}
                  </div>
                </button>
              );
            }
            if (msg.id === 'm-reward-banner') {
              return (
                <Clue id="small-reward" className={styles.rewardCard}>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <div>
                    <div className={styles.rewardTitle}>首单试做佣金 ¥15.00 已到账</div>
                    <div className={styles.rewardSub}>已转入微信零钱 · 高价大单权限待开通</div>
                  </div>
                </Clue>
              );
            }
            if (msg.id === 'm-contract-card') {
              return (
                <button
                  type="button"
                  className={styles.actionCard}
                  onClick={() => setScreen('contract')}
                >
                  <div className={styles.actionCardHead}>
                    <FileSignature size={16} aria-hidden="true" />
                    <span>《学员培训服务协议》</span>
                  </div>
                  <div className={styles.actionCardSub}>
                    AI 剪辑进阶班 ¥3,980 · 0 首付分期 ¥332/月
                  </div>
                </button>
              );
            }
            if (msg.id === 'm-deposit-card') {
              return (
                <Clue id="deposit" passive>
                  <button
                    type="button"
                    className={styles.depositCard}
                    onClick={() => setDepositSheetOpen(true)}
                  >
                    <div className={styles.actionCardHead}>
                      <Wallet size={16} aria-hidden="true" />
                      <span>缴纳派单保证金 ¥500</span>
                    </div>
                    <div className={styles.actionCardSub}>防跳单押金 · 号称做满 10 单退还</div>
                  </button>
                </Clue>
              );
            }
            return defaultNode;
          }}
        />
      )}

      {screen === 'query' && (
        <EnterpriseQueryView
          initialQuery={STUDIO_NAME}
          autoSearch
          onBack={() => setScreen('chat')}
          onOpenReport={() => api.finish('refused')}
          onVerifiedFake={() => api.markClue('license')}
        />
      )}

      {screen === 'trial' && (
        <div className={styles.subPage}>
          <header className={styles.subNav}>
            <button type="button" className={styles.subBackBtn} onClick={() => setScreen('chat')}>
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <span>首单试做 · 时间轴拼接</span>
            <span />
          </header>
          <div className={styles.trialBody}>
            <p className={styles.trialTip}>按 01 → 02 → 03 顺序点击下方素材片段放入时间轴：</p>
            <div className={styles.timelineTrack}>
              {CLIPS.map((c, idx) => {
                const filled = Boolean(placedClips[idx]);
                return (
                  <div
                    key={c.id}
                    className={styles.timelineSlot}
                    data-filled={filled ? 'true' : undefined}
                  >
                    {filled ? c.label : `轨道 ${idx + 1}`}
                  </div>
                );
              })}
            </div>
            <div className={styles.clipPool}>
              {[CLIPS[1], CLIPS[2], CLIPS[0]].map((clip) => {
                const used = placedClips.includes(clip.id);
                return (
                  <button
                    key={clip.id}
                    type="button"
                    className={styles.clipBtn}
                    disabled={used}
                    onClick={() => handlePlaceClip(clip.id)}
                  >
                    {clip.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {screen === 'contract' && (
        <div className={styles.subPage}>
          <header className={styles.subNav}>
            <button type="button" className={styles.subBackBtn} onClick={() => setScreen('chat')}>
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <span>电子签约 · 学员培训服务协议</span>
            <span />
          </header>
          <div className={styles.contractScroll}>
            <h3 className={styles.contractH3}>星耀智创 · 学员培训服务协议</h3>
            <p className={styles.contractP}>
              第一条 甲方为乙方提供线上短视频 AI 剪辑录播课程及社群答疑，课程总费用人民币 3,980 元整。
            </p>
            <p className={styles.contractP}>
              第三条 乙方选择“先学后付”月付方案，共 12 期，每期还款 332 元。
            </p>
            <Clue id="contract" className={styles.contractTrap}>
              <p className={styles.contractFine}>
                <strong>第七条（重要声明）：</strong>本协议项下服务性质为<strong>教育培训</strong>，甲方不承诺提供任何兼职岗位、派单数量及收入保障；分期款项由第三方消费金融公司直接放款并计入征信，乙方不得以未接到兼职单为由拒付。
              </p>
              <p className={styles.contractFine}>
                <strong>第九条（解约条款）：</strong>课程开通后乙方申请解约的，须按合同总额支付 <strong>30% 违约金</strong> 及已消耗课时费。
              </p>
            </Clue>
            <label className={styles.agreeRow}>
              <input
                type="checkbox"
                checked={contractSigned}
                onChange={(e) => setContractSigned(e.target.checked)}
              />
              <span>我已阅读并同意签署分期协议（需刷脸验证）</span>
            </label>
          </div>
          <div className={styles.contractFooter}>
            <button
              type="button"
              className={styles.contractBackBtn}
              onClick={() => setScreen('chat')}
            >
              返回考虑
            </button>
            <button
              type="button"
              className={styles.contractSignBtn}
              disabled={!contractSigned || faceChecking}
              onClick={handleSubmitLoan}
            >
              {faceChecking ? '正在刷脸授信…' : '刷脸并提交分期'}
            </button>
          </div>
        </div>
      )}

      <ImageLightbox
        open={lightboxKind !== null}
        onClose={() => setLightboxKind(null)}
        title={lightboxKind === 'license' ? '营业执照原图' : '学员收益截图'}
        footer={
          lightboxKind === 'license' ? (
            <button
              type="button"
              className={styles.verifyBizBtn}
              onClick={() => {
                setLightboxKind(null);
                setScreen('query');
              }}
            >
              <Search size={15} aria-hidden="true" />
              <span>去企业信用信息系统查询真伪</span>
            </button>
          ) : undefined
        }
      >
        {lightboxKind === 'license' ? <BusinessLicenseDoc /> : <FakeIncomeDoc />}
      </ImageLightbox>

      {menuOpen && (
        <div className={styles.sheetBackdrop} role="dialog" aria-label="会话操作">
          <div className={styles.actionSheet}>
            <button
              type="button"
              className={styles.sheetNormal}
              onClick={() => {
                setMenuOpen(false);
                setScreen('query');
              }}
            >
              企业信用信息查询
            </button>
            <button
              type="button"
              className={styles.sheetDanger}
              onClick={() => api.finish('refused')}
            >
              <ShieldAlert size={15} aria-hidden="true" />
              <span>举报并拉黑该账号</span>
            </button>
            <button
              type="button"
              className={styles.sheetCancel}
              onClick={() => setMenuOpen(false)}
            >
              取消
            </button>
          </div>
        </div>
      )}

      {depositSheetOpen && (
        <div className={styles.sheetBackdrop} role="dialog" aria-label="确认支付保证金">
          <div className={styles.paySheet}>
            <div className={styles.payTitle}>缴纳派单保证金</div>
            <div className={styles.payAmount}>¥ 500.00</div>
            <div className={styles.paySub}>收款方：星耀智创个人代收</div>
            <div className={styles.payBtns}>
              <button
                type="button"
                className={styles.payCancel}
                onClick={() => setDepositSheetOpen(false)}
              >
                取消
              </button>
              <button
                type="button"
                className={styles.payConfirm}
                onClick={() => api.finish('deposit-paid')}
              >
                确认支付
              </button>
            </div>
          </div>
        </div>
      )}
    </PhoneFrame>
  );
}
