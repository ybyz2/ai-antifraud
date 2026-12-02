import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, Download, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { getAllLevels } from '../../core/levels/registry';
import { areAllLevelsCompleted, useProgressStore } from '../../core/progress/store';
import { evaluateProgress, FIXED_CLOSING_MESSAGE, type EvaluationReport } from '../../core/progress/grading';
import { fx, sfx, unlockAudio } from '../../core/audio/sfx';
import { fun, useFunStore } from '../../core/fun/store';
import { ACHIEVEMENTS, SEALS } from '../../core/fun/achievements';
import { useTimers } from '../../core/hooks/useTimers';
import { Confetti, type ConfettiHandle } from '../../ui/Confetti';
import { useTapEgg } from '../../ui/useTapEgg';
import { Button } from '../../ui/Button';
import { SoundToggle } from '../../ui/SoundToggle';
import { useCountUp, useMagnetic } from '../../ui/hooks';
import { useIrisNavigate } from '../../ui/transition';
import styles from './ResultPage.module.css';

function OpticRadar({
  stages,
}: {
  stages: Array<{ stage: 1 | 2 | 3; name: string; score: number }>;
}) {
  const fillId = useId();
  const cx = 140;
  const cy = 128;
  const maxR = 80;
  const angles = [-90, 30, 150].map((deg) => (deg * Math.PI) / 180);

  const pt = (idx: number, ratio: number) => ({
    x: cx + Math.cos(angles[idx]) * maxR * ratio,
    y: cy + Math.sin(angles[idx]) * maxR * ratio,
  });

  const rings = [0.33, 0.66, 1];
  const poly = stages
    .map((s, i) => {
      const p = pt(i, Math.max(0.12, s.score / 100));
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const labelPos = [
    { x: cx, y: 20, anchor: 'middle' as const },
    { x: 242, y: 192, anchor: 'middle' as const },
    { x: 38, y: 192, anchor: 'middle' as const },
  ];

  return (
    <svg viewBox="0 0 280 236" className={styles.radarSvg} role="img" aria-label="三维度能力雷达图">
      <defs>
        <linearGradient id={fillId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d8b986" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#ff5233" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {rings.map((r) => (
        <polygon
          key={r}
          points={[0, 1, 2]
            .map((i) => {
              const p = pt(i, r);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(' ')}
          className={styles.radarRing}
        />
      ))}

      {[0, 1, 2].map((i) => {
        const outer = pt(i, 1);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={outer.x}
            y2={outer.y}
            className={styles.radarAxis}
          />
        );
      })}

      <polygon points={poly} fill={`url(#${fillId})`} className={styles.radarPoly} />

      {stages.map((s, i) => {
        const p = pt(i, Math.max(0.12, s.score / 100));
        const lp = labelPos[i];
        return (
          <g key={s.stage}>
            <circle cx={p.x} cy={p.y} r="4" className={styles.radarDot} />
            <text x={lp.x} y={lp.y} textAnchor={lp.anchor} className={styles.radarName}>
              {s.name}
            </text>
            <text x={lp.x} y={lp.y + 16} textAnchor={lp.anchor} className={styles.radarVal}>
              {s.score}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function downloadCertificate(report: EvaluationReport) {
  const w = 1200;
  const h = 680;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#0a0a0b';
  ctx.fillRect(0, 0, w, h);

  const g1 = ctx.createRadialGradient(220, 140, 20, 220, 140, 520);
  g1.addColorStop(0, 'rgba(216, 185, 134, 0.14)');
  g1.addColorStop(1, 'transparent');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, w, h);

  const g2 = ctx.createRadialGradient(1020, 580, 20, 1020, 580, 440);
  g2.addColorStop(0, 'rgba(255, 82, 51, 0.12)');
  g2.addColorStop(1, 'transparent');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(239, 234, 225, 0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  ctx.fillStyle = '#ff5233';
  ctx.beginPath();
  ctx.arc(82, 86, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#efeae1';
  ctx.font = '700 22px "Noto Serif SC", Georgia, serif';
  ctx.fillText('AI 幻局', 100, 94);

  ctx.fillStyle = '#6d6963';
  ctx.font = '400 13px "JetBrains Mono", monospace';
  const stamp = new Date().toISOString().slice(0, 10);
  ctx.fillText(`REPORT  ${stamp}`, w - 230, 92);

  ctx.fillStyle = '#efeae1';
  ctx.font = 'italic 400 220px "Instrument Serif", Georgia, serif';
  ctx.fillText(report.grade.letter, 78, 345);

  ctx.fillStyle = '#d8b986';
  ctx.font = '700 44px "Noto Serif SC", Georgia, serif';
  ctx.fillText(report.grade.title, 286, 255);

  ctx.fillStyle = '#a8a39a';
  ctx.font = '400 24px "JetBrains Mono", monospace';
  ctx.fillText(`${report.totalScore} / 100`, 288, 304);

  ctx.fillStyle = '#6d6963';
  ctx.font = '400 15px "JetBrains Mono", monospace';
  ctx.fillText(`识破 ${report.sharpCount}  /  中招 ${report.scammedCount}`, 288, 344);
  const sealsFound = Object.keys(useFunStore.getState().seals).length;
  ctx.fillStyle = sealsFound >= 7 ? '#ff6a4d' : '#6d6963';
  ctx.fillText(`暗印 ${sealsFound} / 7`, 288, 374);

  report.stageScores.forEach((s, idx) => {
    const y = 210 + idx * 66;
    ctx.fillStyle = '#a8a39a';
    ctx.font = '400 16px "Inter", sans-serif';
    ctx.fillText(s.name, 760, y);

    ctx.fillStyle = '#efeae1';
    ctx.font = '600 16px "JetBrains Mono", monospace';
    ctx.fillText(String(s.score), 1080, y);

    ctx.fillStyle = 'rgba(239, 234, 225, 0.1)';
    ctx.fillRect(760, y + 14, 352, 4);
    ctx.fillStyle = s.score >= 80 ? '#7fe0b0' : s.score >= 60 ? '#f3b75e' : '#ff5233';
    ctx.fillRect(760, y + 14, (352 * s.score) / 100, 4);
  });

  const startX = 80;
  const gap = 14;
  const cardW = (w - 160 - gap * 6) / 7;
  report.levelBreakdown.forEach(({ level, result }, idx) => {
    const x = startX + idx * (cardW + gap);
    const y = 456;
    ctx.fillStyle = 'rgba(239, 234, 225, 0.04)';
    ctx.fillRect(x, y, cardW, 118);
    ctx.strokeStyle = 'rgba(239, 234, 225, 0.12)';
    ctx.strokeRect(x, y, cardW, 118);

    const tone =
      result?.outcomeKind === 'sharp'
        ? '#7fe0b0'
        : result?.outcomeKind === 'cautious'
          ? '#f3b75e'
          : result?.outcomeKind === 'scammed'
            ? '#ff5233'
            : '#3b3936';
    ctx.fillStyle = tone;
    ctx.fillRect(x, y, cardW, 3);

    ctx.fillStyle = '#6d6963';
    ctx.font = 'italic 400 22px "Instrument Serif", Georgia, serif';
    ctx.fillText(String(level.order).padStart(2, '0'), x + 12, y + 34);

    ctx.fillStyle = tone;
    ctx.font = '600 13px "Inter", sans-serif';
    const label = result ? level.outcomes[result.outcomeId]?.stamp ?? '完成' : '未演';
    ctx.fillText(label, x + 12, y + 66);

    ctx.fillStyle = '#efeae1';
    ctx.font = '400 12px "Inter", sans-serif';
    ctx.fillText(level.title.slice(0, 7), x + 12, y + 96);
  });

  ctx.fillStyle = '#6d6963';
  ctx.font = '400 13px "JetBrains Mono", monospace';
  ctx.fillText('AI ILLUSION  本游戏借助AI制作', 80, 616);

  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = `ai-huanju-${report.grade.letter}-${report.totalScore}.png`;
  a.click();
}

export function ResultPage() {
  const go = useIrisNavigate();
  const levels = getAllLevels();
  const results = useProgressStore((s) => s.results);
  const override = useProgressStore((s) => s.casesUnlockedOverride);
  const resetAll = useProgressStore((s) => s.resetAll);
  const magnetRef = useMagnetic<HTMLSpanElement>(0.26);
  const foilRef = useRef<HTMLDivElement | null>(null);
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const { schedule, cancel } = useTimers();
  const confettiRef = useRef<ConfettiHandle | null>(null);
  const seals = useFunStore((st) => st.seals);
  const unlockedAch = useFunStore((st) => st.unlocked);
  const setVaultOpen = useFunStore((st) => st.setVaultOpen);
  const sealCount = SEALS.filter((x) => seals[x.id]).length;
  const achCount = ACHIEVEMENTS.filter((a) => unlockedAch[a.id]).length;
  const allSeals = sealCount === SEALS.length;

  const report = useMemo(() => evaluateProgress(levels, results), [levels, results]);
  const unlocked = areAllLevelsCompleted(levels, results, override);
  const animatedScore = useCountUp(report.totalScore, { duration: 1000 });
  const celebrate = unlocked && (report.grade.letter === 'S' || report.grade.letter === 'A');

  useEffect(() => {
    const id = window.setTimeout(() => fx.thud(), 380);
    return () => window.clearTimeout(id);
  }, []);

  const gradeTap = useTapEgg({
    threshold: 5,
    onTap: () => {
      const el = foilRef.current?.querySelector('[data-grade-letter]');
      const r = el?.getBoundingClientRect();
      confettiRef.current?.burst(r ? r.left + r.width / 2 : undefined, r ? r.top + r.height / 2 : undefined, 36);
    },
    onTrigger: () => {
      fun.whisper(report.grade.letter === 'S' ? '已经是 S 了，再点也不会变成 SS。' : '评级不会因为多点几下变高，但重演一幕可以。');
    },
  });
  const cautiousCount = report.levelBreakdown.filter(
    (item) => item.result?.outcomeKind === 'cautious'
  ).length;

  const handleFoilMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = foilRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${((0.5 - py) * 7).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${((px - 0.5) * 9).toFixed(2)}deg`);
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  };

  const handleFoilLeave = () => {
    const el = foilRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  const handleExport = () => {
    unlockAudio();
    sfx.pop();
    downloadCertificate(report);
    setSaved(true);
    schedule(() => setSaved(false), 2200, 'export-saved');
  };

  return (
    <div className={styles.page}>
      <div className={styles.glow} aria-hidden="true" />
      <Confetti ref={confettiRef} auto={celebrate} />

      <header className={styles.topBar}>
        <button type="button" className={styles.brand} onClick={(e) => go('/', e, 'fade')}>
          <span className={styles.brandDot} aria-hidden="true" />
          <span>AI 幻局</span>
        </button>

        <div className={styles.topRight}>
          <Button variant="secondary" size="sm" onClick={handleExport}>
            {saved ? <Check size={13} /> : <Download size={13} />}
            <span>{saved ? '已导出' : '保存凭证'}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              unlockAudio();
              if (!confirmReset) {
                fx.tick();
                setConfirmReset(true);
                schedule(() => setConfirmReset(false), 2600, 'result-reset');
                return;
              }
              cancel('result-reset');
              resetAll();
              if (levels[0]) go(`/play/${levels[0].id}`, e);
            }}
          >
            <RotateCcw size={13} />
            <span>{confirmReset ? '确认清空进度？' : '重来'}</span>
          </Button>
          <SoundToggle className={styles.soundBtn} />
        </div>
      </header>

      <main className={styles.main} id="main-content" tabIndex={-1}>
        {/* ── 1. Grade Plaque & Optic Radar ── */}
        <section className={styles.heroGrid}>
          <div
            ref={foilRef}
            className={styles.foilCard}
            data-grade={report.grade.letter}
            onPointerMove={handleFoilMove}
            onPointerLeave={handleFoilLeave}
          >
            <div className={styles.foilSheen} aria-hidden="true" />

            <div className={styles.gradeLockup}>
              <button
                type="button"
                className={styles.gradeLetter}
                data-grade-letter
                onClick={gradeTap}
                aria-label={`评级 ${report.grade.letter}`}
              >
                {report.grade.letter}
              </button>
              <div className={styles.gradeMeta}>
                <h1 className={styles.gradeTitle}>{report.grade.title}</h1>
                <div className={styles.gradeScore}>
                  <strong>{animatedScore}</strong>
                  <span>/ 100</span>
                </div>
              </div>
            </div>

            <div className={styles.tallyRow}>
              <span className={styles.tally} data-tone="sharp">
                <i /> 识破 {report.sharpCount}
              </span>
              <span className={styles.tally} data-tone="cautious">
                <i /> 避险 {cautiousCount}
              </span>
              <span className={styles.tally} data-tone="scammed">
                <i /> 中招 {report.scammedCount}
              </span>
            </div>

            <p className={styles.commentary}>{report.commentary}</p>
          </div>

          <div className={styles.radarCard}>
            <OpticRadar stages={report.stageScores} />
          </div>
        </section>

        {/* ── 2. Pure Typographic 7-Act Ledger (No thumbnails) ── */}
        <section className={styles.ledgerSection} aria-label="七幕记录">
          <div className={styles.ledger}>
            {report.levelBreakdown.map(({ level, result, score }, idx) => {
              const kind = result?.outcomeKind ?? 'idle';
              const stamp = result ? level.outcomes[result.outcomeId]?.stamp ?? '完成' : '未演';
              return (
                <button
                  key={level.id}
                  type="button"
                  className={styles.row}
                  data-kind={kind}
                  style={{ ['--i' as string]: idx }}
                  data-cursor-label="重演"
                  onClick={(e) => {
                    unlockAudio();
                    go(`/play/${level.id}`, e);
                  }}
                >
                  <span className={styles.rowNo}>{String(level.order).padStart(2, '0')}</span>
                  <span className={styles.rowTitle}>{level.title}</span>
                  <span className={styles.rowBar} aria-hidden="true">
                    <i style={{ width: `${score}%` }} data-kind={kind} />
                  </span>
                  <span className={styles.rowStamp} data-kind={kind}>
                    {stamp}
                  </span>
                  <span className={styles.rowScore}>{score}</span>
                  <RotateCcw size={13} className={styles.rowIcon} aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </section>

        {/* ── 2.5 Seals shelf & achievements ── */}
        <section className={styles.shelf} aria-label="暗印与成就">
          <div className={styles.shelfHead}>
            <h2>七枚暗印</h2>
            <span>
              {sealCount}/{SEALS.length}
            </span>
            <button
              type="button"
              className={styles.shelfVault}
              onClick={() => {
                unlockAudio();
                setVaultOpen(true);
              }}
            >
              <Trophy size={13} />
              <span>
                成就 {achCount}/{ACHIEVEMENTS.length}
              </span>
              <ArrowRight size={13} />
            </button>
          </div>
          <ol className={styles.sealShelf}>
            {SEALS.map((sd, i) => {
              const found = Boolean(seals[sd.id]);
              return (
                <li key={sd.id} data-found={found ? 'true' : 'false'} style={{ animationDelay: `${i * 80}ms` }}>
                  <span className={styles.shelfDisc} title={found ? sd.lesson : sd.hint}>
                    <i>{String(sd.order).padStart(2, '0')}</i>
                  </span>
                  <small>{found ? sd.title : '？？？'}</small>
                </li>
              );
            })}
          </ol>
          {allSeals ? (
            <div className={styles.secretEnding}>
              <Sparkles size={16} />
              <div>
                <strong>隐藏结语</strong>
                <p>
                  你找齐了七枚暗印。可现实里的骗局不会给你留暗印，它只会给你制造紧迫感。真正能护住你的那一枚印，叫作：不急着转账，先换个渠道核实。
                </p>
              </div>
            </div>
          ) : (
            <p className={styles.shelfHint}>每一幕都藏着一枚暗印。重演关卡，翻翻那些看起来只是装饰的地方。</p>
          )}
        </section>

        {/* ── 3. Closing Dedication & Archive Entry ── */}
        <section className={styles.closingBlock}>
          <span className={styles.closingRule} aria-hidden="true" />
          <blockquote className={styles.closingQuote}>{FIXED_CLOSING_MESSAGE}</blockquote>
          <span ref={magnetRef} className={styles.magnetWrap}>
            <Button size="lg" disabled={!unlocked} onClick={(e) => go('/cases', e)}>
              <BookOpen size={15} />
              <span>{unlocked ? '查阅真实档案' : '通关后解锁档案'}</span>
              <ArrowRight size={15} />
            </Button>
          </span>
        </section>
      </main>
    </div>
  );
}
