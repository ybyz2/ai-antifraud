import { Eye, RotateCcw } from 'lucide-react';
import { getAllLevels, getLevelById } from './registry';
import { isLevelUnlocked, useProgressStore } from '../progress/store';
import { syncAudioSpeedState } from '../audio/audioManager';
import { sfx, unlockAudio } from '../audio/sfx';
import { SoundToggle } from '../../ui/SoundToggle';
import { useIrisNavigate } from '../../ui/transition';
import styles from './Hud.module.css';

interface HudProps {
  currentLevelId: string;
  playing?: boolean;
  whisperOpen?: boolean;
  onToggleWhisper?: () => void;
  onReplay?: () => void;
}

export function Hud({
  currentLevelId,
  playing = false,
  whisperOpen = false,
  onToggleWhisper,
  onReplay,
}: HudProps) {
  const go = useIrisNavigate();
  const levels = getAllLevels();
  const current = getLevelById(currentLevelId);
  const results = useProgressStore((s) => s.results);
  const override = useProgressStore((s) => s.casesUnlockedOverride);
  const voiceSpeed = useProgressStore((s) => s.voiceSpeed);
  const toggleVoiceSpeed = useProgressStore((s) => s.toggleVoiceSpeed);

  const handleSpeed = () => {
    unlockAudio();
    const next = voiceSpeed === 1.5 ? 1.0 : 1.5;
    toggleVoiceSpeed();
    syncAudioSpeedState(next);
    sfx.pop();
  };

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
        {playing && onToggleWhisper && (
          <button
            type="button"
            className={styles.iconBtn}
            data-active={whisperOpen ? 'true' : 'false'}
            onClick={onToggleWhisper}
            aria-pressed={whisperOpen}
            aria-label="破局提示"
            title="破局提示"
          >
            <Eye size={14} aria-hidden="true" />
          </button>
        )}

        {playing && (
          <button
            type="button"
            className={styles.speedBtn}
            onClick={handleSpeed}
            aria-label={`语音倍速 ${voiceSpeed}x`}
            title="切换语音倍速"
          >
            {voiceSpeed.toFixed(1)}×
          </button>
        )}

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
