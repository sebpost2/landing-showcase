"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";

// reducedMotion="user" makes every motion component below honour the OS
// "reduce motion" setting: transform animations are skipped, opacity fades stay.
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
