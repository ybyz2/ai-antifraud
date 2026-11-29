import { useEffect } from 'react';
import { Check, RotateCcw, ArrowRight, X, Newspaper, Sparkles } from 'lucide-react';
import type { LevelDefinition, OutcomeDef } from './types';
import { preloadMediaUrls } from '../audio/audioManager';
import { Button } from '../../ui/Button';
import styles from './LevelStages.module.css';

interface DebriefProps {
  level: LevelDefinition;
  nextLevel?: LevelDefinition;
  outcome: OutcomeDef;
  foundClueIds: string[];
  onReplay: () => void;
  onContinue: () => void;
}

export function Debrief({
  level,
  nextLevel,
  outcome,
  foundClueIds,
  onReplay,
  onContinue,
}: DebriefProps) {
  useEffect(() => {
    if (nextLevel?.preload?.length) {
      preloadMediaUrls(nextLevel.preload);
    }
  }, [nextLevel]);

  const foundSet = new Set(foundClueIds);

  return (
    <section className={styles.debriefWrap}>
      <div className={styles.debriefContainer}>
        <header className={styles.debriefHeader}>
          <div>
            <span className={styles.debriefKicker}>第 {level.order} 关复盘 · {level.title}</span>
            <h1 className={styles.debriefHeading}>{outcome.title}</h1>
          </div>
          <div className={styles.debriefStat}>
            找到破绽 <strong>{foundSet.size}</strong> / {level.clues.length}
          </div>
        </header>

        <div className={styles.clueGrid}>
          {level.clues.map((clue) => {
            const hit = foundSet.has(clue.id);
            return (
              <div
                key={clue.id}
                className={styles.clueRow}
                data-hit={hit ? 'true' : 'false'}
              >
                <span className={styles.clueBadge} aria-label={hit ? '已发现' : '未发现'}>
                  {hit ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
                </span>
                <div>
                  <div className={styles.clueRowTitle}>{clue.title}</div>
                  <div className={styles.clueRowDetail}>{clue.detail}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className={styles.insightGrid}>
          <article className={styles.insightBox}>
            <div className={styles.insightLabel}>
              <Newspaper size={15} aria-hidden="true" />
              <span>真实案例映射</span>
            </div>
            <p className={styles.insightText}>{level.realCase.text}</p>
            <div className={styles.insightSource}>来源：{level.realCase.source}</div>
          </article>

          <article className={styles.insightBox}>
            <div className={styles.insightLabel}>
              <Sparkles size={15} aria-hidden="true" />
              <span>防骗核心直觉</span>
            </div>
            <p className={styles.insightText}>{level.takeaway}</p>
          </article>
        </div>

        <footer className={styles.debriefActions}>
          <Button variant="secondary" onClick={onReplay}>
            <RotateCcw size={15} aria-hidden="true" />
            重玩本关
          </Button>
          <Button size="lg" onClick={onContinue} autoFocus>
            {nextLevel ? '继续下一关' : '查看能力结算'}
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </footer>
      </div>
    </section>
  );
}
