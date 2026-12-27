"use client";

import Link from "next/link";
import { motion } from "motion/react";
import type { PillarItem, PillarsSectionData } from "../../data/types";
import SectionHeading from "../ui/SectionHeading";

export type PillarsProps = {
  data: PillarsSectionData;
};

const EASE = [0.16, 1, 0.3, 1] as const;
// Pillar links come from the CMS; old content points at pages that were never
// built (/eco-design, /our-method…). Anything unknown falls back to /process.
const KNOWN_ROUTES = ["/process", "/about", "/projects", "/contact"];
const safeHref = (href?: string) => (href && KNOWN_ROUTES.some((r) => href.startsWith(r)) ? href : "/process");

function PillarCard({ pillar, index }: { pillar: PillarItem; index: number }) {
  return (
    <motion.article
      className="group relative flex flex-col border-t border-[#3D2B1F]/15 pt-8 md:border-l md:border-t-0 md:px-8 md:pt-0 lg:px-10 md:first:border-l-0 md:first:pl-0"
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, delay: index * 0.1, ease: EASE }}
    >
      <div className="flex items-baseline justify-between">
        <span className="t-caption text-[#B45309]">{pillar.id}</span>
        <span aria-hidden="true" className="h-px w-10 bg-[#3D2B1F]/20 transition-all duration-500 group-hover:w-16 group-hover:bg-[#D97706]" />
      </div>

      <h3 className="mt-6 t-h3 text-[#3D2B1F]">{pillar.title}</h3>

      <div className="mt-5 flex-1 space-y-5 t-small text-[#6B5B4F]">
        {pillar.description ? <p className="t-body text-[#6B5B4F]">{pillar.description}</p> : null}

        {pillar.points?.length ? (
          <ul className="space-y-4">
            {pillar.points.map((point, i) => (
              <li key={i} className="grid grid-cols-[auto_1fr] gap-3">
                <span aria-hidden="true" className="mt-[0.6em] size-1 rounded-full bg-[#D97706]" />
                <span>
                  {point.highlight ? <strong className="font-medium text-[#3D2B1F]">{point.highlight} </strong> : null}
                  {point.text}
                </span>
              </li>
            ))}
          </ul>
        ) : null}

        {pillar.outro ? (
          <p className="border-l border-[#D97706] pl-4 font-serif text-[1.125rem] italic leading-snug text-[#3D2B1F]/80">
            {pillar.outro}
          </p>
        ) : null}
      </div>

      <Link
        href={safeHref(pillar.link)}
        className="mt-8 inline-flex items-center gap-2 self-start text-sm font-medium text-[#3D2B1F] transition-colors hover:text-[#B45309]"
      >
        <span className="link-draw">How we work</span>
        <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
      </Link>
    </motion.article>
  );
}

export default function Pillars({ data }: PillarsProps) {
  return (
    <section aria-labelledby="pillars-title" className="py-20 md:py-28">
      <div className="shell">
        <SectionHeading id="pillars-title" eyebrow={data.eyebrow} index="02" title={data.title} accent={data.subtitle} />
        <div className="mt-16 grid grid-cols-1 gap-12 md:mt-24 md:grid-cols-3 md:gap-0">
          {data.pillars.map((pillar, index) => (
            <PillarCard key={pillar.id} pillar={pillar} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
