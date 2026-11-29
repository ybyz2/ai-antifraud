import type { ReactNode } from 'react';
import clsx from 'clsx';
import { useClueContext } from './ClueContext';
import styles from './Clue.module.css';

interface ClueProps {
  id: string;
  children: ReactNode;
  className?: string;
  inline?: boolean;
  /** 包裹内部已有原生 <button> 时设为 true，避免嵌套交互控件 */
  passive?: boolean;
  /** 可选自定义点击回调（不影响标出破绽） */
  onInspect?: () => void;
}

export function Clue({
  id,
  children,
  className,
  inline = false,
  passive = false,
  onInspect,
}: ClueProps) {
  const ctx = useClueContext();
  const found = ctx?.foundIds.includes(id) ?? false;
  const showHint = Boolean(ctx?.hintActive && !found);

  const handleInteract = () => {
    ctx?.onMarkClue(id);
    onInspect?.();
  };

  const Tag = inline ? 'span' : 'div';

  if (passive) {
    return (
      <Tag
        className={clsx(styles.clue, found && styles.found, className)}
        data-clue-id={id}
        data-found={found ? 'true' : undefined}
        data-hint={showHint ? 'true' : undefined}
        onClickCapture={handleInteract}
      >
        {children}
        {showHint && <span className={styles.hintDot} aria-hidden="true" />}
      </Tag>
    );
  }

  return (
    <Tag
      className={clsx(styles.clue, found && styles.found, className)}
      data-clue-id={id}
      data-found={found ? 'true' : undefined}
      data-hint={showHint ? 'true' : undefined}
      role="button"
      tabIndex={0}
      aria-pressed={found}
      onClick={handleInteract}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleInteract();
        }
      }}
    >
      {children}
      {showHint && <span className={styles.hintDot} aria-hidden="true" />}
    </Tag>
  );
}
