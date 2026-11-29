import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { AlertTriangle, BookOpen, CheckCircle2, RotateCcw, ShieldAlert } from 'lucide-react';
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
    const duration = 750;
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
      <main className={styles.container} id="main-content" tabIndex={-1}>
        <section className={styles.heroCard}>
          <div className={styles.gradeBlock}>
            <div className={styles.gradeLetter} data-grade={report.grade.letter}>
              {report.grade.letter}
            </div>
            <div className={styles.scoreMeta}>
              <div className={styles.gradeTitle}>{report.grade.title}</div>
              <div className={styles.totalScore}>
                综合防骗指数 <strong>{animatedScore}</strong> / 100
              </div>
            </div>
          </div>
          <p className={styles.commentary}>{report.commentary}</p>
        </section>

        <section className={styles.chartsGrid}>
          <div className={styles.panel}>
            <h2 className={styles.panelTitle}>7 关表现趋势</h2>
            <svg
              className={styles.barChart}
              viewBox="0 0 360 140"
              role="img"
              aria-label="七关得分柱状图"
            >
              {report.levelBreakdown.map((item, idx) => {
                const barW = 28;
                const gap = 20;
                const x = 18 + idx * (barW + gap);
                const barH = Math.max(4, (item.score / 100) * 92);
                const y = 108 - barH;
                const color =
                  item.result?.outcomeKind === 'scammed'
                    ? '#FF4D5E'
                    : item.result?.outcomeKind === 'partial'
                      ? '#FFB547'
                      : '#3DF5C8';
                return (
                  <g key={item.level.id}>
                    <rect x={x} y={16} width={barW} height={92} rx={6} fill="rgba(255,255,255,0.05)" />
                    <rect x={x} y={y} width={barW} height={barH} rx={6} fill={color} />
                    <text
                      x={x + barW / 2}
                      y={128}
                      textAnchor="middle"
                      fill="#8A90A2"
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

          <div className={styles.panel}>
            <h2 className={styles.panelTitle}>三阶段防线分布</h2>
            <div className={styles.stageBars}>
              {report.stageScores.map((s) => (
                <div key={s.stage} className={styles.stageRow}>
                  <div className={styles.stageHead}>
                    <span>{s.label}</span>
                    <span className={styles.mono}>{s.score} 分</span>
                  </div>
                  <div className={styles.track}>
                    <div
                      className={styles.fill}
                      style={{ width: `${s.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.panel}>
          <h2 className={styles.panelTitle}>逐关记录</h2>
          <div className={styles.levelList}>
            {report.levelBreakdown.map(({ level, result, score }) => {
              const kind = result?.outcomeKind ?? 'partial';
              const found = result?.foundClueIds.length ?? 0;
              return (
                <div key={level.id} className={styles.levelRow}>
                  <span className={styles.kindIcon} data-kind={kind}>
                    {kind === 'safe' && <CheckCircle2 size={18} aria-hidden="true" />}
                    {kind === 'scammed' && <ShieldAlert size={18} aria-hidden="true" />}
                    {kind === 'partial' && <AlertTriangle size={18} aria-hidden="true" />}
                  </span>
                  <div className={styles.levelInfo}>
                    <span className={styles.levelNum}>0{level.order}</span>
                    <span className={styles.levelName}>{level.title}</span>
                  </div>
                  <div className={styles.levelMetrics}>
                    <span className={styles.cluePill}>
                      破绽 {found}/{level.clues.length}
                    </span>
                    <span className={styles.scorePill}>{score} 分</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className={styles.panel}>
          <h2 className={styles.panelTitle}>针对性防骗建议</h2>
          <div className={styles.adviceList}>
            {report.adviceList.map((item) => (
              <div key={item.levelId} className={styles.adviceRow}>
                <div>
                  <div className={styles.adviceTitle}>{item.levelTitle}</div>
                  <p className={styles.adviceText}>{item.text}</p>
                </div>
                <Link className={styles.caseLink} to={`/cases/${item.caseId}`}>
                  查看案例 →
                </Link>
              </div>
            ))}
          </div>
        </section>

        <blockquote className={styles.closingQuote}>
          {FIXED_CLOSING_MESSAGE.split('\n').map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </blockquote>

        <div className={styles.footerActions}>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => {
              resetAll();
              const firstId = levels[0]?.id;
              navigate(firstId ? `/play/${firstId}` : '/');
            }}
          >
            <RotateCcw size={16} aria-hidden="true" />
            再玩一次
          </Button>
          <Button size="lg" onClick={() => navigate('/cases')}>
            <BookOpen size={17} aria-hidden="true" />
            进入案例库
          </Button>
        </div>
      </main>
    </div>
  );
}
