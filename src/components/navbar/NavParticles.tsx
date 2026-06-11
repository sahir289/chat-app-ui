"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

type NavParticlesProps = {
  active: boolean;
};

const PARTICLES = [
  { id: 1, x: "6%", y: "50%", delay: 0, dx: -5, dy: -6 },
  { id: 2, x: "20%", y: "20%", delay: 0.03, dx: -2, dy: -8 },
  { id: 3, x: "46%", y: "14%", delay: 0.01, dx: 0, dy: -7 },
  { id: 4, x: "76%", y: "18%", delay: 0.02, dx: 3, dy: -8 },
  { id: 5, x: "94%", y: "50%", delay: 0.04, dx: 4, dy: -5 },
];

export default function NavParticles({ active }: NavParticlesProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) return null;

  return (
    <AnimatePresence>
      {active && (
        <motion.span
          key="nav-particles"
          className="pointer-events-none absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          aria-hidden
        >
          {PARTICLES.map((particle) => (
            <motion.span
              key={particle.id}
              className="absolute h-1 w-1 rounded-full bg-[#f59e0b]/80"
              style={{ left: particle.x, top: particle.y }}
              initial={{ opacity: 0, scale: 0.7, x: 0, y: 0 }}
              animate={{ opacity: [0, 0.85, 0], scale: [0.7, 1, 0.85], x: [0, particle.dx], y: [0, particle.dy] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, delay: particle.delay, ease: "easeOut" }}
            />
          ))}
        </motion.span>
      )}
    </AnimatePresence>
  );
}
