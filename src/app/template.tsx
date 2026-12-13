'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

export default function Template({ children }: { children: ReactNode }) {
  return <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0, transitionEnd: { transform: 'none' } }} transition={{ duration: 0.18, ease: 'easeOut' }}>{children}</motion.div>;
}
