import { useEffect } from 'react';
import {
  ArrowRight,
  Cpu,
  FileX2,
  Lock,
  MonitorOff,
  PhoneCall,
  RotateCcw,
  ScanFace,
  ShieldCheck,
  ShieldOff,
  Users,
} from 'lucide-react';
import type { LevelDefinition, OutcomeDef } from './types';
import { Button } from '../../ui/Button';
import { useMagnetic } from '../../ui/hooks';
import { unlockAudio } from '../audio/sfx';
import styles from './LevelStages.module.css';

function formatElapsed(ms: number): string {
  const totalSec = Math.max(1, Math.round(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface LevelIntroProps {
  level: LevelDefinition;
  onStart: () => void;
}

export function LevelIntro({ level, onStart }: LevelIntroProps) {
  const magnetRef = useMagnetic<HTMLSpanElement>(0.26);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        unlockAudio();
        onStart();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onStart]);

  return (
    <section className={styles.introWrap}>
      <span className={styles.introGhostNum} aria-hidden="true">
        {String(level.order).padStart(2, '0')}
      </span>

      <div className={styles.introInner}>
        <div className={styles.introMeta}>
          <span className={styles.metaNum}>{String(level.order).padStart(2, '0')}</span>
          <i className={styles.metaRule} aria-hidden="true" />
          <span>{level.sceneTime.split('·')[0].trim()}</span>
        </div>

        <h1 className={styles.introTitle}>{level.title}</h1>
        <p className={styles.introLine}>{level.openingLine}</p>

        <div className={styles.introActions}>
          <span ref={magnetRef} className={styles.magnetWrap}>
            <Button
              size="lg"
              kbd="↵"
              className={styles.enterBtn}
              onClick={() => {
                unlockAudio();
                onStart();
              }}
            >
              <span>进入</span>
              <ArrowRight size={17} aria-hidden="true" />
            </Button>
          </span>
        </div>
      </div>
    </section>
  );
}

function LevelSignatureArtifact({
  levelId,
  outcome,
}: {
  levelId: string;
  outcome: OutcomeDef;
}) {
  const safe = outcome.kind !== 'scammed';

  if (levelId === 'l1-class-group') {
    return (
      <div className={styles.artCard} data-tone={outcome.kind}>
        <img
          src="./media/l1-class-group/avatar-teacher.webp"
          alt=""
          className={styles.artAvatar}
        />
        <div className={styles.artMain}>
          <div className={styles.artTitle}>
            <Users size={14} />
            <span>计科2401班级群</span>
          </div>
          <div className={styles.artBigVal}>
            {outcome.kind === 'sharp'
              ? '3 个假号已移出'
              : outcome.kind === 'cautious'
                ? '¥268 未支付'
                : '¥268 → *辉'}
          </div>
        </div>
        <span className={styles.artBadge}>
          {safe ? <ShieldCheck size={20} /> : <ShieldOff size={20} />}
        </span>
      </div>
    );
  }

  if (levelId === 'l2-fake-site') {
    return (
      <div className={styles.artCard} data-tone={outcome.kind}>
        <div className={styles.artIconBox}>
          <Lock size={18} />
        </div>
        <div className={styles.artMain}>
          <div className={styles.artSplitRow}>
            <span className={styles.domainOk}>lingxi.ai · OV</span>
            <span className={styles.domainBad}>cdn-lingxi-nw.hl.cn · DV</span>
          </div>
          <div className={styles.artBigVal}>
            {safe ? '未运行假 MSI · 系统洁净' : '银狐远控 · 微信已被封'}
          </div>
        </div>
      </div>
    );
  }

  if (levelId === 'l3-parttime') {
    return (
      <div className={styles.artCard} data-tone={outcome.kind}>
        <div className={styles.artIconBox}>
          <FileX2 size={18} />
        </div>
        <div className={styles.artMain}>
          <div className={styles.artTitle}>培训分期协议 · ¥3,980</div>
          <div className={styles.artBigVal}>
            {outcome.kind === 'sharp'
              ? '协议作废 · 净赚 ¥15'
              : outcome.kind === 'cautious'
                ? '0 损失脱身'
                : outcome.loss ?? '分期已生效'}
          </div>
        </div>
      </div>
    );
  }

  if (levelId === 'l4-ai-host') {
    return (
      <div className={styles.artCard} data-tone={outcome.kind}>
        <div className={styles.scanThumbWrap}>
          <img
            src="./media/l4-ai-host/old-motherboard.webp"
            alt=""
            className={styles.artThumb}
          />
          <span className={styles.scanLine} aria-hidden="true" />
        </div>
        <div className={styles.artMain}>
          <div className={styles.artTitle}>
            <Cpu size={14} />
            <span>i5-4590 (2014) · 真实算力 ¥0.00</span>
          </div>
          <div className={styles.artBigVal}>
            {safe ? '二手 ¥320 ≠ 标价 ¥2,780' : `${outcome.loss ?? '-¥2,780'} 买回旧机`}
          </div>
        </div>
      </div>
    );
  }

  if (levelId === 'l5-fake-interview') {
    return (
      <div className={styles.artCard} data-tone={outcome.kind}>
        <div className={styles.artIconBox}>
          <MonitorOff size={18} />
        </div>
        <div className={styles.artMain}>
          <div className={styles.artTitle}>短信验证码</div>
          <div className={styles.smsCodeRow}>
            <code
              className={safe ? styles.codeMasked : styles.codeExposed}
              title={safe ? '悬停查看' : undefined}
            >
              849201
            </code>
            <span className={styles.smsState}>{safe ? '未泄露' : '全屏已暴露'}</span>
          </div>
        </div>
      </div>
    );
  }

  if (levelId === 'l6-voice-clone') {
    return (
      <div className={styles.artCard} data-tone={outcome.kind}>
        <div className={styles.voiceCompare} aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className={styles.artMain}>
          <div className={styles.artTitle}>AI 克隆声纹 · 98% 相似</div>
          <div className={styles.artBigVal}>
            {safe ? '真陈宇在图书馆' : '¥3,000 → 周海涛'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.artCard} data-tone={outcome.kind}>
      <div className={styles.faceThumbWrap}>
        <img
          src="./media/l7-deepfake-call/dad-portrait.webp"
          alt=""
          className={styles.artThumb}
        />
        <span className={styles.faceBracket} aria-hidden="true">
          <ScanFace size={18} />
        </span>
      </div>
      <div className={styles.artMain}>
        <div className={styles.artTitle}>
          <PhoneCall size={14} />
          <span>138 **** 6219</span>
        </div>
        <div className={styles.artBigVal}>
          {outcome.kind === 'sharp'
            ? '原号接通 · 换脸破局'
            : safe
              ? '¥5,000 未转出'
              : '¥5,000 → 李强'}
        </div>
      </div>
    </div>
  );
}

interface OutcomeDebriefProps {
  level: LevelDefinition;
  totalLevels: number;
  nextLevel?: LevelDefinition;
  outcome: OutcomeDef;
  notedSignals: string[];
  durationMs: number;
  onReplay: () => void;
  onContinue: () => void;
}

export function OutcomeDebrief({
  level,
  totalLevels,
  nextLevel,
  outcome,
  notedSignals,
  durationMs,
  onReplay,
  onContinue,
}: OutcomeDebriefProps) {
  const magnetRef = useMagnetic<HTMLSpanElement>(0.24);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        onContinue();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onContinue]);

  return (
    <section className={styles.debriefWrap}>
      <article className={styles.dossier} data-kind={outcome.kind}>
        <div className={styles.glowAura} aria-hidden="true" />

        <div className={styles.dossierBar}>
          <span>
            {String(level.order).padStart(2, '0')} / {String(totalLevels).padStart(2, '0')}
          </span>
          <span>{formatElapsed(durationMs)}</span>
        </div>

        <div className={styles.dossierTop}>
          <div className={styles.dossierHeading}>
            <h2 className={styles.outcomeHeadline}>{outcome.headline}</h2>
            <p className={styles.outcomeConsequence}>{outcome.consequence}</p>
          </div>
          <div className={styles.stamp} data-kind={outcome.kind}>
            <span>{outcome.stamp}</span>
          </div>
        </div>

        <LevelSignatureArtifact levelId={level.id} outcome={outcome} />

        <ul className={styles.todoList} aria-label="本幕破绽">
          {level.signals.map((sig, idx) => {
            const checked = notedSignals.includes(sig.id);
            return (
              <li
                key={sig.id}
                className={styles.todoItem}
                data-checked={checked ? 'true' : 'false'}
                style={{ animationDelay: `${120 + idx * 90}ms` }}
              >
                <span className={styles.todoBox} aria-hidden="true">
                  {checked ? (
                    <svg viewBox="0 0 20 20" className={styles.checkSvg}>
                      <path
                        d="M4.5 10.5L8.3 14.3L15.8 6.2"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ animationDelay: `${220 + idx * 90}ms` }}
                      />
                    </svg>
                  ) : (
                    <i className={styles.missedDot} />
                  )}
                </span>
                <span className={styles.todoLabel}>{sig.label}</span>
              </li>
            );
          })}
        </ul>

        <div className={styles.debriefActions}>
          <Button variant="ghost" size="md" onClick={onReplay}>
            <RotateCcw size={14} aria-hidden="true" />
            <span>重演</span>
          </Button>
          <span ref={magnetRef} className={styles.magnetWrap}>
            <Button size="lg" kbd="↵" className={styles.nextBtn} onClick={onContinue}>
              <span>{nextLevel ? '下一幕' : '查看报告'}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </span>
        </div>
      </article>
    </section>
  );
}

interface TransitionCurtainProps {
  text: string;
  onDone: () => void;
}

export function TransitionCurtain({ text, onDone }: TransitionCurtainProps) {
  useEffect(() => {
    const id = window.setTimeout(onDone, 2200);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onDone();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [onDone]);

  return (
    <button
      type="button"
      className={styles.transitionBtn}
      onClick={onDone}
      aria-label="继续"
    >
      <div className={styles.transitionInner}>
        <span className={styles.transitionLine}>{text}</span>
        <span className={styles.transitionBar} aria-hidden="true">
          <i />
        </span>
      </div>
    </button>
  );
}
