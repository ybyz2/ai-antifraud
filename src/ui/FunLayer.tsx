import { lazy, Suspense, useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { Eye, Sparkles, Trophy } from 'lucide-react';
import { useFunStore, setRewardFx, fun, type FunToast } from '../core/fun/store';
import { getAchievement, getSeal, SEALS } from '../core/fun/achievements';
import { createSequenceMatcher } from '../core/fun/sequence';
import { isNightOwl } from '../core/fun/rules';
import { haptic } from '../core/fun/feedback';
import { useTimers } from '../core/hooks/useTimers';
import { fx, unlockAudio } from '../core/audio/sfx';
import styles from './FunLayer.module.css';

const Vault = lazy(() => import('./Vault').then((m) => ({ default: m.Vault })));

const TOAST_MS: Record<FunToast['kind'], number> = {
  achievement: 4600,
  seal: 7200,
  whisper: 3000,
};

function isTyping(target: EventTarget | null): boolean {
  const t = target as HTMLElement | null;
  return Boolean(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)));
}

const L4_REAL_SPECS = [
  ['处理器', 'Intel Core i3-4130（2013 年发布，双核）'],
  ['内存', '4GB DDR3 1333'],
  ['显卡', '核芯显卡，无独立显卡'],
  ['硬盘', '128GB 拆机 SSD'],
  ['外壳', '公模机箱加装 RGB 灯条'],
];

function installConsoleApi(getPath: () => string) {
  const api = {
    help() {
      console.log(
        '%c幻局控制台%c\n huanju.inspect()  查看当前页面隐藏信息\n huanju.xray()     切换 X 光模式（高亮破绽）\n huanju.seals()    查看暗印收集进度',
        'color:#ff5233;font-weight:700',
        'color:#a8a39a'
      );
      return '祝你一路识破。';
    },
    inspect() {
      fun.unlock('console');
      const path = getPath();
      if (path.startsWith('/play/l4-ai-host')) {
        console.log('%c[商品后台] 算力托管主机真实配置', 'color:#ff5233;font-weight:700');
        console.table(Object.fromEntries(L4_REAL_SPECS));
        return '十年前的旧办公机，卖不出半个 Token。';
      }
      if (path.startsWith('/play/l2-fake-site')) {
        console.log('%c<!-- cloned from lingxi.ai by kit v3, payload: AppUpdate.exe + ipc_core.dll -->', 'color:#ff5233');
        return '仿冒站的源码里，连克隆工具的签名都没删干净。';
      }
      console.log('%c当前页面没有藏东西。去第四幕的直播间商品页再试试。', 'color:#d8b986');
      return '提示：第二幕和第四幕的页面里藏着东西。';
    },
    xray() {
      const next = !useFunStore.getState().xray;
      useFunStore.getState().setXray(next);
      return next ? 'X 光模式已开启' : 'X 光模式已关闭';
    },
    seals() {
      const found = useFunStore.getState().seals;
      console.table(SEALS.map((s) => ({ 幕: s.order, 暗印: found[s.id] ? s.title : '？？？', 状态: found[s.id] ? '已找到' : s.hint })));
      return `${Object.keys(found).length} / ${SEALS.length}`;
    },
  };
  (window as unknown as { huanju: typeof api }).huanju = api;
}

function ToastCard({ toast }: { toast: FunToast }) {
  const dismiss = useFunStore((s) => s.dismissToast);

  useEffect(() => {
    const id = window.setTimeout(() => dismiss(toast.key), TOAST_MS[toast.kind]);
    return () => window.clearTimeout(id);
  }, [toast, dismiss]);

  if (toast.kind === 'whisper') {
    return (
      <div className={styles.whisper} data-tone={toast.tone ?? 'info'} role="status">
        {toast.text}
      </div>
    );
  }

  if (toast.kind === 'seal') {
    const seal = getSeal(toast.id);
    if (!seal) return null;
    const count = Object.keys(useFunStore.getState().seals).length;
    return (
      <div className={styles.sealToast} role="status" onClick={() => dismiss(toast.key)}>
        <span className={styles.sealDisc} aria-hidden="true">
          <i>{String(seal.order).padStart(2, '0')}</i>
        </span>
        <div className={styles.toastBody}>
          <span className={styles.toastKicker}>
            发现暗印 {count}/{SEALS.length}
          </span>
          <strong>{seal.title}</strong>
          <p>{seal.lesson}</p>
        </div>
        <span className={styles.toastTimer} style={{ animationDuration: `${TOAST_MS.seal}ms` }} />
      </div>
    );
  }

  const ach = getAchievement(toast.id);
  if (!ach) return null;
  return (
    <div className={styles.achToast} data-tier={ach.tier} role="status" onClick={() => dismiss(toast.key)}>
      <span className={styles.achIcon} aria-hidden="true">
        {ach.tier === 'secret' ? <Sparkles size={18} /> : <Trophy size={18} />}
      </span>
      <div className={styles.toastBody}>
        <span className={styles.toastKicker}>{ach.tier === 'secret' ? '隐藏成就解锁' : '成就解锁'}</span>
        <strong>{ach.title}</strong>
        <p>{ach.desc}</p>
      </div>
      <span className={styles.achSheen} aria-hidden="true" />
    </div>
  );
}

