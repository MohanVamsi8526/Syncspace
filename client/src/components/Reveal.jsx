
import { motion, useReducedMotion } from "framer-motion";

export default function Reveal({
  children,
  direction = "up",
  delay = 0,
  duration = 0.85,
  className = "",
}) {
  const reduceMotion = useReducedMotion();

  const effects = {
    up: { y: 42, opacity: 0 },
    down: { y: -30, opacity: 0 },
    left: { x: -45, opacity: 0 },
    right: { x: 45, opacity: 0 },
    scale: { scale: 0.94, opacity: 0 },
    fade: { opacity: 0 },
  };

  return (
    <motion.div
      className={className}
      initial={
        reduceMotion
          ? false
          : effects[direction] || effects.up
      }
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
      }}
      viewport={{
        once: true,
        amount: 0.08,
      }}
      transition={{
        duration: reduceMotion ? 0 : duration,
        delay: reduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
