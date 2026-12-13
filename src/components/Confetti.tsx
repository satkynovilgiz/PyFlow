'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';

const colors = ['#7c5cff', '#22c55e', '#f59e0b', '#a855f7', '#38bdf8'];
export function Confetti() {
  const still = useReducedMotion();
  const [pieces] = useState(() => Array.from({ length: 36 }, (_, index) => ({ x: (Math.random() - 0.5) * 340, y: -40 - Math.random() * 110, turn: Math.random() * 540, color: colors[index % colors.length], wait: Math.random() * 0.12 })));
  if (still) return null;
  return <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-12 z-10">{pieces.map((piece, index) =>
    <motion.span key={index} className="absolute h-2.5 w-1.5 rounded-[2px]" style={{ background: piece.color }} initial={{ x: 0, y: 0, opacity: 1 }}
      animate={{ x: piece.x, y: [0, piece.y, piece.y + 260], rotate: piece.turn, opacity: [1, 1, 0] }} transition={{ duration: 1.5, delay: piece.wait, ease: 'easeOut', times: [0, 0.35, 1] }} />)}</div>;
}
