"use client";

import Link from "next/link";
import { motion } from "motion/react";
import type { HeroData } from "../../data/types";
import InkRidges from "@/components/ui/ink-ridges";
import { archia, cabinetGrotesk } from "./heroFonts";

interface InkRidgesHeroProps {
  data: HeroData;
  // When false (intro loader visible), the entrance stays parked. The landscape
  // itself is re-keyed to `active` so its brush-in paints the moment the hero
  // actually appears instead of finishing behind the loader.
  active?: boolean;
}

// ─── Animation variants (transform + opacity only — see PoeticHero note) ────
const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
};

const slideUp = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] as const },
  },
};

export default function InkRidgesHero({ data, active = true }: InkRidgesHeroProps) {
  return (
    <InkRidges
      // Re-mount when the loader lifts so the ridges brush in live.
      key={active ? "hero-live" : "hero-hold"}
      layers={4}
      seed={42}
      horizon={0.62}
      mist={0.65}
      drift={0.05}
      parallax={0.03}
      paintIn={2600}
      sun
      sunPosition={[0.76, 0.72]}
      sunSize={0.09}
      sunColor="#D97706"
      moon={false}
      scrollDepth={0.35}
      inkColor="#3D2B1F"
      grain={0.35}
      clouds={0.3}
      glow={0.5}
      birds={5}
      birdsEvery={16}
      className={`${archia.className} h-[85svh] min-h-[500px] md:h-[100svh] md:min-h-[600px] w-full bg-[#FAF6F1] text-[#3D2B1F]`}
      label="Layered mountain ridges drawn in ink with mist drifting between them"
    >
      <div className="relative w-full h-full mx-auto max-w-[1400px] px-6 sm:px-12 lg:px-20 pt-32 md:pt-52">
        <motion.div
          className="max-w-3xl flex flex-col items-start text-left"
          variants={staggerContainer}
          initial="hidden"
          animate={active ? "visible" : "hidden"}
        >
          <motion.p
            variants={slideUp}
            className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-[#D97706]"
          >
            Architects &amp; Interior Designers, Bhopal
          </motion.p>

          <h1
            className={`${cabinetGrotesk.className} mt-4 leading-[1.02] tracking-tight text-[#3D2B1F]`}
          >
            <span className="block pb-1">
              <motion.span
                variants={slideUp}
                className="inline-block text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold"
              >
                {data.headline}
              </motion.span>
            </span>
            <span className="block pt-1">
              <motion.span
                variants={slideUp}
                className="inline-block text-2xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl italic font-semibold text-[#D97706]"
              >
                {data.highlighted}
              </motion.span>
            </span>
          </h1>

          <motion.p
            variants={slideUp}
            className="mt-5 max-w-md text-sm sm:text-base leading-relaxed text-[#3D2B1F]/70"
          >
            {data.description}
          </motion.p>

          <motion.div variants={slideUp} className="mt-8 flex items-center gap-6">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-[40px] bg-[#D97706] text-white text-sm font-bold tracking-wide shadow-[0_8px_20px_rgba(217,119,6,0.3)] transition-all duration-300 hover:bg-[#B45309] hover:-translate-y-[2px] hover:shadow-[0_16px_32px_rgba(180,83,9,0.35)] active:translate-y-0 active:scale-[0.98]"
            >
              View Our Projects
              <motion.svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                whileHover={{ x: 2, y: -2 }}
              >
                <path d="M7 17L17 7M17 7H7M17 7V17" />
              </motion.svg>
            </Link>
            <Link
              href="/contact"
              className="text-sm font-bold text-[#3D2B1F] underline decoration-[#D97706] decoration-2 underline-offset-8 transition-colors hover:text-[#D97706]"
            >
              Get in Touch
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </InkRidges>
  );
}
