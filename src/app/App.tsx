import { MotionConfig } from 'motion/react';
import { RouterProvider } from 'react-router';
import { router } from './router';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="cinema-overlay" aria-hidden="true" />
      <RouterProvider router={router} />
    </MotionConfig>
  );
}
