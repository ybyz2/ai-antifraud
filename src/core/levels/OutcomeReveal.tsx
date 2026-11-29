import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import type { OutcomeDef } from './types';
import { GlitchText } from '../../ui/VisualEffects';
import { Button } from '../../ui/Button';
import styles from './LevelStages.module.css';

interface OutcomeRevealProps {
  outcome: OutcomeDef;
  onNext: () => void;
}

export function OutcomeReveal({ outcome, onNext }: OutcomeRevealProps) {
  const isScammed = outcome.kind === 'scammed';
  const isSafe = outcome.kind === 'safe';

  return (
    <motion.section
      className={styles.stageCenter}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.24 }}
    >
      <div className={styles.outcomeFrame} data-kind={outcome.kind}>
        {outcome.loss && <div className={styles.lossFigure}>{outcome.loss}</div>}

        <h1 className={styles.outcomeTitle}>
          {isScammed ? (
            <GlitchText text={outcome.title} tone="scam" />
          ) : isSafe ? (
            <span className={styles.safeText}>{outcome.title}</span>
          ) : (
            <span className={styles.partialText}>{outcome.title}</span>
          )}
        </h1>

        <p className={styles.outcomeDetail}>{outcome.detail}</p>

        <Button size="lg" onClick={onNext} autoFocus>
          <span>看破绽</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>
    </motion.section>
  );
}
