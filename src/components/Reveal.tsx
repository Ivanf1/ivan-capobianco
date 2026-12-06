import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/** Shared, once-only section entrance. Native scrolling stays untouched. */
export default function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return <motion.div className={className} initial={reduced ? false : { opacity: 0, y: 32 }}
    whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: reduced ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}>
    {children}
  </motion.div>;
}
