'use client';

import { MotionConfig } from 'framer-motion';
import type { ReactNode } from 'react';

/** Framer Motion respects the user's reduced-motion setting site-wide. */
export default function Providers({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
