import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Lock } from 'lucide-react';
import { getAllCases, getCaseById } from '../../content/cases';
import type { CaseCategory } from '../../content/cases/types';
import { getAllLevels } from '../../core/levels/registry';
import { areAllLevelsCompleted, useProgressStore } from '../../core/progress/store';
import { Button } from '../../ui/Button';
import styles from './CasesPage.module.css';

const TABS: Array<{ id: 'all' | CaseCategory; label: string }> = [
  { id: 'all', label: '全部' },
  { id: 'level-recap', label: '关卡' },
  { id: 'variant', label: '变体' },
  { id: 'official', label: '工具与求助' },
];

export function CasesPage() {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const levels = getAllLevels();
  const results = useProgressStore((s) => s.results);
  const casesUnlockedOverride = useProgressStore((s) => s.casesUnlockedOverride);
  const unlocked = areAllLevelsCompleted(levels, results, casesUnlockedOverride);

  const [tab, setTab] = useState<'all' | CaseCategory>('all');
  const allCases = getAllCases();
  const selected = getCaseById(caseId);

  if (!unlocked) {
    return (
      <div className={styles.page}>
        <main className={styles.lockedShell} id="main-content" tabIndex={-1}>
          <div className={styles.lockedGrid} aria-hidden="true">
            {allCases.slice(0, 6).map((c) => (
              <div key={c.id} className={styles.blurredCard}>
                <div className={styles.cardTitle}>{c.title}</div>
                <div className={styles.cardSummary}>{c.summary}</div>
              </div>
            ))}
          </div>
          <div className={styles.lockedOverlay}>
            <Lock size={28} aria-hidden="true" />
            <h1>完成全部 7 关后解锁</h1>
            <Button onClick={() => navigate('/')}>返回</Button>
          </div>
        </main>
      </div>
    );
  }

  const filtered =
    tab === 'all' ? allCases : allCases.filter((c) => c.category === tab);

  return (
    <div className={styles.page}>
      <header className={styles.topBar}>
        <div className={styles.topLeft}>
          <Link to="/" className={styles.brandLink}>
            AI 幻局
          </Link>
          <span className={styles.sep}>/</span>
          <h1 className={styles.pageTitle}>案例库</h1>
        </div>
        <Link to="/result" className={styles.topLink}>
          结算页
        </Link>
      </header>

      <main className={styles.main} id="main-content" tabIndex={-1}>
        {selected ? (
          <article className={styles.detailArticle}>
            <Link to="/cases" className={styles.backToList}>
              ← 全部案例
            </Link>
            <h2 className={styles.detailTitle}>{selected.title}</h2>
            <p className={styles.detailSummary}>{selected.summary}</p>

            <section className={styles.detailSection}>
              <h3>手法</h3>
              <ul>
                {selected.tactics.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </section>

            <section className={styles.detailSection}>
              <h3>破绽</h3>
              <ul>
                {selected.redFlags.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </section>

            <section className={styles.detailSection}>
              <h3>应对</h3>
              <ul>
                {selected.defense.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </section>

            <div className={styles.detailSource}>{selected.source}</div>
          </article>
        ) : (
          <>
            <nav className={styles.tabs} aria-label="案例分类">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={styles.tabBtn}
                  data-active={tab === t.id ? 'true' : undefined}
                  onClick={() => setTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </nav>

            <div className={styles.grid}>
              {filtered.map((item, idx) => (
                <Link key={item.id} to={`/cases/${item.id}`} className={styles.card}>
                  <span className={styles.cardIdx}>{String(idx + 1).padStart(2, '0')}</span>
                  <h2 className={styles.cardTitle}>{item.title}</h2>
                  <p className={styles.cardSummary}>{item.summary}</p>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>

      <footer className={styles.helpFooter}>
        <span>报警止付 <strong>110</strong></span>
        <span>反诈专线 <strong>96110</strong></span>
        <span>国家反诈中心 App</span>
        <span>网络举报 <strong>12321</strong></span>
      </footer>
    </div>
  );
}
