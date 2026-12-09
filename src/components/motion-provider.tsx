"use client";

import { MotionConfig } from "motion/react";

// One place for the rule every animation follows: respect the visitor's reduced-motion setting
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
