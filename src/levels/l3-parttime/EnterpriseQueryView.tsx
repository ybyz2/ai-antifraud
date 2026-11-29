import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  Search,
  Building2,
  AlertTriangle,
  ShieldAlert,
  Loader2,
} from 'lucide-react';
import { Clue } from '../../core/clues/Clue';
import { FAKE_CREDIT_CODE, STUDIO_NAME } from './script';
import styles from './Level.module.css';

interface EnterpriseQueryViewProps {
  initialQuery?: string;
  autoSearch?: boolean;
  onBack: () => void;
  onOpenReport: () => void;
  onVerifiedFake: () => void;
}

export function EnterpriseQueryView({
  initialQuery = STUDIO_NAME,
  autoSearch = false,
  onBack,
  onOpenReport,
  onVerifiedFake,
}: EnterpriseQueryViewProps) {
  const [query, setQuery] = useState(initialQuery);
  const [searching, setSearching] = useState(autoSearch);
  const [submittedTerm, setSubmittedTerm] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);
  const onVerifiedFakeRef = useRef(onVerifiedFake);

  useEffect(() => {
    onVerifiedFakeRef.current = onVerifiedFake;
  }, [onVerifiedFake]);

  useEffect(() => {
    if (autoSearch) {
      const term = initialQuery.trim() || STUDIO_NAME;
      timerRef.current = window.setTimeout(() => {
        setSearching(false);
        setSubmittedTerm(term);
        onVerifiedFakeRef.current();
      }, 480);
    }
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [autoSearch, initialQuery]);

  const runSearch = (raw: string) => {
    const term = raw.trim() || STUDIO_NAME;
    setQuery(term);
    setSearching(true);
    setSubmittedTerm(null);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setSearching(false);
      setSubmittedTerm(term);
      onVerifiedFakeRef.current();
    }, 480);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  const displayName =
    submittedTerm === FAKE_CREDIT_CODE ? STUDIO_NAME : (submittedTerm ?? STUDIO_NAME);

  return (
    <div className={styles.queryShell}>
      <header className={styles.queryNavBar}>
        <button
          type="button"
          className={styles.queryBackBtn}
          onClick={onBack}
          aria-label="返回私信对话"
        >
          <ChevronLeft size={21} aria-hidden="true" />
        </button>
        <div className={styles.queryNavTitle}>企业信用信息查询</div>
        <span className={styles.queryNavSpacer} />
      </header>

      <div className={styles.queryScroll}>
        <div className={styles.queryHero}>
          <div className={styles.queryHeroTop}>
            <Building2 size={20} aria-hidden="true" />
            <span>市场主体登记信息公示（模拟核验）</span>
          </div>
          <p className={styles.queryHeroDesc}>
            输入企业全称或 18 位统一社会信用代码，核验工商注册主体真伪。
          </p>

          <form className={styles.queryForm} onSubmit={handleSubmit}>
            <input
              type="text"
              className={styles.queryInput}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="输入企业名称或信用代码"
              aria-label="企业名称或统一社会信用代码"
            />
            <button type="submit" className={styles.querySubmitBtn} disabled={searching}>
              <Search size={15} aria-hidden="true" />
              <span>查询</span>
            </button>
          </form>

          <div className={styles.queryQuickRow}>
            <span>快捷填入：</span>
            <button
              type="button"
              className={styles.queryQuickChip}
              onClick={() => runSearch(STUDIO_NAME)}
            >
              {STUDIO_NAME}
            </button>
            <button
              type="button"
              className={styles.queryQuickChip}
              onClick={() => runSearch(FAKE_CREDIT_CODE)}
            >
              {FAKE_CREDIT_CODE}
            </button>
          </div>
        </div>

        <div className={styles.queryResultArea}>
          {searching && (
            <div className={styles.queryLoading}>
              <Loader2 size={22} className={styles.spinIcon} aria-hidden="true" />
              <span>正在检索全国市场主体信用信息库…</span>
            </div>
          )}

          {!searching && !submittedTerm && (
            <div className={styles.queryPlaceholder}>
              点击「查询」按钮即可核验对方发来的营业执照主体是否存在。
            </div>
          )}

          {!searching && submittedTerm && (
            <Clue id="license" className={styles.queryAlertCard}>
              <div className={styles.queryAlertHead}>
                <AlertTriangle size={18} aria-hidden="true" />
                <span>未查询到登记企业</span>
              </div>
              <p className={styles.queryAlertMain}>
                未查询到名为“<strong>{displayName}</strong>”的登记企业。
              </p>
              <ul className={styles.queryCheckList}>
                <li>
                  <span>工商主体匹配</span>
                  <strong>0 条记录（查无此企）</strong>
                </li>
                <li>
                  <span>信用代码校验</span>
                  <strong>{FAKE_CREDIT_CODE}（仅 16 位，标准应为 18 位）</strong>
                </li>
                <li>
                  <span>风险评级</span>
                  <strong className={styles.queryRiskHigh}>疑似伪造/P图营业执照</strong>
                </li>
              </ul>
            </Clue>
          )}

          {!searching && submittedTerm && (
            <div className={styles.queryActionStack}>
              <button
                type="button"
                className={styles.queryReportBtn}
                onClick={onOpenReport}
              >
                <ShieldAlert size={16} aria-hidden="true" />
                <span>举报该虚假兼职账号并拉黑</span>
              </button>
              <button type="button" className={styles.queryReturnBtn} onClick={onBack}>
                返回聊天继续核查
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
