import { useState, type ReactNode } from 'react';
import { X, ZoomIn, ZoomOut } from 'lucide-react';
import styles from './ChatApp.module.css';

interface ImageLightboxProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function ImageLightbox({
  open,
  onClose,
  title,
  children,
  footer,
}: ImageLightboxProps) {
  const [zoomed, setZoomed] = useState(false);

  if (!open) return null;

  return (
    <div className={styles.lightboxBackdrop} role="dialog" aria-label={title || '查看大图'}>
      <div className={styles.lightboxTop}>
        <span className={styles.lightboxTitle}>{title}</span>
        <div className={styles.lightboxTopActions}>
          <button
            type="button"
            className={styles.lightboxIconBtn}
            aria-label={zoomed ? '还原大小' : '放大查看'}
            onClick={() => setZoomed((z) => !z)}
          >
            {zoomed ? <ZoomOut size={18} aria-hidden="true" /> : <ZoomIn size={18} aria-hidden="true" />}
          </button>
          <button
            type="button"
            className={styles.lightboxIconBtn}
            aria-label="关闭大图"
            onClick={onClose}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className={styles.lightboxBody}>
        <div className={zoomed ? styles.lightboxZoomed : styles.lightboxNormal}>
          {children}
        </div>
      </div>

      {footer && <div className={styles.lightboxFooter}>{footer}</div>}
    </div>
  );
}
