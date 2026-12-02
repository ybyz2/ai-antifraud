import { createHashRouter, Navigate } from 'react-router';
import { RootLayout } from './RootLayout';
import { CasesRoute, LandingRoute, LevelRoute, ResultRoute } from './LazyRoutes';

export const router = createHashRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <LandingRoute /> },
      { path: '/play/:levelId', element: <LevelRoute /> },
      { path: '/result', element: <ResultRoute /> },
      { path: '/cases', element: <CasesRoute /> },
      { path: '/cases/:caseId', element: <CasesRoute /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);
