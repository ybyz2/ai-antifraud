import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, Lock, PhoneCall, ShieldCheck } from 'lucide-react';
import { getAllCases, getCaseById } from '../../content/cases';
import type { CaseCategory } from '../../content/cases/types';
import { getAllLevels } from '../../core/levels/registry';
import { areAllLevelsCompleted, useProgressStore } from '../../core/progress/store';
import { Button } from '../../ui/Button';
import styles from './CasesPage.module.css';

const TABS: Array<{ id: 'all' | CaseCategory; label: string }> = [
  { id: 'all', label: '全部收录' },
  { id: 'level-recap', label: '关卡复盘' },
  { id: 'variant', label: '新型变体' },
  { id: 'official', label: '官方工具与求助' },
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
            <Lock size={34} aria-hidden="true" />
            <h1>完成全部 7 关后解锁案例库</h1>
            <p>通关后可查阅每关真实案例复盘、AI 时代诈骗新型变体与官方鉴伪工具速查。</p>
            <Button onClick={() => navigate('/')}>返回首页继续挑战</Button>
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
          <Link to="/" className={styles.backLink}>
            <ArrowLeft size={16} aria-hidden="true" />
            首页
          </Link>
          <span className={styles.sep}>/</span>
          <h1 className={styles.pageTitle}>AI 时代反诈案例库</h1>
        </div>
        <Button variant="secondary" size="sm" onClick={() => navigate('/result')}>
          查看结算报告
        </Button>
      </header>

      <main className={styles.main} id="main-content" tabIndex={-1}>
        {selected ? (
          <article className={styles.detailCard}>
            <Link to="/cases" className={styles.backToList}>
              ← 返回案例列表
            </Link>
            <h2 className={styles.detailTitle}>{selected.title}</h2>
            <p className={styles.detailSummary}>{selected.summary}</p>

            <section className={styles.detailSection}>
              <h3>手法拆解</h3>
              <ul>
                {selected.tactics.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </section>

            <section className={styles.detailSection}>
              <h3>危险信号</h3>
              <ul>
                {selected.redFlags.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </section>

            <section className={styles.detailSection}>
              <h3>正确做法</h3>
              <ul>
                {selected.defense.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </section>

            <div className={styles.detailSource}>参考来源：{selected.source}</div>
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
              {filtered.map((item) => (
                <Link
                  key={item.id}
                  to={`/cases/${item.id}`}
                  className={styles.card}
                >
                  <div className={styles.cardCategory}>
                    {item.category === 'level-recap'
                      ? '关卡复盘'
                      : item.category === 'variant'
                        ? '新型变体'
                        : '官方工具'}
                  </div>
                  <h2 className={styles.cardTitle}>{item.title}</h2>
                  <p className={styles.cardSummary}>{item.summary}</p>
                  <span className={styles.cardMore}>阅读拆解 →</span>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>

      <footer className={styles.helpFooter}>
        <div className={styles.helpItem}>
          <PhoneCall size={15} aria-hidden="true" />
          <span>紧急报警止付：<strong>110</strong> ｜ 全国反诈专线：<strong>96110</strong></span>
        </div>
        <div className={styles.helpItem}>
          <ShieldCheck size={15} aria-hidden="true" />
          <span>国家反诈中心 App ｜ 12321 网络不良与垃圾信息举报</span>
        </div>
      </footer>
    </div>
  );
}
