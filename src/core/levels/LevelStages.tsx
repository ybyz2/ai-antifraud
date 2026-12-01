import { useEffect } from 'react';
import { BookOpen, Monitor, Smartphone } from 'lucide-react';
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
import type { DebriefArtifact, LevelDefinition, OutcomeDef } from './types';
import { Button } from '../../ui/Button';
import { useCountUp, useMagnetic, useTypewriter } from '../../ui/hooks';
import { fx, unlockAudio } from '../audio/sfx';
import { useFunStore } from '../fun/store';
import { getSealForLevel } from '../fun/achievements';
import { scoreLevel } from '../progress/scoring';
import styles from './LevelStages.module.css';

function formatElapsed(ms: number): string {
  const totalSec = Math.max(1, Math.round(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function assetSrc(rel: string): string {
  return `./${rel.replace(/^\/+/, '')}`;
}

interface LevelIntroProps {
  level: LevelDefinition;
  onStart: () => void;
}

const STAGE_NAME: Record<1 | 2 | 3, string> = { 1: '日常盲区', 2: '赚钱与求职', 3: '熟人视听' };

export function LevelIntro({ level, onStart }: LevelIntroProps) {
  const magnetRef = useMagnetic<HTMLSpanElement>(0.26);
  const line = useTypewriter(level.openingLine, { speed: 38, delay: 700 });
  const seals = useFunStore((st) => st.seals);
  const seal = getSealForLevel(level.id);
  const sealFound = Boolean(seal && seals[seal.id]);
  const [hh, mm] = level.sceneTime.split(':');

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
      <span className={styles.letterboxTop} aria-hidden="true" />
      <span className={styles.letterboxBottom} aria-hidden="true" />
      <span className={styles.introGhostNum} aria-hidden="true">
        {String(level.order).padStart(2, '0')}
      </span>

      <div className={styles.introInner}>
        <div className={styles.introMeta}>
          <span className={styles.metaNum}>{String(level.order).padStart(2, '0')}</span>
          <i className={styles.metaRule} aria-hidden="true" />
          <span>第 {level.order} 幕</span>
          <i className={styles.metaRule} aria-hidden="true" />
          <span>{STAGE_NAME[level.stage]}</span>
        </div>

        <div className={styles.sceneClock} aria-label={`场景时间 ${level.sceneTime}`}>
          <span>{hh}</span>
          <i>:</i>
          <span>{mm}</span>
        </div>

        <h1 className={styles.introTitle} aria-label={level.title}>
          {Array.from(level.title).map((ch, i) => (
            <span key={i} aria-hidden="true" style={{ animationDelay: `${120 + i * 45}ms` }}>
              {ch}
            </span>
          ))}
        </h1>
        <p className={styles.introLine} aria-label={level.openingLine}>
          <span aria-hidden="true">{line}</span>
          <i className={styles.introCaret} aria-hidden="true" />
        </p>

        <div className={styles.introChips}>
          <span>
            {level.device === 'phone' ? <Smartphone size={12} /> : <Monitor size={12} />}
            {level.device === 'phone' ? '手机' : '电脑'}
          </span>
          <span>{level.signals.length} 处破绽待发现</span>
          <span data-note="true" title="游戏中按 N 或点右上角笔记图标翻看线索">
            <BookOpen size={12} aria-hidden="true" />
            线索笔记
            <kbd>N</kbd>
          </span>
          <span data-seal={sealFound ? 'true' : 'false'}>
            <i aria-hidden="true" />
            {sealFound ? `暗印已得：${seal?.title}` : '本幕藏着一枚暗印'}
          </span>
        </div>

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

function ArtifactPlate({
  artifact,
  outcome,
}: {
  artifact: DebriefArtifact;
  outcome: OutcomeDef;
}) {
  const safe = outcome.kind !== 'scammed';

  if (artifact.type === 'avatar') {
    return (
      <div className={styles.artCard} data-tone={outcome.kind}>
        <img src={assetSrc(artifact.avatar)} alt="" className={styles.artAvatar} />
        <div className={styles.artMain}>
          <div className={styles.artTitle}>
            <Users size={14} />
            <span>{artifact.title}</span>
          </div>
          <div className={styles.artBigVal}>{artifact.value}</div>
        </div>
        <span className={styles.artBadge}>
          {safe ? <ShieldCheck size={20} /> : <ShieldOff size={20} />}
        </span>
      </div>
    );
  }

  if (artifact.type === 'domains') {
    return (
      <div className={styles.artCard} data-tone={outcome.kind}>
        <div className={styles.artIconBox}>
          <Lock size={18} />
        </div>
        <div className={styles.artMain}>
          <div className={styles.artSplitRow}>
            <span className={styles.domainOk}>{artifact.goodDomain}</span>
            <span className={styles.domainBad}>{artifact.badDomain}</span>
          </div>
          <div className={styles.artBigVal}>{artifact.value}</div>
        </div>
      </div>
    );
  }

  if (artifact.type === 'file') {
    return (
      <div className={styles.artCard} data-tone={outcome.kind}>
        <div className={styles.artIconBox}>
          <FileX2 size={18} />
        </div>
        <div className={styles.artMain}>
          <div className={styles.artTitle}>{artifact.title}</div>
          <div className={styles.artBigVal}>{artifact.value}</div>
        </div>
      </div>
    );
  }

  if (artifact.type === 'scan') {
    return (
      <div className={styles.artCard} data-tone={outcome.kind}>
        <div className={styles.scanThumbWrap}>
          <img src={assetSrc(artifact.thumb)} alt="" className={styles.artThumb} />
          <span className={styles.scanLine} aria-hidden="true" />
        </div>
        <div className={styles.artMain}>
          <div className={styles.artTitle}>
            <Cpu size={14} />
            <span>{artifact.title}</span>
          </div>
          <div className={styles.artBigVal}>{artifact.value}</div>
        </div>
      </div>
    );
  }

  if (artifact.type === 'sms') {
    return (
      <div className={styles.artCard} data-tone={outcome.kind}>
        <div className={styles.artIconBox}>
          <MonitorOff size={18} />
        </div>
        <div className={styles.artMain}>
          <div className={styles.artTitle}>{artifact.title}</div>
          <div className={styles.smsCodeRow}>
            <code
              className={safe ? styles.codeMasked : styles.codeExposed}
              title={safe ? '悬停查看' : undefined}
            >
              {artifact.code}
            </code>
            <span className={styles.smsState}>{artifact.state}</span>
          </div>
        </div>
      </div>
    );
  }

  if (artifact.type === 'voice') {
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
          <div className={styles.artTitle}>{artifact.title}</div>
          <div className={styles.artBigVal}>{artifact.value}</div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.artCard} data-tone={outcome.kind}>
      <div className={styles.faceThumbWrap}>
        <img src={assetSrc(artifact.thumb)} alt="" className={styles.artThumb} />
        <span className={styles.faceBracket} aria-hidden="true">
          <ScanFace size={18} />
        </span>
      </div>
      <div className={styles.artMain}>
        <div className={styles.artTitle}>
          <PhoneCall size={14} />
          <span>{artifact.title}</span>
        </div>
        <div className={styles.artBigVal}>{artifact.value}</div>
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
  const seals = useFunStore((st) => st.seals);
  const seal = getSealForLevel(level.id);
  const sealFound = Boolean(seal && seals[seal.id]);
  const score = scoreLevel({ outcomeKind: outcome.kind, notedSignals, totalSignals: level.signals.length });
  const animatedScore = useCountUp(score, { duration: 900, delay: 250 });

  useEffect(() => {
    const id = window.setTimeout(() => {
      fx.thud();
      if (outcome.kind === 'scammed') fx.glitch();
    }, 160);
    return () => window.clearTimeout(id);
  }, [outcome.kind]);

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
      <span className={styles.impact} data-kind={outcome.kind} data-strobe aria-hidden="true" />
      <article className={styles.dossier} data-kind={outcome.kind}>
        <div className={styles.glowAura} aria-hidden="true" />

        <div className={styles.dossierBar}>
          <span>
            {String(level.order).padStart(2, '0')} / {String(totalLevels).padStart(2, '0')}
          </span>
          <span className={styles.barScore}>
            得分 <b>{animatedScore}</b>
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

        <ArtifactPlate artifact={level.getArtifact(outcome)} outcome={outcome} />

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
                <span className={styles.todoText}>
                  <span className={styles.todoLabel}>{sig.label}</span>
                  <small className={styles.todoTip}>{checked ? sig.tip : `下次留意：${sig.hint}`}</small>
                </span>
              </li>
            );
          })}
        </ul>

        {seal && (
          <div className={styles.sealRow} data-found={sealFound ? 'true' : 'false'}>
            <span className={styles.sealDisc} aria-hidden="true">
              <i>{String(level.order).padStart(2, '0')}</i>
            </span>
            <div>
              <strong>{sealFound ? `暗印：${seal.title}` : '本幕暗印尚未发现'}</strong>
              <p>{sealFound ? seal.lesson : `线索：${seal.hint} 重演本幕时找找看。`}</p>
            </div>
          </div>
        )}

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
  const shown = useTypewriter(text, { speed: 40, delay: 380 });
  const total = Math.min(4200, 1500 + text.length * 40);

  useEffect(() => {
    fx.whoosh();
  }, []);

  useEffect(() => {
    const id = window.setTimeout(onDone, total);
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
  }, [onDone, total]);

  return (
    <button
      type="button"
      className={styles.transitionBtn}
      onClick={onDone}
      aria-label={`${text}（点击继续）`}
    >
      <span className={styles.letterboxTop} data-tight="true" aria-hidden="true" />
      <span className={styles.letterboxBottom} data-tight="true" aria-hidden="true" />
      <div className={styles.transitionInner}>
        <span className={styles.transitionLine} aria-hidden="true">
          {shown}
          <i className={styles.introCaret} />
        </span>
        <span className={styles.transitionBar} aria-hidden="true">
          <i style={{ animationDuration: `${total}ms` }} />
        </span>
        <span className={styles.transitionSkip} aria-hidden="true">
          点击或按回车跳过
        </span>
      </div>
    </button>
  );
}
