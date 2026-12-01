import { useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { ArrowRight, Lock, Monitor, RotateCcw, Smartphone, Trophy } from 'lucide-react';
import { getAllLevels } from '../../core/levels/registry';
import type { LevelDefinition } from '../../core/levels/types';
import {
  areAllLevelsCompleted,
  getNextPlayableLevelId,
  useProgressStore,
} from '../../core/progress/store';
import { fx, unlockAudio } from '../../core/audio/sfx';
import { useFunStore } from '../../core/fun/store';
import { ACHIEVEMENTS, SEALS, getSealForLevel } from '../../core/fun/achievements';
import { ANTI_FRAUD_TIPS } from '../../core/fun/tips';
import { Button } from '../../ui/Button';
import { SoundToggle } from '../../ui/SoundToggle';
import { tiltHandlers, useClock, useMagnetic, useTypewriter } from '../../ui/hooks';
import { useIrisNavigate } from '../../ui/transition';
import { ParticleWordmark } from './ParticleWordmark';
import { OpticalLoupeStage } from './OpticalLoupeStage';
import styles from './LandingPage.module.css';

const STAGE_GROUPS: Array<{ stage: 1 | 2 | 3; name: string; en: string }> = [
  { stage: 1, name: '日常盲区', en: 'EVERYDAY' },
  { stage: 2, name: '赚钱与求职', en: 'MONEY & WORK' },
  { stage: 3, name: '熟人视听', en: 'VOICE & FACE' },
];

const TAGLINE = '七个真实发生过的骗局，七个你可能会遇到的瞬间。你能识破几个？';

export function LandingPage() {
  const go = useIrisNavigate();
  const levels = getAllLevels();
  const results = useProgressStore((s) => s.results);
  const override = useProgressStore((s) => s.casesUnlockedOverride);
  const resetAll = useProgressStore((s) => s.resetAll);
  const seals = useFunStore((s) => s.seals);
  const unlocked = useFunStore((s) => s.unlocked);
  const setVaultOpen = useFunStore((s) => s.setVaultOpen);
  const clock = useClock();
  const magnetRef = useMagnetic<HTMLSpanElement>(0.28);
  const tagline = useTypewriter(TAGLINE, { speed: 46, delay: 900 });

  const [hovered, setHovered] = useState<LevelDefinition | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const digitRef = useRef<{ timer: number; last: number }>({ timer: 0, last: 0 });

  const done = levels.filter((l) => Boolean(results[l.id])).length;
  const allDone = areAllLevelsCompleted(levels, results, override);
  const finishedAll = done >= levels.length && levels.length > 0;
  const nextId = getNextPlayableLevelId(levels, results) ?? levels[0]?.id;
  const sealCount = SEALS.filter((s) => seals[s.id]).length;
  const achCount = ACHIEVEMENTS.filter((a) => unlocked[a.id]).length;

  const isUnlocked = (lvl: LevelDefinition, idx: number) =>
    override || idx === 0 || Boolean(results[lvl.id]) || Boolean(results[levels[idx - 1]?.id]);

  const primaryLabel = finishedAll ? '查看报告' : done > 0 ? '继续' : '开始';

  const start = (origin?: ReactMouseEvent | Element | null) => {
    unlockAudio();
    fx.whoosh();
    if (finishedAll) go('/result', origin);
    else if (nextId) go(`/play/${nextId}`, origin);
  };

  const restart = (e: ReactMouseEvent) => {
    unlockAudio();
    if (!confirmReset) {
      fx.tick();
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 2600);
      return;
    }
    resetAll();
    fx.whoosh();
    if (levels[0]) go(`/play/${levels[0].id}`, e);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|BUTTON|A)$/.test(t.tagName) && e.key === 'Enter') return;
      if (e.key === 'Enter') {
        e.preventDefault();
        start(document.querySelector(`.${styles.ctaMagnet}`));
        return;
      }
      // 数字 1 到 7 直达对应幕。连续快速输入数字时视为在敲号码（110 / 96110 彩蛋），不跳转。
      if (/^[0-9]$/.test(e.key)) {
        const d = digitRef.current;
        const now = performance.now();
        const typingNumber = now - d.last < 700;
        d.last = now;
        window.clearTimeout(d.timer);
        if (typingNumber) return;
        const n = Number(e.key);
        if (n >= 1 && n <= levels.length) {
          const idx = n - 1;
          const lvl = levels[idx];
          if (lvl && isUnlocked(lvl, idx)) {
            d.timer = window.setTimeout(() => {
              unlockAudio();
              go(`/play/${lvl.id}`, document.querySelector(`[data-act="${lvl.id}"]`));
            }, 520);
          }
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    const d = digitRef.current;
    return () => window.clearTimeout(d.timer);
  }, []);

  const backdrops = useMemo(
    () => levels.map((l) => ({ id: l.id, src: `./${l.backdrop.replace(/^\/+/, '')}` })),
    [levels]
  );

  const tilt = tiltHandlers(10);
  const tickerTips = useMemo(() => [...ANTI_FRAUD_TIPS, ...ANTI_FRAUD_TIPS], []);

  return (
    <div className={styles.page}>
      {/* ── ambience ── */}
      <div className={styles.ambient} aria-hidden="true">
        {backdrops.map((b) => (
          <div
            key={b.id}
            className={styles.backdrop}
            data-active={hovered?.id === b.id ? 'true' : 'false'}
            style={{ backgroundImage: `url(${b.src})` }}
          />
        ))}
        <div className={styles.aurora} />
        <div className={styles.glow} />
        <div className={styles.scan} />
        <div className={styles.grain} />
      </div>

      {/* ── top bar ── */}
      <header className={styles.top}>
        <div className={styles.brand}>
          <span className={styles.brandDot} aria-hidden="true" />
          <span className={styles.brandMono}>AI ILLUSION</span>
          <span className={styles.brandSep} aria-hidden="true" />
          <span className={styles.brandMono} data-dim="true">
            {clock}
          </span>
        </div>

        <div className={styles.topRight}>
          <button
            type="button"
            className={styles.vaultBtn}
            onClick={() => {
              unlockAudio();
              setVaultOpen(true);
            }}
            data-cursor-label="收藏柜"
            aria-label={`打开收藏柜，暗印 ${sealCount}/${SEALS.length}，成就 ${achCount}/${ACHIEVEMENTS.length}`}
          >
            <Trophy size={13} aria-hidden="true" />
            <span className={styles.vaultSeals} aria-hidden="true">
              {SEALS.map((s) => (
                <i key={s.id} data-on={seals[s.id] ? 'true' : 'false'} />
              ))}
            </span>
            <span className={styles.vaultCount}>
              {achCount}/{ACHIEVEMENTS.length}
            </span>
          </button>
          <SoundToggle />
          <button
            type="button"
            className={styles.archiveBtn}
            disabled={!allDone}
            data-cursor-label={allDone ? undefined : '通关解锁'}
            onClick={(e) => go('/cases', e)}
          >
            {!allDone && <Lock size={12} aria-hidden="true" />}
            <span>档案</span>
            {allDone && <span className={styles.archiveCount}>16</span>}
          </button>
        </div>
      </header>

      {/* ── hero ── */}
      <main className={styles.main} id="main-content" tabIndex={-1}>
        <section className={styles.hero}>
          <div className={styles.kicker}>
            <span className={styles.kickerLine} aria-hidden="true" />
            <span>七幕反诈互动剧场</span>
          </div>
          <div className={styles.wordmark}>
            <h1 className="visually-hidden">AI 幻局</h1>
            <ParticleWordmark />
          </div>
          <p className={styles.tagline} aria-label={TAGLINE}>
            <span aria-hidden="true">{tagline}</span>
            <i className={styles.caret} aria-hidden="true" />
          </p>

          <div className={styles.ctaRow}>
            <span ref={magnetRef} className={styles.ctaMagnet}>
              <Button size="lg" kbd="↵" className={styles.cta} onClick={(e) => start(e)}>
                <span>{primaryLabel}</span>
                <ArrowRight size={17} aria-hidden="true" />
              </Button>
            </span>

            {done > 0 && (
              <Button variant="ghost" size="lg" onClick={restart}>
                <RotateCcw size={15} aria-hidden="true" />
                <span>{confirmReset ? '再点一次确认' : '重来'}</span>
              </Button>
            )}
          </div>

          <dl className={styles.stats}>
            <div>
              <dt>进度</dt>
              <dd>
                <b>{done}</b>/{levels.length}
              </dd>
            </div>
            <div>
              <dt>暗印</dt>
              <dd>
                <b>{sealCount}</b>/{SEALS.length}
              </dd>
            </div>
            <div>
              <dt>成就</dt>
              <dd>
                <b>{achCount}</b>/{ACHIEVEMENTS.length}
              </dd>
            </div>
          </dl>
        </section>

        <section className={styles.stage} aria-label="光学透视展台">
          <OpticalLoupeStage />
        </section>
      </main>

      {/* ── chapter select ── */}
      <section className={styles.chapters} aria-label="选幕">
        <div className={styles.chapterHead}>
          <h2>选幕</h2>
          <span className={styles.chapterRule} aria-hidden="true">
            <i style={{ width: `${(done / Math.max(1, levels.length)) * 100}%` }} />
          </span>
          <span className={styles.chapterHint}>按 ↵ 继续，或点任一已解锁的幕</span>
        </div>

        <div className={styles.groups} aria-hidden="true">
          {STAGE_GROUPS.map((g) => (
            <span key={g.stage} data-stage={g.stage}>
              <em>{g.en}</em>
              {g.name}
            </span>
          ))}
        </div>

        <ol className={styles.acts}>
          {levels.map((lvl, idx) => {
            const res = results[lvl.id];
            const unlockedLvl = isUnlocked(lvl, idx);
            const isNext = !res && lvl.id === nextId;
            const state = res ? res.outcomeKind : isNext ? 'next' : unlockedLvl ? 'open' : 'locked';
            const stamp = res ? lvl.outcomes[res.outcomeId]?.stamp : undefined;
            const seal = getSealForLevel(lvl.id);
            const sealFound = Boolean(seal && seals[seal.id]);

            return (
              <li key={lvl.id} className={styles.actItem} style={{ animationDelay: `${520 + idx * 70}ms` }}>
                <button
                  type="button"
                  data-act={lvl.id}
                  className={styles.act}
                  data-state={state}
                  data-stage={lvl.stage}
                  disabled={!unlockedLvl}
                  data-cursor-label={unlockedLvl ? (res ? '重演' : '入局') : '未解锁'}
                  style={{ ['--img' as string]: `url("${new URL(lvl.backdrop.replace(/^\/+/, ''), document.baseURI).href}")` }}
                  onMouseEnter={() => {
                    setHovered(lvl);
                    if (unlockedLvl) fx.tick();
                  }}
                  onFocus={() => setHovered(lvl)}
                  onMouseLeave={() => setHovered(null)}
                  onBlur={() => setHovered(null)}
                  {...tilt}
                  onClick={(e) => {
                    unlockAudio();
                    fx.whoosh();
                    go(`/play/${lvl.id}`, e);
                  }}
                  aria-label={`第 ${lvl.order} 幕 ${lvl.title}${stamp ? ` ${stamp}` : ''}${unlockedLvl ? '' : ' 未解锁'}`}
                >
                  <span className={styles.actImg} aria-hidden="true" />
                  <span className={styles.actShade} aria-hidden="true" />
                  <span className={styles.actGlare} aria-hidden="true" />
                  <span className={styles.actTop}>
                    <span className={styles.actNum}>{String(lvl.order).padStart(2, '0')}</span>
                    {stamp && <span className={styles.actStamp}>{stamp}</span>}
                    {!unlockedLvl && <Lock size={13} className={styles.actLock} aria-hidden="true" />}
                  </span>
                  <span className={styles.actBody}>
                    <span className={styles.actTitle}>{lvl.title}</span>
                    <span className={styles.actMeta}>
                      {lvl.device === 'phone' ? <Smartphone size={11} /> : <Monitor size={11} />}
                      <span>{lvl.sceneTime}</span>
                      <i
                        className={styles.actSeal}
                        data-on={sealFound ? 'true' : 'false'}
                        title={sealFound ? `暗印：${seal?.title}` : '本幕暗印未发现'}
                      />
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      {/* ── tips ticker ── */}
      <footer className={styles.ticker} aria-label="反诈小贴士">
        <span className={styles.tickerLabel}>反诈提示</span>
        <div className={styles.tickerTrack}>
          <div className={styles.tickerInner}>
            {tickerTips.map((t, i) => (
              <span key={i}>{t}</span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
