'use client';

import { motion } from 'framer-motion';

/**
 * Route transition: each page fades in. Opacity only, on purpose: a transform
 * or filter here would become the containing block for position:fixed
 * descendants and break GSAP's pinned 3D stage on the home page.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, ease: 'easeOut' }}>
      {children}
    </motion.div>
  );
}
