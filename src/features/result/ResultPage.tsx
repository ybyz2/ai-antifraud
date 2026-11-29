import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { ArrowRight, Check, Minus, X } from 'lucide-react';
import { getAllLevels } from '../../core/levels/registry';
import { evaluateProgress, FIXED_CLOSING_MESSAGE } from '../../core/progress/grading';
import { areAllLevelsCompleted, useProgressStore } from '../../core/progress/store';
import { Button } from '../../ui/Button';
import styles from './ResultPage.module.css';

export function ResultPage() {
  const navigate = useNavigate();
  const levels = getAllLevels();
  const results = useProgressStore((s) => s.results);
  const casesUnlockedOverride = useProgressStore((s) => s.casesUnlockedOverride);
  const resetAll = useProgressStore((s) => s.resetAll);

  const unlocked = areAllLevelsCompleted(levels, results, casesUnlockedOverride);
  const report = evaluateProgress(levels, results);
  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [animatedScore, setAnimatedScore] = useState(() =>
    reduceMotion ? report.totalScore : 0
  );

  useEffect(() => {
    if (reduceMotion) return;
    let frame = 0;
    const start = performance.now();
    const duration = 700;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setAnimatedScore(Math.round(report.totalScore * progress));
      if (progress < 1) frame = window.requestAnimationFrame(step);
    };
    frame = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frame);
  }, [report.totalScore, reduceMotion]);

  if (!unlocked) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className={styles.page}>
      <header className={styles.topBar}>
        <Link to="/" className={styles.brandLink}>
          AI 幻局
        </Link>
        <Link to="/cases" className={styles.topAction}>
          案例库
        </Link>
      </header>

      <main className={styles.container} id="main-content" tabIndex={-1}>
        <section className={styles.heroSplit}>
          <div className={styles.gradeCluster}>
            <div className={styles.gradeLetter} data-grade={report.grade.letter}>
              {report.grade.letter}
            </div>
            <div className={styles.gradeMeta}>
              <h1 className={styles.gradeTitle}>{report.grade.title}</h1>
              <div className={styles.scoreLine}>
                <strong>{animatedScore}</strong>
                <span>/ 100</span>
              </div>
            </div>
          </div>

          <p className={styles.commentary}>{report.commentary}</p>
        </section>

        <section className={styles.chartsSplit}>
          <div className={styles.chartCol}>
            <svg
              className={styles.barChart}
              viewBox="0 0 360 132"
              role="img"
              aria-label="七关得分柱状图"
            >
              <line x1="0" y1="104" x2="360" y2="104" stroke="rgba(240,236,227,0.14)" />
              {report.levelBreakdown.map((item, idx) => {
                const barW = 24;
                const gap = 24;
                const x = 18 + idx * (barW + gap);
                const barH = Math.max(3, (item.score / 100) * 86);
                const y = 104 - barH;
                const color =
                  item.result?.outcomeKind === 'scammed'
                    ? '#DC3B2A'
                    : item.result?.outcomeKind === 'partial'
                      ? '#D99B38'
                      : '#F0ECE3';
                return (
                  <g key={item.level.id}>
                    <rect x={x} y={y} width={barW} height={barH} fill={color} />
                    <text
                      x={x + barW / 2}
                      y={124}
                      textAnchor="middle"
                      fill="#9A9489"
                      fontSize="11"
                      fontFamily="var(--font-mono)"
                    >
                      0{item.level.order}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className={styles.stageCol}>
            {report.stageScores.map((s) => (
              <div key={s.stage} className={styles.stageRow}>
                <div className={styles.stageHead}>
                  <span>{s.label}</span>
                  <span className={styles.mono}>{s.score}</span>
                </div>
                <div className={styles.track}>
                  <div className={styles.fill} style={{ width: `${s.score}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.tableSection}>
          <ol className={styles.levelList}>
            {report.levelBreakdown.map(({ level, result, score }) => {
              const kind = result?.outcomeKind ?? 'partial';
              const found = result?.foundClueIds.length ?? 0;
              return (
                <li key={level.id} className={styles.levelRow}>
                  <span className={styles.levelNum}>0{level.order}</span>
                  <span className={styles.levelName}>{level.title}</span>
                  <span className={styles.kindMark} data-kind={kind} aria-label={kind}>
                    {kind === 'safe' && <Check size={15} aria-hidden="true" />}
                    {kind === 'scammed' && <X size={15} aria-hidden="true" />}
                    {kind === 'partial' && <Minus size={15} aria-hidden="true" />}
                  </span>
                  <span className={styles.clueCol}>
                    {found}/{level.clues.length}
                  </span>
                  <span className={styles.scoreCol}>{score}</span>
                </li>
              );
            })}
          </ol>
        </section>

        <section className={styles.adviceSection}>
          {report.adviceList.map((item) => (
            <div key={item.levelId} className={styles.adviceRow}>
              <div className={styles.adviceTitle}>{item.levelTitle}</div>
              <p className={styles.adviceText}>{item.text}</p>
              <Link className={styles.caseLink} to={`/cases/${item.caseId}`}>
                案例 →
              </Link>
            </div>
          ))}
        </section>

        <blockquote className={styles.closingQuote}>
          {FIXED_CLOSING_MESSAGE.split('\n').map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </blockquote>

        <div className={styles.footerActions}>
          <Button
            variant="ghost"
            onClick={() => {
              resetAll();
              const firstId = levels[0]?.id;
              navigate(firstId ? `/play/${firstId}` : '/');
            }}
          >
            再玩一次
          </Button>
          <Button size="lg" onClick={() => navigate('/cases')}>
            <span>案例库</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </div>
      </main>
    </div>
  );
}
