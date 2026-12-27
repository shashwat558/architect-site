"use client";

import { useState, useEffect, useCallback } from "react";
import { AnimatePresence } from "motion/react";
import dynamic from "next/dynamic";
import { Suspense } from "react";
import { getActiveLoader } from "./components/loaders/loaderConfig";
import { markIntroSeen, useIntroSeen } from "./lib/intro";
// Only the live hero is imported: importing every variant shipped ~2k lines of
// unused WebGL to every visitor. Alternatives live beside it in
// ./components/hero (InkRidgesHero, DitherHero, PoeticHero) — swap this import.
import Hero from "./components/hero/InkSkylineHero";
import { Testimonials } from "./components/sections";
import type {
  HeroData,
  PillarsSectionData,
  ProjectCTAData,
  ProjectsSectionData,
  TestimonialsSectionData,
} from "./data/types";

// Below-fold sections are code-split but still server-rendered (no CLS).
const Projects = dynamic(() => import("./components/sections/Projects"), {
  loading: () => <div className="h-24" />,
});
const Pillars = dynamic(() => import("./components/sections/Pillars"), {
  loading: () => <div className="h-24" />,
});
const ProjectCTA = dynamic(() => import("./components/sections/ProjectCTA"), {
  loading: () => <div className="h-24" />,
});

const ActiveLoader = getActiveLoader();

type HomeClientProps = {
  heroData: HeroData;
  /** Optimized Sanity hero background URL (optional — falls back to static). */
  heroBgUrl?: string;
  /** Live hero carousel slides (optional — falls back to static local set). */
  heroSlides?: { src: string; caption: string }[];
  projectsSectionData: ProjectsSectionData;
  pillarsSectionData: PillarsSectionData;
  testimonialsSectionData: TestimonialsSectionData;
  projectCTAData: ProjectCTAData;
};

export default function HomeClient({
  heroData,
  heroBgUrl,
  projectsSectionData,
  pillarsSectionData,
  testimonialsSectionData,
  projectCTAData,
}: HomeClientProps) {
  // The intro plays once per session. Coming back to "/" (client navigation
  // or reload) skips straight to the page.
  const introSeen = useIntroSeen();
  const [introDone, setIntroDone] = useState(false);
  const loading = !introSeen && !introDone;

  const finishIntro = useCallback(() => {
    markIntroSeen();
    setIntroDone(true);
  }, []);

  // Lock scroll (body + Lenis) only while the intro is actually on screen.
  // Without stopping Lenis, wheel input queues during the intro and releases
  // as a jump the moment the loader lifts.
  useEffect(() => {
    if (!loading) return;
    document.body.style.overflow = "hidden";
    window.dispatchEvent(new CustomEvent("lenis:stop"));
    return () => {
      document.body.style.overflow = "";
      window.dispatchEvent(new CustomEvent("lenis:start"));
    };
  }, [loading]);

  return (
    <div className="min-h-screen bg-transparent relative">
      <AnimatePresence mode="wait">
        {loading && <ActiveLoader onComplete={finishIntro} />}
      </AnimatePresence>

      <div
        data-intro-gate
        className={
          loading
            ? "opacity-0 invisible"
            : "opacity-100 visible transition-opacity duration-500"
        }
      >
        <main>
          {/* The WebGL hero mounts once the intro is gone so its brush-in
              paints on screen instead of behind the loader. On return visits
              there is no intro, so it mounts immediately. */}
          {!loading ? (
            <div className="relative w-full overflow-hidden">
              <Hero data={heroData} active bgUrl={heroBgUrl} />
            </div>
          ) : (
            <div className="h-[88svh] md:h-[100svh]" aria-hidden="true" />
          )}

          <Suspense fallback={<div className="h-24" />}>
            <Projects data={projectsSectionData} />
          </Suspense>
          {/* Not wrapped in .cv-auto: content-visibility skips layout for
              off-screen content, so its scroll-reveal observers could miss
              a fast scroll and leave the section invisible. */}
          <Suspense fallback={<div className="h-24" />}>
            <Pillars data={pillarsSectionData} />
          </Suspense>
          <Testimonials data={testimonialsSectionData} />
          <Suspense fallback={<div className="h-24" />}>
            <ProjectCTA data={projectCTAData} />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