/** 全局趣味层：成就提示、按键彩蛋、X 光模式、控制台接口、收藏柜（按需懒加载） */
export function FunLayer() {
  const { pathname } = useLocation();
  const inLevel = pathname.startsWith('/play/');
  const toasts = useFunStore((s) => s.toasts);
  const clearToasts = useFunStore((s) => s.clearToasts);
  const xray = useFunStore((s) => s.xray);
  const vaultOpen = useFunStore((s) => s.vaultOpen);
  const setVaultOpen = useFunStore((s) => s.setVaultOpen);
  const [police, setPolice] = useState(false);
  const { schedule } = useTimers();

  useEffect(() => {
    setRewardFx((kind) => {
      const curPath = window.location.hash.replace(/^#/, '') || '/';
      if (curPath.startsWith('/play/')) return;
      if (kind === 'achievement') {
        fx.achievement();
        haptic([12, 40, 18]);
      } else if (kind === 'seal') {
        fx.seal();
        haptic([30, 50, 30]);
      } else {
        fx.whisper();
      }
    });
    installConsoleApi(() => window.location.hash.replace(/^#/, '') || '/');
    if (isNightOwl(new Date())) {
      const id = window.setTimeout(() => fun.unlock('night-owl'), 2500);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, []);

  useEffect(() => {
    if (inLevel && toasts.length > 0) clearToasts();
  }, [inLevel, toasts.length, clearToasts]);

  useEffect(() => {
    document.documentElement.dataset.xray = xray ? 'on' : 'off';
  }, [xray]);

  useEffect(() => {
    const hotline = createSequenceMatcher(['9', '6', '1', '1', '0']);
    const police110 = createSequenceMatcher(['1', '1', '0']);
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
      if (isTyping(e.target)) return;

      const isHotline = hotline(e.key);
      const is110 = police110(e.key);
      if (isHotline) {
        unlockAudio();
        fun.unlock('hotline');
        fun.whisper('96110：全国反诈预警劝阻专线。接到它，请一定接听。', 'good');
        return;
      }
      if (is110 && ['', '/'].includes(window.location.hash.replace(/^#/, ''))) {
        unlockAudio();
        fx.siren();
        haptic([80, 60, 80, 60, 80]);
        setPolice(true);
        schedule(() => setPolice(false), 1900, 'police-flash');
        fun.unlock('police');
        fun.whisper('遇到诈骗或已被骗，第一时间拨打 110 报警。', 'warn');
        return;
      }

      if ((e.key === 'v' || e.key === 'V') && !e.repeat) {
        unlockAudio();
        setVaultOpen(!useFunStore.getState().vaultOpen);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [schedule, setVaultOpen]);

  useEffect(() => {
    if (pathname.startsWith('/play/')) fun.unlock('first-step');
  }, [pathname]);

  const stack = inLevel ? [] : toasts.filter((t) => t.kind !== 'whisper');
  const whisper = inLevel ? [] : toasts.filter((t) => t.kind === 'whisper').slice(-1);

  return (
    <>
      {!inLevel && (
        <>
          <div className={styles.toastStack} aria-live="polite">
            {stack.map((t) => (
              <ToastCard key={t.key} toast={t} />
            ))}
          </div>
          <div className={styles.whisperStack} aria-live="polite">
            {whisper.map((t) => (
              <ToastCard key={t.key} toast={t} />
            ))}
          </div>
        </>
      )}

      {xray && (
        <div className={styles.xrayBadge} role="status">
          <Eye size={13} />
          <span>X 光模式</span>
        </div>
      )}

      {police && <div className={styles.police} data-strobe aria-hidden="true" />}

      {vaultOpen && (
        <Suspense fallback={null}>
          <Vault onClose={() => setVaultOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
