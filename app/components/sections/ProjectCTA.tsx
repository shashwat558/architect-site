"use client";

import Link from "next/link";
import { motion } from "motion/react";
import type { ProjectCTAData } from "../../data/types";
import GrainGradient from "../ui/GrainGradient";

export type ProjectCTAProps = {
  data: ProjectCTAData;
};

const EASE = [0.16, 1, 0.3, 1] as const;

export default function ProjectCTA({ data }: ProjectCTAProps) {
  return (
    <section aria-labelledby="cta-title" className="py-16 md:py-24">
      <div className="shell">
        <motion.div
          className="relative isolate overflow-hidden px-6 py-20 text-center text-[#FAF6F1] md:py-32"
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1, ease: EASE }}
        >
          <GrainGradient tone="ember" />

          <p className="t-eyebrow text-[#FAF6F1]/55">{data.footerLabel.replace(/[()]/g, "").trim() || "Start a project"}</p>
          <h2 id="cta-title" className="mx-auto mt-6 max-w-[18ch] t-h2 !text-[clamp(2.25rem,1.4rem+3.6vw,5rem)]">
            {data.headline} <span className="t-accent text-[#F0B266]">{data.subheadline}</span>
          </h2>
          <p className="mx-auto mt-6 max-w-[46ch] t-lead text-[#FAF6F1]/70">{data.description}</p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href={data.ctaHref} className="btn btn-accent">
              {data.ctaLabel}
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M7 17L17 7M17 7H7M17 7V17" />
              </svg>
            </Link>
            <Link
              href="/process"
              className="btn border border-[#FAF6F1]/25 text-[#FAF6F1] hover:border-[#FAF6F1] hover:bg-[#FAF6F1] hover:text-[#3D2B1F]"
            >
              See how we work
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
