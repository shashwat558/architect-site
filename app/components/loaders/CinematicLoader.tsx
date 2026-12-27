"use client";

import { motion } from "motion/react";
import { useEffect } from "react";
import GrainGradient from "../ui/GrainGradient";

const EASE = [0.16, 1, 0.3, 1] as const;
const LETTERS = ["A", "D", ".", "R", "S"];

/**
 * Session intro: the wordmark is drafted in, a rule is drawn under it, and the
 * studio line types up beneath. ~1.9s total, then a short fade so the hero
 * entrance never overlaps a long exit on the main thread.
 */
export default function CinematicLoader({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(onComplete, reduced ? 150 : 1900);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      data-intro-loader
      role="status"
      aria-label="Loading Ad.Rs Design Studio"
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-black text-[#FAF6F1]"
      exit={{ opacity: 0, transition: { duration: 0.45, ease: "easeInOut" } }}
    >
      <GrainGradient tone="night" />

      <div className="relative flex flex-col items-center">
        <div className="flex items-end" aria-hidden="true">
          {LETTERS.map((ch, i) => (
            <span key={i} className="block overflow-hidden pb-[0.06em]">
              <motion.span
                className={`block font-display font-bold leading-[0.85] tracking-[-0.04em] text-[clamp(4.5rem,3rem+9vw,10rem)] ${
                  ch === "." ? "text-[#D97706]" : ""
                }`}
                initial={{ y: "105%" }}
                animate={{ y: "0%" }}
                transition={{ delay: 0.15 + i * 0.07, duration: 0.85, ease: EASE }}
              >
                {ch}
              </motion.span>
            </span>
          ))}
        </div>

        <motion.div
          aria-hidden="true"
          className="mt-6 h-px w-[min(260px,60vw)] origin-left bg-[#D97706]"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.55, duration: 0.9, ease: EASE }}
        />

        <motion.div
          className="mt-5 flex w-[min(260px,60vw)] items-center justify-between t-caption text-[#FAF6F1]/55"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85, duration: 0.6, ease: "easeOut" }}
        >
          <span>Design Studio</span>
          <span>Bhopal</span>
        </motion.div>
      </div>

      <motion.span
        aria-hidden="true"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 t-caption text-[#FAF6F1]/30"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.6 }}
      >
        23.25° N · 77.41° E
      </motion.span>
    </motion.div>
  );
}
