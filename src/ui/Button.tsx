import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';
import styles from './Button.module.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  /** Optional keyboard hint rendered as a keycap */
  kbd?: string;
  children: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', className, type = 'button', kbd, children, ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={clsx(styles.btn, styles[variant], styles[size], className)}
      {...rest}
    >
      <span className={styles.sheen} aria-hidden="true" />
      <span className={styles.label}>{children}</span>
      {kbd && (
        <span className={styles.kbd} aria-hidden="true">
          {kbd}
        </span>
      )}
    </button>
  );
});
