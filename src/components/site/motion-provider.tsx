"use client";
import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/** Global motion settings: honours the OS "reduce motion" preference. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.7 }}>
      {children}
    </MotionConfig>
  );
}
