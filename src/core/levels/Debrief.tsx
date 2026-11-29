import { useEffect } from 'react';
import { ArrowRight, Check, Minus } from 'lucide-react';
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
          <div className={styles.debriefTitleGroup}>
            <span className={styles.debriefOrder}>{String(level.order).padStart(2, '0')}</span>
            <h1 className={styles.debriefHeading}>{outcome.title}</h1>
          </div>
          <div className={styles.debriefFraction} aria-label={`找到 ${foundSet.size} 个破绽，共 ${level.clues.length} 个`}>
            <strong>{foundSet.size}</strong>
            <span>/ {level.clues.length}</span>
          </div>
        </header>

        <div className={styles.debriefGrid}>
          <ol className={styles.clueList}>
            {level.clues.map((clue) => {
              const hit = foundSet.has(clue.id);
              return (
                <li
                  key={clue.id}
                  className={styles.clueRow}
                  data-hit={hit ? 'true' : 'false'}
                >
                  <span className={styles.clueMark} aria-label={hit ? '已发现' : '未发现'}>
                    {hit ? <Check size={15} aria-hidden="true" /> : <Minus size={15} aria-hidden="true" />}
                  </span>
                  <div className={styles.clueBody}>
                    <div className={styles.clueRowTitle}>{clue.title}</div>
                    <div className={styles.clueRowDetail}>{clue.detail}</div>
                  </div>
                </li>
              );
            })}
          </ol>

          <aside className={styles.debriefAside}>
            <p className={styles.takeawayQuote}>{level.takeaway}</p>
            <div className={styles.realCaseBlock}>
              <p className={styles.realCaseText}>{level.realCase.text}</p>
              <div className={styles.realCaseSource}>{level.realCase.source}</div>
            </div>
          </aside>
        </div>

        <footer className={styles.debriefActions}>
          <Button variant="ghost" onClick={onReplay}>
            重玩本关
          </Button>
          <Button size="lg" onClick={onContinue} autoFocus>
            <span>{nextLevel ? '下一关' : '看结果'}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </footer>
      </div>
    </section>
  );
}
