import { useState } from 'react';
import { LogOut, Volume2, VolumeX } from 'lucide-react';
import { useNavigate } from 'react-router';
import { getAllLevels } from '../levels/registry';
import { useProgressStore } from '../progress/store';
import { syncAudioMuteState } from '../audio/audioManager';
import { sfx } from '../audio/sfx';
import { ProgressDots } from '../../ui/VisualEffects';
import { Dialog } from '../../ui/Dialog';
import { Button } from '../../ui/Button';
import styles from './Hud.module.css';

interface HudProps {
  currentLevelId: string;
  foundCount: number;
  totalClues: number;
}

export function Hud({ currentLevelId, foundCount, totalClues }: HudProps) {
  const navigate = useNavigate();
  const levels = getAllLevels();
  const results = useProgressStore((s) => s.results);
  const muted = useProgressStore((s) => s.muted);
  const toggleMuted = useProgressStore((s) => s.toggleMuted);
  const [confirmExit, setConfirmExit] = useState(false);

  const completedIds = new Set(Object.keys(results));
  const orderedIds = levels.map((l) => l.id);

  const handleToggleMute = () => {
    const next = !muted;
    toggleMuted();
    syncAudioMuteState(next);
    if (next) sfx.ringtoneStop();
  };

  return (
    <>
      <header className={styles.hud}>
        <div className={styles.brand}>AI 幻局</div>

        <div className={styles.center}>
          <ProgressDots
            total={levels.length}
            completedIds={completedIds}
            currentId={currentLevelId}
            orderedIds={orderedIds}
          />
        </div>

        <div className={styles.actions}>
          <span className={styles.clueCounter} aria-label={`已发现破绽 ${foundCount}/${totalClues}`}>
            {foundCount}/{totalClues}
          </span>

          <button
            type="button"
            className={styles.iconBtn}
            aria-label={muted ? '开启声音' : '静音'}
            aria-pressed={muted}
            onClick={handleToggleMute}
          >
            {muted ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
          </button>

          <button
            type="button"
            className={styles.iconBtn}
            aria-label="退出"
            onClick={() => setConfirmExit(true)}
          >
            <LogOut size={16} aria-hidden="true" />
          </button>
        </div>
      </header>

      <Dialog open={confirmExit} onClose={() => setConfirmExit(false)} title="回到首页？">
        <p className={styles.exitDesc}>本关还没结束，离开不会保留当前进度。</p>
        <div className={styles.exitBtns}>
          <Button variant="secondary" onClick={() => setConfirmExit(false)}>
            留下
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              sfx.ringtoneStop();
              setConfirmExit(false);
              navigate('/');
            }}
          >
            退出
          </Button>
        </div>
      </Dialog>
    </>
  );
}
