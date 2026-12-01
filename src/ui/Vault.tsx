import { useEffect, useState } from 'react';
import { Lock, Sparkles, Trophy, X } from 'lucide-react';
import { ACHIEVEMENTS, SEALS } from '../core/fun/achievements';
import { useFunStore } from '../core/fun/store';
import { fx } from '../core/audio/sfx';
import styles from './Vault.module.css';

const TIER_LABEL = { bronze: '铜', silver: '银', gold: '金', secret: '隐' } as const;

/** 幻局收藏柜：成就墙 + 七枚暗印 */
export function Vault({ onClose }: { onClose: () => void }) {
  const unlocked = useFunStore((s) => s.unlocked);
  const seals = useFunStore((s) => s.seals);
  const resetFun = useFunStore((s) => s.resetFun);
  const xray = useFunStore((s) => s.xray);
  const setXray = useFunStore((s) => s.setXray);
  const [tab, setTab] = useState<'seals' | 'achievements'>('seals');
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    fx.whoosh();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const achCount = ACHIEVEMENTS.filter((a) => unlocked[a.id]).length;
  const sealCount = SEALS.filter((s) => seals[s.id]).length;

  return (
    <div className={styles.backdrop} onClick={onClose} role="dialog" aria-modal="true" aria-label="幻局收藏柜">
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <header className={styles.head}>
          <div>
            <span className={styles.kicker}>VAULT</span>
            <h2 className={styles.title}>幻局收藏柜</h2>
          </div>
          <button type="button" className={styles.close} onClick={onClose} aria-label="关闭收藏柜">
            <X size={16} />
          </button>
        </header>

        <div className={styles.tabs} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'seals'}
            data-active={tab === 'seals' ? 'true' : 'false'}
            onClick={() => {
              fx.tick();
              setTab('seals');
            }}
          >
            暗印 <em>{sealCount}/{SEALS.length}</em>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'achievements'}
            data-active={tab === 'achievements' ? 'true' : 'false'}
            onClick={() => {
              fx.tick();
              setTab('achievements');
            }}
          >
            成就 <em>{achCount}/{ACHIEVEMENTS.length}</em>
          </button>
          <span className={styles.meter} aria-hidden="true">
            <i
              style={{
                width: `${tab === 'seals' ? (sealCount / SEALS.length) * 100 : (achCount / ACHIEVEMENTS.length) * 100}%`,
              }}
            />
          </span>
        </div>

        <div className={styles.body}>
          {tab === 'seals' ? (
            <>
              <p className={styles.intro}>每一幕都藏着一枚暗印。它们不影响评分，但每一枚都是一条真实的反诈知识。集齐七枚，报告页会出现隐藏结语。</p>
              <ol className={styles.sealGrid}>
                {SEALS.map((s) => {
                  const found = Boolean(seals[s.id]);
                  return (
                    <li key={s.id} className={styles.sealCard} data-found={found ? 'true' : 'false'}>
                      <span className={styles.sealDisc} aria-hidden="true">
                        <i>{String(s.order).padStart(2, '0')}</i>
                      </span>
                      <div className={styles.sealText}>
                        <strong>{found ? s.title : '未发现'}</strong>
                        <p>{found ? s.lesson : `线索：${s.hint}`}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </>
          ) : (
            <ul className={styles.achGrid}>
              {ACHIEVEMENTS.map((a) => {
                const got = Boolean(unlocked[a.id]);
                const hidden = !got && a.tier === 'secret';
                return (
                  <li key={a.id} className={styles.achCard} data-got={got ? 'true' : 'false'} data-tier={a.tier}>
                    <span className={styles.achIcon} aria-hidden="true">
                      {got ? a.tier === 'secret' ? <Sparkles size={15} /> : <Trophy size={15} /> : <Lock size={13} />}
                    </span>
                    <div className={styles.achText}>
                      <strong>
                        {hidden ? '隐藏成就' : a.title}
                        <em>{TIER_LABEL[a.tier]}</em>
                      </strong>
                      <p>{got ? a.desc : a.hint}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <footer className={styles.foot}>
          <span>提示：试试 F12 控制台里的 huanju.help()，或按 V 随时打开收藏柜。</span>
          {unlocked.konami && (
            <button
              type="button"
              className={styles.reset}
              data-armed={xray ? 'true' : 'false'}
              onClick={() => {
                fx.tick();
                setXray(!xray);
              }}
            >
              X 光模式：{xray ? '开' : '关'}
            </button>
          )}
          <button
            type="button"
            className={styles.reset}
            data-armed={confirmReset ? 'true' : 'false'}
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
                window.setTimeout(() => setConfirmReset(false), 2600);
                return;
              }
              resetFun();
              setConfirmReset(false);
            }}
          >
            {confirmReset ? '再点一次确认清空' : '清空收藏'}
          </button>
        </footer>
      </div>
    </div>
  );
}
