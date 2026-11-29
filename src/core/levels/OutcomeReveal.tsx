import { motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { OutcomeDef } from './types';
import { GlitchText } from '../../ui/VisualEffects';
import { Button } from '../../ui/Button';
import styles from './LevelStages.module.css';

interface OutcomeRevealProps {
  outcome: OutcomeDef;
  onNext: () => void;
}

export function OutcomeReveal({ outcome, onNext }: OutcomeRevealProps) {
  const isSafe = outcome.kind === 'safe';
  const isScammed = outcome.kind === 'scammed';

  return (
    <motion.section
      className={styles.stageCenter}
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.28 }}
    >
      <div
        className={styles.outcomeCard}
        data-kind={outcome.kind}
      >
        <div className={styles.outcomeIcon}>
          {isSafe && <CheckCircle2 size={44} aria-hidden="true" />}
          {isScammed && <ShieldAlert size={44} aria-hidden="true" />}
          {outcome.kind === 'partial' && <AlertTriangle size={44} aria-hidden="true" />}
        </div>

        <div className={styles.outcomeTitle}>
          {isScammed ? (
            <GlitchText text={outcome.title} tone="scam" />
          ) : isSafe ? (
            <GlitchText text={outcome.title} tone="truth" />
          ) : (
            <span>{outcome.title}</span>
          )}
        </div>

        {outcome.loss && <div className={styles.lossBadge}>{outcome.loss}</div>}

        <p className={styles.outcomeDetail}>{outcome.detail}</p>

        <Button size="lg" onClick={onNext} autoFocus>
          查看破绽复盘
        </Button>
      </div>
    </motion.section>
  );
}
