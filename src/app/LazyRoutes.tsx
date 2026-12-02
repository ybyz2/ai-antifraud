import { lazy, Suspense, type ReactNode } from 'react';

const LandingPage = lazy(() =>
  import('../features/landing/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const LevelHost = lazy(() =>
  import('../core/levels/LevelHost').then((m) => ({ default: m.LevelHost }))
);
const ResultPage = lazy(() =>
  import('../features/result/ResultPage').then((m) => ({ default: m.ResultPage }))
);
const CasesPage = lazy(() =>
  import('../features/cases/CasesPage').then((m) => ({ default: m.CasesPage }))
);

function RouteGate({ children }: { children: ReactNode }) {
  return <Suspense fallback={null}>{children}</Suspense>;
}

export function LandingRoute() {
  return (
    <RouteGate>
      <LandingPage />
    </RouteGate>
  );
}

export function LevelRoute() {
  return (
    <RouteGate>
      <LevelHost />
    </RouteGate>
  );
}

export function ResultRoute() {
  return (
    <RouteGate>
      <ResultPage />
    </RouteGate>
  );
}

export function CasesRoute() {
  return (
    <RouteGate>
      <CasesPage />
    </RouteGate>
  );
}
