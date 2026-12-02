import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useParams } from 'react-router';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Eye,
  EyeOff,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { getAllCases, getCaseById } from '../../content/cases';
import type { CaseCategory } from '../../content/cases/types';
import { getAllLevels } from '../../core/levels/registry';
import { areAllLevelsCompleted, useProgressStore } from '../../core/progress/store';
import { sfx, unlockAudio } from '../../core/audio/sfx';
import { useTimers } from '../../core/hooks/useTimers';
import { SoundToggle } from '../../ui/SoundToggle';
import { useIrisNavigate } from '../../ui/transition';
import { useFunStore } from '../../core/fun/store';
import styles from './CasesPage.module.css';

const CATEGORY_LABELS: Record<'all' | CaseCategory, string> = {
  all: '全部',
  'level-recap': '七幕原型',
  variant: '新型变体',
  official: '反制工具',
};

const HOTLINE_RE = /^(110|96110|12321)(?=：)/;

let lastCopyAnnouncement = '';

function legacyCopy(text: string): boolean {
  const prevFocus = document.activeElement as HTMLElement | null;
  const field = Object.assign(document.createElement('textarea'), { value: text });
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    prevFocus?.focus({ preventScroll: true });
  }
}

/** 符合现代无障碍标准的复制按钮：异步 Clipboard + 回退、成功/失败双态与按钮外独立 live region 播报 */
function HotlineCopyButton({ hotline }: { hotline: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [liveText, setLiveText] = useState('');
  const { schedule } = useTimers();

  const handleCopy = async () => {
    unlockAudio();
    sfx.pop();
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        const write = navigator.clipboard.writeText(hotline).then(
          () => true,
          () => false
        );
        const timeout = new Promise<boolean>((resolve) => {
          window.setTimeout(() => resolve(false), 800);
        });
        ok = await Promise.race([write, timeout]);
      }
      if (!ok) {
        ok = legacyCopy(hotline);
      }
    } catch {
      ok = legacyCopy(hotline);
    }

    setStatus(ok ? 'copied' : 'failed');
    let msg = ok ? `已复制 ${hotline}` : '复制失败';
    if (msg === lastCopyAnnouncement) msg += '\u00A0';
    lastCopyAnnouncement = msg;
    setLiveText('');
    requestAnimationFrame(() => setLiveText(msg));

    schedule(
      () => {
        setStatus('idle');
        setLiveText('');
      },
      2000,
      'copy-reset'
    );
  };

  return (
    <span className={styles.copyWrap}>
      <button
        type="button"
        className={styles.copyBtn}
        data-copied={status === 'copied' ? 'true' : undefined}
        data-failed={status === 'failed' ? 'true' : undefined}
        aria-label={`复制反诈号码 ${hotline}`}
        onClick={() => void handleCopy()}
      >
        {status === 'copied' ? (
          <Check size={12} aria-hidden="true" />
        ) : status === 'failed' ? (
          <X size={12} aria-hidden="true" />
        ) : (
          <Copy size={12} aria-hidden="true" />
        )}
        <span>{status === 'copied' ? '已复制' : status === 'failed' ? '复制失败' : hotline}</span>
      </button>
      <span className="visually-hidden" role="status">
        {liveText}
      </span>
    </span>
  );
}

