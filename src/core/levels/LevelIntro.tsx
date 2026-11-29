import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import type { LevelDefinition } from './types';
import { Button } from '../../ui/Button';
import styles from './LevelStages.module.css';

interface LevelIntroProps {
  level: LevelDefinition;
  onStart: () => void;
}

export function LevelIntro({ level, onStart }: LevelIntroProps) {
  const num = String(level.order).padStart(2, '0');

  return (
    <motion.section
      className={styles.stageCenter}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className={styles.introCard}>
        <div className={styles.levelNumber}>{num}</div>
        <h1 className={styles.introTitle}>{level.title}</h1>
        <p className={styles.introSentence}>{level.intro}</p>
        <Button size="lg" onClick={onStart} autoFocus>
          开始应对
          <ArrowRight size={17} aria-hidden="true" />
        </Button>
      </div>
    </motion.section>
  );
}
