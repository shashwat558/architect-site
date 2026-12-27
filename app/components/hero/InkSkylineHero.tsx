"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { HeroData } from "../../data/types";
import InkSkyline from "@/components/ui/ink-skyline";

interface InkSkylineHeroProps {
  data: HeroData;
  /** When false the entrance stays parked (used while an intro covers the page). */
  active?: boolean;
  /** Accepted for parity with the other hero variants; the skyline is drawn, not photographed. */
  bgUrl?: string;
}

const EASE = [0.16, 1, 0.3, 1] as const;

// Transform + opacity only — animating filters repaints the whole hero.
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } },
};
const rise = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
};
const lineMask = {
  hidden: { y: "105%" },
  visible: { y: "0%", transition: { duration: 1.05, ease: EASE } },
};

// On tall phone frames the sun would land behind the headline; lift it into
// the open sky above the text instead.
function useNarrow() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setNarrow(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return narrow;
}

const SUN_WIDE: [number, number] = [0.74, 0.72];
const SUN_NARROW: [number, number] = [0.82, 0.85];

export default function InkSkylineHero({ data, active = true }: InkSkylineHeroProps) {
  const narrow = useNarrow();
  return (
    <InkSkyline
      layers={4}
      seed={7}
      horizon={0.6}
      mist={0.55}
      drift={0.05}
      parallax={0.03}
      paintIn={1800}
      sun
      sunPosition={narrow ? SUN_NARROW : SUN_WIDE}
      sunSize={narrow ? 0.055 : 0.09}
      sunColor="#D97706"
      moon={false}
      scrollDepth={0.35}
      inkColor="#3D2B1F"
      grain={0.35}
      clouds={0.3}
      glow={0.5}
      birds={5}
      birdsEvery={16}
      dprCap={1.25}
      maxPixels={1_100_000}
      className="h-[88svh] min-h-[560px] md:h-[100svh] md:min-h-[640px] w-full bg-[#FAF6F1] text-[#3D2B1F]"
      label="Layered city skyline drawn in ink with mist drifting between the buildings"
    >
      <div className="shell relative h-full pt-[clamp(7rem,5rem+8vh,12.5rem)]">
        <motion.div
          className="flex max-w-[52rem] flex-col items-start"
          variants={stagger}
          initial="hidden"
          animate={active ? "visible" : "hidden"}
        >
          <motion.p variants={rise} className="flex items-center gap-3 whitespace-nowrap t-eyebrow text-[#B45309]">
            <span aria-hidden="true" className="h-px w-8 bg-current" />
            <span className="sm:hidden">Architects · Bhopal</span>
            <span className="hidden sm:inline">Architects &amp; Interior Designers · Bhopal</span>
          </motion.p>

          <h1 className="mt-6 t-display text-[#3D2B1F]">
            <span className="block overflow-hidden pb-[0.08em]">
              <motion.span variants={lineMask} className="block">
                {data.headline}
              </motion.span>
            </span>
            <span className="-mt-[0.08em] block overflow-hidden pb-[0.12em]">
              <motion.span variants={lineMask} className="block t-accent text-[#D97706]">
                {data.highlighted}
              </motion.span>
            </span>
          </h1>

          <motion.p
            variants={rise}
            className="mt-6 max-w-[34ch] t-lead text-[#3D2B1F]/75"
          >
            {data.description}
          </motion.p>

          <motion.div
            variants={rise}
            className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4"
          >
            <Link href="/projects" className="btn btn-accent">
              View our work
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M7 17L17 7M17 7H7M17 7V17" />
              </svg>
            </Link>
            <Link
              href="/contact"
              className="btn border border-[#3D2B1F]/25 bg-[#FAF6F1]/60 text-[#3D2B1F] backdrop-blur-[2px] hover:border-[#3D2B1F] hover:bg-[#3D2B1F] hover:text-[#FAF6F1]"
            >
              Start a project
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </InkSkyline>
  );
}
