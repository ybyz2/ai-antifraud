import { useEffect, useId, useRef, useState } from 'react';
import { Lock, Sparkles, Trophy, X } from 'lucide-react';
import { ACHIEVEMENTS, SEALS } from '../core/fun/achievements';
import { useFunStore } from '../core/fun/store';
import { useTimers } from '../core/hooks/useTimers';
import { fx } from '../core/audio/sfx';
import styles from './Vault.module.css';

const TIER_LABEL = { bronze: '铜', silver: '银', gold: '金', secret: '隐' } as const;

function isOutsideRect(e: PointerEvent, el: HTMLElement): boolean {
  const r = el.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
}

/** 幻局收藏柜：原生顶层模态 <dialog>（自带焦点管理、Esc 关闭、backdrop 隔离与滚动约束） */
export function Vault({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const unlocked = useFunStore((s) => s.unlocked);
  const seals = useFunStore((s) => s.seals);
  const resetFun = useFunStore((s) => s.resetFun);
  const [tab, setTab] = useState<'seals' | 'achievements'>('seals');
  const [confirmReset, setConfirmReset] = useState(false);
  const { schedule, cancel } = useTimers();

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    fx.whoosh();
    if (!dialog.open) {
      // 原生 showModal 不可用或被浏览器内嵌环境拦截时，退回普通 open 属性；
      // CSS 会把 [open] 固定到视口正中，保证任何环境都能看见收藏柜。
      try {
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', '');
        }
      } catch {
        dialog.setAttribute('open', '');
      }
    }

    const handleClose = () => onCloseRef.current();
    dialog.addEventListener('close', handleClose);

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      if (dialog.open) {
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
      }
      onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);

    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = 'hidden';

    // 针对尚未原生支持 <dialog closedby="any"> 的浏览器（如 Safari）提供点击外部关闭回退
    let removeLightDismiss: (() => void) | undefined;
    const supportsClosedBy = typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype;
    if (!supportsClosedBy) {
      let pressedOutside = false;
      const onDown = (e: PointerEvent) => {
        pressedOutside = isOutsideRect(e, dialog);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && isOutsideRect(e, dialog)) {
          if (typeof dialog.close === 'function') dialog.close();
          else onCloseRef.current();
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      document.addEventListener('pointerdown', onDown, true);
      document.addEventListener('pointerup', onUp, true);
      removeLightDismiss = () => {
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
        document.removeEventListener('pointerdown', onDown, true);
        document.removeEventListener('pointerup', onUp, true);
      };
    }

    return () => {
      window.removeEventListener('keydown', onKey);
      root.style.overflow = prevOverflow;
      dialog.removeEventListener('close', handleClose);
      removeLightDismiss?.();
      if (dialog.open) {
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
      }
    };
  }, []);

  const requestClose = () => {
    const dialog = dialogRef.current;
    if (dialog && dialog.open && typeof dialog.close === 'function') {
      dialog.close();
    } else {
      onClose();
    }
  };

  const achCount = ACHIEVEMENTS.filter((a) => unlocked[a.id]).length;
  const sealCount = SEALS.filter((s) => seals[s.id]).length;

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <header className={styles.head}>
        <div>
          <span className={styles.kicker}>VAULT</span>
          <h1 id={titleId} className={styles.title}>
            幻局收藏柜
          </h1>
        </div>
        <button type="button" className={styles.close} onClick={requestClose} aria-label="关闭收藏柜" autoFocus>
          <X size={16} aria-hidden="true" />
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
        <span className={styles.footHint}>
          按 <kbd>V</kbd> 随时打开收藏柜
        </span>
        <button
          type="button"
          className={styles.reset}
          data-armed={confirmReset ? 'true' : 'false'}
          onClick={() => {
            if (!confirmReset) {
              setConfirmReset(true);
              schedule(() => setConfirmReset(false), 2600, 'vault-reset');
              return;
            }
            cancel('vault-reset');
            resetFun();
            setConfirmReset(false);
          }}
        >
          {confirmReset ? '再点一次确认清空' : '清空收藏'}
        </button>
      </footer>
    </dialog>
  );
}
