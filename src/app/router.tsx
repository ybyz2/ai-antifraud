import { createHashRouter, Navigate } from 'react-router';
import { RootLayout } from './RootLayout';
import { LandingPage } from '../features/landing/LandingPage';
import { LevelHost } from '../core/levels/LevelHost';
import { ResultPage } from '../features/result/ResultPage';
import { CasesPage } from '../features/cases/CasesPage';

export const router = createHashRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '/play/:levelId', element: <LevelHost /> },
      { path: '/result', element: <ResultPage /> },
      { path: '/cases', element: <CasesPage /> },
      { path: '/cases/:caseId', element: <CasesPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);
