import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, Lightbulb, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import type { CoachTone, SignalDef } from './types';
import styles from './ClueLayer.module.css';

export interface ClueCard {
  key: string;
  kind: 'clue' | 'coach';
  tone: CoachTone;
  title: string;
  text: string;
  index?: number;
  total?: number;
}

const CARD_MS = { clue: 6200, coach: 5600 } as const;

function CardTimer({ card, onDone }: { card: ClueCard; onDone: (key: string) => void }) {
  useEffect(() => {
    const id = window.setTimeout(() => onDone(card.key), CARD_MS[card.kind]);
    return () => window.clearTimeout(id);
  }, [card, onDone]);
  return null;
}

/** 关卡内即时教学：发现线索时的讲解卡，以及错过线索时的情境提醒 */
export function ClueLayer({ cards, onDismiss, placement = 'left' }: { cards: ClueCard[]; onDismiss: (key: string) => void; placement?: 'left' | 'right' }) {
  return (
    <div className={styles.layer} data-placement={placement} aria-live="polite">
      <AnimatePresence initial={false}>
        {cards.slice(-2).map((card) => (
          <motion.div
            key={card.key}
            layout
            className={styles.card}
            data-kind={card.kind}
            data-tone={card.tone}
            initial={{ opacity: 0, y: 18, scale: 0.94, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, x: placement === 'left' ? -24 : 24, scale: 0.96, filter: 'blur(4px)', transition: { duration: 0.22 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            role="status"
          >
            <CardTimer card={card} onDone={onDismiss} />
            <span className={styles.icon} aria-hidden="true">
              {card.kind === 'clue' ? (
                <ShieldCheck size={16} />
              ) : card.tone === 'warn' ? (
                <ShieldAlert size={16} />
              ) : (
                <Lightbulb size={16} />
              )}
            </span>
            <div className={styles.body}>
              <span className={styles.kicker}>
                {card.kind === 'clue' ? (
                  <>
                    线索入册
                    {card.index && card.total ? (
                      <b>
                        {card.index}/{card.total}
                      </b>
                    ) : null}
                  </>
                ) : (
                  card.title
                )}
              </span>
              {card.kind === 'clue' && <strong>{card.title}</strong>}
              <p>{card.text}</p>
            </div>
            <button type="button" className={styles.close} onClick={() => onDismiss(card.key)} aria-label="收起提示">
              <X size={12} />
            </button>
            <span className={styles.timer} style={{ animationDuration: `${CARD_MS[card.kind]}ms` }} aria-hidden="true" />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

interface NotebookProps {
  open: boolean;
  onClose: () => void;
  signals: SignalDef[];
  found: string[];
  coachLog: Array<{ key: string; text: string; tone: CoachTone }>;
}

/** 线索笔记：本幕已发现与未发现的破绽，未发现的只给方向不给答案 */
export function ClueNotebook({ open, onClose, signals, found, coachLog }: NotebookProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={styles.nbScrim}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.aside
            className={styles.notebook}
            initial={{ x: 40, opacity: 0, rotate: 1.5 }}
            animate={{ x: 0, opacity: 1, rotate: 0 }}
            exit={{ x: 40, opacity: 0, rotate: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            aria-label="线索笔记"
          >
            <header className={styles.nbHead}>
              <BookOpen size={16} aria-hidden="true" />
              <strong>线索笔记</strong>
              <span>
                {found.length}/{signals.length}
              </span>
              <button type="button" onClick={onClose} aria-label="合上笔记">
                <X size={14} />
              </button>
            </header>
            <ol className={styles.nbList}>
              {signals.map((sig, i) => {
                const got = found.includes(sig.id);
                return (
                  <motion.li
                    key={sig.id}
                    data-got={got ? 'true' : 'false'}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 * i + 0.08 }}
                  >
                    <span className={styles.nbNum}>{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <strong>{got ? sig.label : '尚未发现'}</strong>
                      <p>{got ? sig.tip : `方向：${sig.hint}`}</p>
                    </div>
                  </motion.li>
                );
              })}
            </ol>
            {coachLog.length > 0 && (
              <div className={styles.nbCoach}>
                <span>本幕提醒</span>
                {coachLog.slice(-4).map((c) => (
                  <p key={c.key} data-tone={c.tone}>
                    {c.text}
                  </p>
                ))}
              </div>
            )}
            <footer className={styles.nbFoot}>笔记会在每幕重新开始。按 N 打开或合上。</footer>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
