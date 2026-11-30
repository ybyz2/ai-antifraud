import { useCallback } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router';
import { prefersReducedMotion } from './hooks';

type VtKind = 'iris' | 'fade';
type OriginLike = { clientX: number; clientY: number } | Element | null | undefined;

type DocWithVT = Document & {
  startViewTransition?: (cb: () => void) => { finished: Promise<void> };
};

let cleanupTimer = 0;

function resolveOrigin(origin: OriginLike): { x: number; y: number } {
  if (origin && 'clientX' in origin && (origin.clientX || origin.clientY)) {
    return { x: origin.clientX, y: origin.clientY };
  }
  if (origin && origin instanceof Element) {
    const r = origin.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  if (origin && 'currentTarget' in origin) {
    const t = (origin as unknown as { currentTarget: Element | null }).currentTarget;
    if (t instanceof Element) return resolveOrigin(t);
  }
  return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
}

function arm(kind: VtKind, origin: OriginLike) {
  const html = document.documentElement;
  const { x, y } = resolveOrigin(origin);
  html.style.setProperty('--vt-x', `${Math.round(x)}px`);
  html.style.setProperty('--vt-y', `${Math.round(y)}px`);
  html.dataset.vt = kind;
  window.clearTimeout(cleanupTimer);
  cleanupTimer = window.setTimeout(() => {
    delete html.dataset.vt;
  }, 1200);
}

export function supportsViewTransition(): boolean {
  return typeof document !== 'undefined' && Boolean((document as DocWithVT).startViewTransition) && !prefersReducedMotion();
}

/** Run a synchronous React state update inside a view transition. */
export function runViewTransition(update: () => void, kind: VtKind = 'fade', origin?: OriginLike) {
  const doc = document as DocWithVT;
  if (!supportsViewTransition() || !doc.startViewTransition) {
    update();
    return;
  }
  arm(kind, origin);
  try {
    doc.startViewTransition(() => {
      flushSync(update);
    });
  } catch {
    update();
  }
}

/** navigate() that opens the next page through an aperture centred on the click. */
export function useIrisNavigate() {
  const navigate = useNavigate();
  return useCallback(
    (to: string, origin?: OriginLike, kind: VtKind = 'iris') => {
      if (supportsViewTransition()) {
        arm(kind, origin);
        void navigate(to, { viewTransition: true });
      } else {
        void navigate(to);
      }
    },
    [navigate]
  );
}
