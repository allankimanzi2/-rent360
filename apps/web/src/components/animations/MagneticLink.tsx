"use client";

import type { ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "motion/react";

export default function MagneticLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, {
    stiffness: 180,
    damping: 18,
  });

  const springY = useSpring(y, {
    stiffness: 180,
    damping: 18,
  });

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.a
      href={href}
      className={className}
      style={{
        x: reduce ? 0 : springX,
        y: reduce ? 0 : springY,
      }}
      onPointerMove={(event) => {
        if (reduce || event.pointerType !== "mouse") return;

        const rect = event.currentTarget.getBoundingClientRect();

        x.set(
          (event.clientX - rect.left - rect.width / 2) * 0.15
        );

        y.set(
          (event.clientY - rect.top - rect.height / 2) * 0.15
        );
      }}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onBlur={reset}
      whileTap={reduce ? undefined : { scale: 0.97 }}
    >
      {children}
    </motion.a>
  );
}
