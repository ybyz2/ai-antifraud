import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import clsx from 'clsx';
import styles from './Dialog.module.css';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
  lightDismiss?: boolean;
}

/**
 * 基于原生 <dialog>.showModal()，不手动添加 role="dialog" / aria-modal / focus-trap。
 * 支持 Esc 退出及可选的点击遮罩关闭（PointerDown + PointerUp 均在外部时触发）。
 */
export function Dialog({
  open,
  onClose,
  title,
  children,
  className,
  lightDismiss = true,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const isOutside = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = ref.current;
    if (!dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  return (
    <dialog
      ref={ref}
      className={clsx('ui-dialog', styles.dialog, className)}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => {
        if (ref.current) ref.current.returnValue = '';
        onClose();
      }}
      onPointerDown={(e) => {
        pressedOutsideRef.current = lightDismiss && isOutside(e);
      }}
      onPointerUp={(e) => {
        if (lightDismiss && pressedOutsideRef.current && isOutside(e)) {
          onClose();
        }
        pressedOutsideRef.current = false;
      }}
    >
      <div className={styles.header}>
        <h1 id={titleId} className={styles.title}>
          {title}
        </h1>
        <button
          type="button"
          className={styles.closeBtn}
          aria-label="关闭"
          onClick={onClose}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className={styles.body}>{children}</div>
    </dialog>
  );
}