export function CasesPage() {
  const { caseId } = useParams<{ caseId?: string }>();
  const go = useIrisNavigate();
  const levels = getAllLevels();
  const results = useProgressStore((s) => s.results);
  const override = useProgressStore((s) => s.casesUnlockedOverride);

  const [filter, setFilter] = useState<'all' | CaseCategory>('all');
  const [query, setQuery] = useState('');
  const [redactForId, setRedactForId] = useState<string | null>(null);
  const [revealedFlags, setRevealedFlags] = useState<Record<string, boolean>>({});
  const searchRef = useRef<HTMLInputElement | null>(null);

  const allCases = useMemo(() => getAllCases(), []);
  const selected = caseId ? getCaseById(caseId) : undefined;
  const redactMode = Boolean(selected && redactForId === selected.id);
  const selectedIdx = selected ? allCases.findIndex((c) => c.id === selected.id) : -1;
  const prevCase = selectedIdx > 0 ? allCases[selectedIdx - 1] : undefined;
  const nextCase =
    selectedIdx >= 0 && selectedIdx < allCases.length - 1 ? allCases[selectedIdx + 1] : undefined;

  const categoryCounts = useMemo(() => {
    const counts: Record<'all' | CaseCategory, number> = {
      all: allCases.length,
      'level-recap': 0,
      variant: 0,
      official: 0,
    };
    for (const c of allCases) counts[c.category] += 1;
    return counts;
  }, [allCases]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allCases.filter((c) => {
      if (filter !== 'all' && c.category !== filter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.source.toLowerCase().includes(q)
      );
    });
  }, [allCases, filter, query]);

  // Scroll to top when switching case detail pages
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [caseId]);

  // 记录已读档案，全部读完解锁成就
  useEffect(() => {
    if (selected) useFunStore.getState().markCaseViewed(selected.id, allCases.length);
  }, [selected, allCases.length]);

  // Keyboard shortcuts: "/" focuses search in list; Esc/Arrows navigate in detail
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
      if (useFunStore.getState().vaultOpen) return;
      const target = e.target as HTMLElement | null;
      const typing = target && (target.isContentEditable || /^(INPUT|TEXTAREA)$/.test(target.tagName));

      if (!selected && e.key === '/' && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
        return;
      }
      if (selected && !typing) {
        if (e.key === 'Escape') {
          go('/cases', undefined, 'fade');
        } else if (e.key === 'ArrowLeft' && prevCase) {
          go(`/cases/${prevCase.id}`, undefined, 'fade');
        } else if (e.key === 'ArrowRight' && nextCase) {
          go(`/cases/${nextCase.id}`, undefined, 'fade');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, nextCase, prevCase, selected]);

  if (!areAllLevelsCompleted(levels, results, override)) {
    return <Navigate to="/" replace />;
  }

  const handleCardPointer = (e: React.PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--cx', `${(e.clientX - r.left).toFixed(1)}px`);
    e.currentTarget.style.setProperty('--cy', `${(e.clientY - r.top).toFixed(1)}px`);
  };

  const toggleFlagReveal = (flagKey: string) => {
    if (!redactMode) return;
    unlockAudio();
    sfx.pop();
    setRevealedFlags((prev) => ({ ...prev, [flagKey]: !prev[flagKey] }));
  };

  return (
    <div className={styles.page}>
      <div className={styles.glow} aria-hidden="true" />

      <header className={styles.topBar}>
        <button type="button" className={styles.brand} onClick={(e) => go('/', e, 'fade')}>
          <span className={styles.brandDot} aria-hidden="true" />
          <span>AI 幻局</span>
        </button>

        <div className={styles.topRight}>
          <button
            type="button"
            className={styles.backLink}
            onClick={(e) => go('/result', e, 'fade')}
          >
            报告
          </button>
          <SoundToggle className={styles.soundBtn} />
        </div>
      </header>

      <main className={styles.main} id="main-content" tabIndex={-1}>
        {selected ? (
          <article className={styles.detail}>
            <div className={styles.detailNav}>
              <button
                type="button"
                className={styles.backListBtn}
                onClick={(e) => go('/cases', e, 'fade')}
              >
                <ArrowLeft size={14} />
                <span>档案目录</span>
                <span className="kbd">ESC</span>
              </button>

              <span className={styles.detailCounter}>
                {String(selectedIdx + 1).padStart(2, '0')} / {String(allCases.length).padStart(2, '0')}
              </span>
            </div>

            <div className={styles.detailHead}>
              <div className={styles.detailCat} data-cat={selected.category}>
                <i />
                <span>{CATEGORY_LABELS[selected.category]}</span>
              </div>
              <h1 className={styles.detailTitle}>{selected.title}</h1>
              <p className={styles.detailSummary}>{selected.summary}</p>
            </div>

            <div className={styles.detailGrid}>
              <section className={styles.detailBox}>
                <div className={styles.boxHead}>
                  <span className={styles.boxNo}>01</span>
                  <h3>链条</h3>
                </div>
                <ol className={styles.chainList}>
                  {selected.tactics.map((t, i) => (
                    <li key={i}>
                      <span className={styles.stepIdx}>{i + 1}</span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ol>
              </section>

              <section className={styles.detailBox} data-kind="flags">
                <div className={styles.boxHead}>
                  <span className={styles.boxNo}>02</span>
                  <h3>破绽</h3>
                  <button
                    type="button"
                    className={styles.redactToggle}
                    data-active={redactMode ? 'true' : 'false'}
                    onClick={() => {
                      unlockAudio();
                      sfx.pop();
                      setRedactForId(redactMode ? null : selected.id);
                      setRevealedFlags({});
                    }}
                  >
                    {redactMode ? <Eye size={12} /> : <EyeOff size={12} />}
                    <span>{redactMode ? '全部显影' : '遮罩自测'}</span>
                  </button>
                </div>
                <ul className={styles.flagList}>
                  {selected.redFlags.map((r, i) => {
                    const flagKey = `${selected.id}:${i}`;
                    const hidden = redactMode && !revealedFlags[flagKey];
                    return (
                      <li
                        key={i}
                        className={styles.flagItem}
                        data-hidden={hidden ? 'true' : 'false'}
                        role={redactMode ? 'button' : undefined}
                        tabIndex={redactMode ? 0 : undefined}
                        aria-pressed={redactMode ? !hidden : undefined}
                        onClick={() => toggleFlagReveal(flagKey)}
                        onKeyDown={(e) => {
                          if (!redactMode) return;
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            toggleFlagReveal(flagKey);
                          }
                        }}
                      >
                        <span className={styles.flagText}>{r}</span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </div>

            <section className={styles.defenseBox}>
              <div className={styles.defenseHead}>
                <ShieldCheck size={15} />
                <span>反制</span>
              </div>
              <ul className={styles.defenseList}>
                {selected.defense.map((d, i) => {
                  const match = d.match(HOTLINE_RE);
                  const hotline = match?.[1];
                  return (
                    <li key={i}>
                      <span>{d}</span>
                      {hotline && <HotlineCopyButton hotline={hotline} />}
                    </li>
                  );
                })}
              </ul>
            </section>

            <footer className={styles.detailFoot}>
              <span className={styles.sourceLine}>{selected.source}</span>
              <div className={styles.pager}>
                <button
                  type="button"
                  className={styles.pageBtn}
                  disabled={!prevCase}
                  onClick={(e) => prevCase && go(`/cases/${prevCase.id}`, e, 'fade')}
                >
                  <ArrowLeft size={13} />
                  <span>上一份</span>
                </button>
                <button
                  type="button"
                  className={styles.pageBtn}
                  disabled={!nextCase}
                  onClick={(e) => nextCase && go(`/cases/${nextCase.id}`, e, 'fade')}
                >
                  <span>下一份</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </footer>
          </article>
        ) : (
          <>
            <header className={styles.indexHead}>
              <div className={styles.indexTitleRow}>
                <span className={styles.indexNum}>{String(allCases.length).padStart(2, '0')}</span>
                <h1 className={styles.indexTitle}>真实档案</h1>
              </div>

              <div className={styles.controls}>
                <div className={styles.filterRow} role="tablist" aria-label="档案分类">
                  {(Object.keys(CATEGORY_LABELS) as Array<'all' | CaseCategory>).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={filter === cat}
                      className={styles.filterBtn}
                      data-active={filter === cat ? 'true' : 'false'}
                      onClick={() => setFilter(cat)}
                    >
                      <span>{CATEGORY_LABELS[cat]}</span>
                      <em>{categoryCounts[cat]}</em>
                    </button>
                  ))}
                </div>

                <label className={styles.searchWrap}>
                  <Search size={13} className={styles.searchIcon} aria-hidden="true" />
                  <input
                    ref={searchRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="检索…"
                    className={styles.searchInput}
                    aria-label="检索档案"
                  />
                  {query ? (
                    <button
                      type="button"
                      className={styles.clearBtn}
                      onClick={() => setQuery('')}
                      aria-label="清除搜索"
                    >
                      <X size={12} />
                    </button>
                  ) : (
                    <span className="kbd" aria-hidden="true">
                      /
                    </span>
                  )}
                </label>
              </div>
            </header>

            {visible.length === 0 ? (
              <div className={styles.empty}>无匹配档案</div>
            ) : (
              <div className={styles.grid}>
                {visible.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    className={styles.card}
                    data-cat={c.category}
                    data-cursor-label="查阅"
                    onPointerMove={handleCardPointer}
                    onClick={(e) => {
                      unlockAudio();
                      go(`/cases/${c.id}`, e, 'fade');
                    }}
                  >
                    <div className={styles.cardMeta}>
                      <span className={styles.cardNo}>{String(idx + 1).padStart(2, '0')}</span>
                      <span className={styles.cardCat}>
                        <i />
                        {CATEGORY_LABELS[c.category]}
                      </span>
                    </div>
                    <h2 className={styles.cardTitle}>{c.title}</h2>
                    <p className={styles.cardSummary}>{c.summary}</p>
                    <span className={styles.cardArrow} aria-hidden="true">
                      <ArrowRight size={14} />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
