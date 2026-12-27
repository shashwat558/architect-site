"use client";

import Link from "next/link";
import { motion } from "motion/react";
import GrainGradient from "./components/ui/GrainGradient";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-[100svh] items-center overflow-hidden pt-24">
      <GrainGradient tone="paper" />

      <div className="shell relative text-center">
        <motion.p
          className="t-caption text-[#B45309]"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
        >
          Error 404 · Sheet not found
        </motion.p>
        <motion.p
          aria-hidden="true"
          className="mt-4 font-display font-bold leading-[0.8] tracking-[-0.06em] text-[clamp(7rem,4rem+18vw,17rem)] text-[#3D2B1F]/[0.08]"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.05, ease: EASE }}
        >
          404
        </motion.p>
        <motion.div
          className="-mt-[clamp(2.5rem,1.5rem+4vw,5.5rem)]"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.15, ease: EASE }}
        >
          <h1 className="t-h2 text-[#3D2B1F]">
            This room <span className="t-accent text-[#B45309]">hasn&rsquo;t been built.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-[42ch] t-lead text-[#6B5B4F]">
            The page you&rsquo;re looking for doesn&rsquo;t exist, or has moved. Let&rsquo;s get you back to familiar ground.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/" className="btn btn-solid">Back to home</Link>
            <Link href="/projects" className="btn btn-outline">Browse the work</Link>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
