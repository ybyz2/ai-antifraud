import { useCallback, useEffect, useRef } from 'react';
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
import { useCountUp, useMagnetic, useTypewriterState } from '../../ui/hooks';
import { fx, unlockAudio } from '../audio/sfx';
import { useFunStore } from '../fun/store';
import { getSealForLevel } from '../fun/achievements';
import { scoreLevel } from '../progress/scoring';
import { resolveAssetUrl } from '../utils/assets';
import styles from './LevelStages.module.css';

function formatElapsed(ms: number): string {
  const totalSec = Math.max(1, Math.round(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface TypewriterLine {
  shown: string;
  rest: string;
  end: number;
}

/**
 * 按预置行数组打字：每行是独立的块级节点，换行位置由数据写死，
 * 不随吐字进度重新折行。未出现的文字用 visibility:hidden 占位，行高始终稳定。
 */
function useTypewriterLines(lines: readonly string[], opts: { speed?: number; delay?: number } = {}) {
  const { count, done, finish } = useTypewriterState(lines.join(''), opts);
  const { segments } = lines.reduce<{ segments: TypewriterLine[]; offset: number }>(
    (acc, line) => {
      const chars = Array.from(line);
      const visible = Math.max(0, Math.min(chars.length, count - acc.offset));
      const end = acc.offset + chars.length;
      acc.segments.push({
        shown: chars.slice(0, visible).join(''),
        rest: chars.slice(visible).join(''),
        end,
      });
      return { segments: acc.segments, offset: end };
    },
    { segments: [], offset: 0 }
  );
  const caretLine = done ? -1 : segments.findIndex((segment) => count <= segment.end);
  return { segments, caretLine, done, finish };
}

interface LevelIntroProps {
  level: LevelDefinition;
  onStart: () => void;
}

export function LevelIntro({ level, onStart }: LevelIntroProps) {
  const magnetRef = useMagnetic<HTMLSpanElement>(0.26);
  const openingLines = level.openingLines ?? [level.openingLine];
  const { segments, caretLine, done, finish } = useTypewriterLines(openingLines, { speed: 34, delay: 460 });
  const [hh, mm] = level.sceneTime.split(':');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing || e.keyCode === 229) return;
      if (useFunStore.getState().vaultOpen) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        unlockAudio();
        if (!done) {
          fx.tick();
          finish();
          return;
        }
        onStart();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [done, finish, onStart]);

  return (
    <section className={styles.introWrap}>
      <span className={styles.introGhostNum} aria-hidden="true">
        {String(level.order).padStart(2, '0')}
      </span>

      <div className={styles.introInner}>
        <div className={styles.introMeta}>
          <span className={styles.metaNum}>{String(level.order).padStart(2, '0')}</span>
          <i className={styles.metaRule} aria-hidden="true" />
          <div className={styles.sceneClock} aria-label={`场景时间 ${level.sceneTime}`}>
            <span>{hh}</span>
            <i>:</i>
            <span>{mm}</span>
          </div>
        </div>

        <h1 className={styles.introTitle} aria-label={level.title}>
          {Array.from(level.title).map((ch, i) => (
            <span key={i} aria-hidden="true" style={{ animationDelay: `${120 + i * 45}ms` }}>
              {ch}
            </span>
          ))}
        </h1>
        <p
          className={styles.introLine}
          aria-label={level.openingLine}
          onClick={() => {
            if (!done) {
              fx.tick();
              finish();
            }
          }}
        >
          {segments.map((segment, i) => (
            <span key={i} className={styles.typeLine} data-type-line={i} aria-hidden="true">
              <span>{segment.shown}</span>
              {!done && caretLine === i && (
                <span className={styles.introCaret} aria-hidden="true">
                  {'\u2060'}
                </span>
              )}
              {segment.rest && (
                <span className={styles.typeGhost} aria-hidden="true">
                  {segment.rest}
                </span>
              )}
            </span>
          ))}
        </p>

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
        <img src={resolveAssetUrl(artifact.avatar)} alt="" decoding="async" className={styles.artAvatar} />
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
          <img src={resolveAssetUrl(artifact.thumb)} alt="" decoding="async" className={styles.artThumb} />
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
        <img src={resolveAssetUrl(artifact.thumb)} alt="" decoding="async" className={styles.artThumb} />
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
      if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing || e.keyCode === 229) return;
      if (useFunStore.getState().vaultOpen) return;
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
  /** 预先写死的分行文本（每项一行），逐幕单独配置 */
  lines?: readonly string[];
  onDone: () => void;
}

const TRANSITION_HOLD_MS = 2800;

export function TransitionCurtain({ text, lines, onDone }: TransitionCurtainProps) {
  const { segments, caretLine, done, finish } = useTypewriterLines(lines ?? [text], { speed: 34, delay: 220 });
  const doneCalledRef = useRef(false);

  const complete = useCallback(() => {
    if (doneCalledRef.current) return;
    doneCalledRef.current = true;
    onDone();
  }, [onDone]);

  const handleAdvance = useCallback(() => {
    if (!done) {
      fx.tick();
      finish();
      return;
    }
    complete();
  }, [done, finish, complete]);

  useEffect(() => {
    fx.whoosh();
  }, []);

  useEffect(() => {
    if (!done) return;
    const id = window.setTimeout(complete, TRANSITION_HOLD_MS);
    return () => window.clearTimeout(id);
  }, [done, complete]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing || e.keyCode === 229) return;
      if (useFunStore.getState().vaultOpen) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleAdvance();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleAdvance]);

  return (
    <button
      type="button"
      className={styles.transitionBtn}
      onClick={handleAdvance}
      aria-label={done ? `${text}（点击继续）` : `${text}（点击显示全文）`}
    >
      <div className={styles.transitionInner}>
        <span className={styles.transitionLine} aria-hidden="true">
          {segments.map((segment, i) => (
            <span key={i} className={styles.typeLine} data-type-line={i}>
              <span>{segment.shown}</span>
              {!done && caretLine === i && <span className={styles.introCaret}>{'\u2060'}</span>}
              {segment.rest && <span className={styles.typeGhost}>{segment.rest}</span>}
            </span>
          ))}
        </span>
        <span className={styles.transitionBar} data-phase={done ? 'hold' : 'typing'} aria-hidden="true">
          <i key={done ? 'hold' : 'typing'} style={done ? { animationDuration: `${TRANSITION_HOLD_MS}ms` } : undefined} />
        </span>
        <span className={styles.transitionSkip} aria-hidden="true">
          {done ? '点击或按空格继续' : '点击或按空格显示全文'}
        </span>
      </div>
    </button>
  );
}
