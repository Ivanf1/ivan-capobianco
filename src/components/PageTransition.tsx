import { useLayoutEffect, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Navigation } from "../navigation/useNavigation";

export default function PageTransition({ navigation, onMount, children }: {
  navigation: Navigation;
  onMount: (navigation: Navigation) => void;
  children: ReactNode;
}) {
  const reducedMotion = useReducedMotion();
  // This boundary includes the header, rails and footer as well as the content.
  // Restore scroll before ANY part of the incoming page can paint/fade in.
  useLayoutEffect(() => onMount(navigation), [navigation, onMount]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.25, ease: "easeOut" }}>
      {children}
    </motion.div>
  );
}
