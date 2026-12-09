"use client";

import { MotionConfig, motion } from "motion/react";

const ease = [0.23, 1, 0.32, 1] as const; // same curve as --ease-out-strong
// Start when the element is 15% into the screen, and only the first time
const viewport = { once: true, margin: "0px 0px -15% 0px" };

type Props = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  // "span" for use inside headings, where a div is invalid HTML
  as?: "div" | "span";
};

// Fades and lifts content into place
export function Reveal({ children, className, delay = 0, as = "div" }: Props) {
  const Tag = as === "span" ? motion.span : motion.div;
  return (
    <MotionConfig reducedMotion="user">
      <Tag
        className={className}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewport}
        transition={{ duration: 0.7, ease, delay }}
      >
        {children}
      </Tag>
    </MotionConfig>
  );
}

// Photos: uncovered top to bottom while the image settles from a slight zoom.
// The outer div watches the viewport: a fully clipped element never counts as "in view".
export function RevealImage({ children, className, delay = 0 }: Omit<Props, "as">) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div className={className} initial="hidden" whileInView="shown" viewport={viewport}>
        <motion.div
          className="size-full"
          variants={{ hidden: { clipPath: "inset(0 0 100% 0)" }, shown: { clipPath: "inset(0 0 0% 0)" } }}
          transition={{ duration: 1.1, ease, delay }}
        >
          <motion.div
            className="relative size-full"
            variants={{ hidden: { scale: 1.08 }, shown: { scale: 1 } }}
            transition={{ duration: 1.4, ease, delay }}
          >
            {children}
          </motion.div>
        </motion.div>
      </motion.div>
    </MotionConfig>
  );
}
