import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { prefersReducedMotion } from './hooks';
import styles from './Cursor.module.css';

const INTERACTIVE = 'a, button, [role="button"], [data-cursor="link"], label, summary';

/**
 * Two-part cursor: a precise dot and a lagging lens ring.
 * Disabled inside levels (the simulated apps need their native cursor),
 * and hidden over anything marked data-cursor="hide" (the loupe stage has its own lens).
 */
export function Cursor() {
  const { pathname } = useLocation();
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const enabled =
    typeof window !== 'undefined' &&
    !pathname.startsWith('/play') &&
    window.matchMedia('(pointer: fine)').matches &&
    !prefersReducedMotion();

  useEffect(() => {
    const html = document.documentElement;
    if (!enabled) {
      delete html.dataset.cursor;
      return;
    }
    html.dataset.cursor = 'on';

    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!dot || !ring || !label) return;

    const pos = { x: -100, y: -100, rx: -100, ry: -100 };
    let raf = 0;
    let visible = false;

    const loop = () => {
      pos.rx += (pos.x - pos.rx) * 0.2;
      pos.ry += (pos.y - pos.ry) * 0.2;
      dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      ring.style.transform = `translate3d(${pos.rx.toFixed(1)}px, ${pos.ry.toFixed(1)}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        visible = true;
        pos.rx = pos.x;
        pos.ry = pos.y;
        ring.dataset.visible = 'true';
        dot.dataset.visible = 'true';
      }
      const target = e.target as Element | null;
      const hidden = target?.closest('[data-cursor="hide"], input, textarea');
      const hit = target?.closest(INTERACTIVE) as HTMLElement | null;
      const state = hidden ? 'hidden' : hit ? ((hit as HTMLButtonElement).disabled ? 'disabled' : 'link') : 'idle';
      ring.dataset.state = state;
      dot.dataset.state = state;
      const text = hit?.getAttribute('data-cursor-label') ?? '';
      if (label.textContent !== text) label.textContent = text;
      ring.dataset.labelled = text ? 'true' : 'false';
    };
    const onDown = () => (ring.dataset.down = 'true');
    const onUp = () => (ring.dataset.down = 'false');
    const onLeave = () => {
      visible = false;
      ring.dataset.visible = 'false';
      dot.dataset.visible = 'false';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      delete html.dataset.cursor;
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div ref={ringRef} className={styles.ring} aria-hidden="true">
        <span className={styles.ringInner} />
        <span ref={labelRef} className={styles.label} />
      </div>
      <div ref={dotRef} className={styles.dot} aria-hidden="true" />
    </>
  );
}
