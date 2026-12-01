import { BookOpen, RotateCcw, Trophy } from 'lucide-react';
import { getAllLevels, getLevelById } from './registry';
import { isLevelUnlocked, useProgressStore } from '../progress/store';
import { unlockAudio } from '../audio/sfx';
import { SoundToggle } from '../../ui/SoundToggle';
import { useIrisNavigate } from '../../ui/transition';
import { useFunStore } from '../fun/store';
import { SEALS } from '../fun/achievements';
import styles from './Hud.module.css';

interface HudProps {
  currentLevelId: string;
  playing?: boolean;
  onReplay?: () => void;
  clues?: { found: number; total: number; onOpen: () => void };
}

export function Hud({ currentLevelId, playing = false, onReplay, clues }: HudProps) {
  const go = useIrisNavigate();
  const levels = getAllLevels();
  const current = getLevelById(currentLevelId);
  const results = useProgressStore((s) => s.results);
  const override = useProgressStore((s) => s.casesUnlockedOverride);
  const seals = useFunStore((s) => s.seals);
  const setVaultOpen = useFunStore((s) => s.setVaultOpen);
  const sealCount = SEALS.filter((x) => seals[x.id]).length;

  return (
    <header className={styles.hud}>
      <div className={styles.left}>
        <button
          type="button"
          className={styles.brandBtn}
          onClick={(e) => go('/', e, 'fade')}
          aria-label="返回首页"
        >
          <span className={styles.brandDot} aria-hidden="true" />
          <span className={styles.brandText}>AI 幻局</span>
        </button>

        {current && (
          <div className={styles.sceneMeta}>
            <span className={styles.sep} aria-hidden="true" />
            <span className={styles.actNum}>{String(current.order).padStart(2, '0')}</span>
            <span className={styles.actTitle}>{current.title}</span>
          </div>
        )}
      </div>

      <nav className={styles.rail} aria-label="七幕进度">
        {levels.map((lvl) => {
          const res = results[lvl.id];
          const isCurrent = lvl.id === currentLevelId;
          const unlocked = isLevelUnlocked(levels, lvl.id, results, override);
          const state = isCurrent ? 'active' : res ? res.outcomeKind : unlocked ? 'open' : 'locked';
          return (
            <button
              key={lvl.id}
              type="button"
              className={styles.segment}
              data-state={state}
              disabled={!unlocked || isCurrent}
              aria-current={isCurrent ? 'step' : undefined}
              aria-label={`第 ${lvl.order} 幕 ${lvl.title}`}
              onClick={(e) => {
                if (unlocked && !isCurrent) {
                  unlockAudio();
                  go(`/play/${lvl.id}`, e, 'fade');
                }
              }}
            >
              <span className={styles.segBar} />
              <span className={styles.segTip} role="tooltip">
                <em>{String(lvl.order).padStart(2, '0')}</em>
                {lvl.title}
              </span>
            </button>
          );
        })}
      </nav>

      <div className={styles.right}>
        {clues && (
          <button
            type="button"
            className={styles.clueBtn}
            onClick={clues.onOpen}
            aria-label={`线索笔记，已发现 ${clues.found}/${clues.total}`}
            title="线索笔记 (N)"
            data-full={clues.found === clues.total ? 'true' : 'false'}
          >
            <BookOpen size={13} aria-hidden="true" />
            <span key={clues.found} className={styles.clueCount}>
              {clues.found}/{clues.total}
            </span>
          </button>
        )}
        <button
          type="button"
          className={styles.vaultBtn}
          onClick={() => {
            unlockAudio();
            setVaultOpen(true);
          }}
          aria-label={`收藏柜，暗印 ${sealCount}/${SEALS.length}`}
          title="收藏柜 (V)"
        >
          <Trophy size={13} aria-hidden="true" />
          <span>
            {sealCount}/{SEALS.length}
          </span>
        </button>
        {playing && onReplay && (
          <button
            type="button"
            className={styles.iconBtn}
            onClick={onReplay}
            aria-label="重演本幕"
            title="重演本幕"
          >
            <RotateCcw size={14} aria-hidden="true" />
          </button>
        )}

        <SoundToggle className={styles.soundBtn} />
      </div>
    </header>
  );
}
