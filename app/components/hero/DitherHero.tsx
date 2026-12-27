"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import type { HeroData } from "../../data/types";
import { DitherImage } from "@/components/DitherImage";
import { archia, cabinetGrotesk } from "./heroFonts";

interface DitherHeroProps {
  data: HeroData;
  // When false (intro loader visible), the resolve animation and entrance
  // stay parked so the coarse→fine dither plays the moment the hero appears.
  active?: boolean;
  // Optimized Sanity background URL. Falls back to the self-hosted file so
  // the hero still renders if Sanity is unreachable.
  bgUrl?: string;
}

// ─── One orchestrated moment: the photo resolves from coarse to fine ─────────
// Resolution stays low at the end so the Bayer dot pitch remains chunky —
// this is what makes the dither read like the 1-bit reference halftone.
const RESOLVE_STEPS = [48, 96, 160, 240, 380];
const STEP_MS = 150;
const REVEAL_RADIUS = 240;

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

export default function DitherHero({ data, active = true, bgUrl }: DitherHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const colorRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const img = bgUrl || "/hero-image-3.png";

  const prefersReduce = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Coarse → fine dither once the loader lifts. Reduced motion stays parked at
  // the finest grain (resolved at render; no interval and no setState here).
  useEffect(() => {
    if (!active || prefersReduce()) return;
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setStep(i);
      if (i >= RESOLVE_STEPS.length - 1) window.clearInterval(id);
    }, STEP_MS);
    return () => window.clearInterval(id);
  }, [active]);

  // True-colour image is revealed through a soft circle that trails the pointer.
  useEffect(() => {
    const section = sectionRef.current;
    const layer = colorRef.current;
    if (!section || !layer) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = { x: 0, y: 0, r: 0 };
    const cur = { x: 0, y: 0, r: 0 };
    let raf = 0;

    const paint = () => {
      const k = reduce ? 1 : 0.14;
      cur.x += (target.x - cur.x) * k;
      cur.y += (target.y - cur.y) * k;
      cur.r += (target.r - cur.r) * k;
      layer.style.setProperty("--mx", `${cur.x}px`);
      layer.style.setProperty("--my", `${cur.y}px`);
      layer.style.setProperty("--mr", `${Math.max(0, cur.r)}px`);
      const settled =
        Math.abs(target.x - cur.x) < 0.5 &&
        Math.abs(target.y - cur.y) < 0.5 &&
        Math.abs(target.r - cur.r) < 0.5;
      raf = settled ? 0 : requestAnimationFrame(paint);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    const move = (e: PointerEvent) => {
      const b = section.getBoundingClientRect();
      target.x = e.clientX - b.left;
      target.y = e.clientY - b.top;
      kick();
    };
    const enter = (e: PointerEvent) => {
      const b = section.getBoundingClientRect();
      // Start the circle under the pointer so it grows in place.
      if (target.r === 0) {
        cur.x = target.x = e.clientX - b.left;
        cur.y = target.y = e.clientY - b.top;
      }
      target.r = REVEAL_RADIUS;
      kick();
    };
    const leave = () => {
      target.r = 0;
      kick();
    };

    section.addEventListener("pointermove", move);
    section.addEventListener("pointerenter", enter);
    section.addEventListener("pointerleave", leave);
    section.addEventListener("pointercancel", leave);
    return () => {
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerenter", enter);
      section.removeEventListener("pointerleave", leave);
      section.removeEventListener("pointercancel", leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  const finalRes = RESOLVE_STEPS[RESOLVE_STEPS.length - 1];
  // Parked coarse while the loader covers the screen, then steps up on reveal.
  const resolution = prefersReduce()
    ? finalRes
    : active
      ? RESOLVE_STEPS[Math.min(step, RESOLVE_STEPS.length - 1)]
      : RESOLVE_STEPS[0];
  // Keep the drawn canvas about the same size at every step so only the grain changes.
  const pixelation = Math.max(1, Math.round(finalRes / resolution));

  const mask = `radial-gradient(circle var(--mr, 0px) at var(--mx, 50%) var(--my, 50%), #000 55%, transparent 100%)`;

  return (
    <section
      ref={sectionRef}
      className={`${archia.className} relative w-full h-[85svh] min-h-[500px] md:h-[100svh] md:min-h-[600px] overflow-hidden bg-[#FAF6F1]`}
    >
      {/* Layer 1: 1-bit-style duotone (cream ↔ brown) dithered image */}
      <div className="absolute inset-0">
        <DitherImage
          src={img}
          resolution={resolution}
          pixelation={pixelation}
          quantization={2}
          contrast={1.4}
          brightness={-8}
          grayscale
          light="#FAF6F1"
          dark="#3D2B1F"
          objectFit="cover"
        />
      </div>

      {/* Layer 2: true-colour image, revealed under the pointer (desktop only) */}
      <div
        ref={colorRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden bg-cover bg-center bg-no-repeat sm:block"
        style={{
          backgroundImage: `url('${img}')`,
          WebkitMaskImage: mask,
          maskImage: mask,
        }}
      />

      {/* Layer 3: content */}
      <div className="relative z-10 max-w-[1400px] w-full mx-auto px-6 sm:px-12 lg:px-20 pt-32 md:pt-52">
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
    </section>
  );
}
