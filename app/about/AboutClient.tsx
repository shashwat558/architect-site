"use client";

import Image from "next/image";
import { motion } from "motion/react";
import dynamic from "next/dynamic";

import type { PillarsSectionData, ProjectCTAData, TeamSectionData } from "../data/types";
import Team, { socialIconFor } from "@/components/ui/team-02";
import { services, studio } from "../config/navigation";

const Pillars = dynamic(() => import("../components/sections/Pillars"), {
  loading: () => <div className="h-24" />,
});
const ProjectCTA = dynamic(() => import("../components/sections/ProjectCTA"), {
  loading: () => <div className="h-24" />,
});

type AboutClientProps = {
  teamSectionData: TeamSectionData;
  pillarsSectionData: PillarsSectionData;
  projectCTAData: ProjectCTAData;
};

const EASE = [0.16, 1, 0.3, 1] as const;

const facts = [
  { value: String(studio.founded), label: "Studio founded" },
  { value: "100+", label: "Spaces delivered" },
  { value: "4", label: "Disciplines, one team" },
];

export default function AboutClient({ teamSectionData, pillarsSectionData, projectCTAData }: AboutClientProps) {
  return (
    <>
      <main className="pt-32 md:pt-44">
        {/* Intro */}
        <section className="shell">
          <motion.p
            className="flex items-center gap-3 t-eyebrow text-[#B45309]"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <span aria-hidden="true" className="h-px w-8 bg-current opacity-60" />
            The studio
          </motion.p>
          <motion.h1
            className="mt-6 max-w-[15ch] t-h1 text-[#3D2B1F]"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.05, ease: EASE }}
          >
            Spaces made to be felt, <span className="t-accent text-[#B45309]">not just lived in.</span>
          </motion.h1>

          <div className="mt-14 grid grid-cols-1 gap-10 md:mt-20 md:grid-cols-12 md:gap-12">
            <motion.div
              className="relative aspect-[4/3] overflow-hidden bg-[#EDE5D8] md:col-span-7"
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, delay: 0.15, ease: EASE }}
            >
              <Image
                src="/about-hero.webp"
                alt="Inside the Ad.Rs Design Studio"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 58vw"
                className="object-cover"
              />
            </motion.div>

            <motion.div
              className="flex flex-col justify-between gap-10 md:col-span-5"
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, delay: 0.25, ease: EASE }}
            >
              <div className="space-y-6">
                <p className="t-lead text-[#3D2B1F]">
                  Ad.Rs Design Studio was founded in Bhopal in {studio.founded} to bring architecture back to how a
                  space makes you feel.
                </p>
                <p className="t-body text-[#6B5B4F]">
                  We work across architecture, interiors, modular kitchens and landscape — so the building, the rooms
                  inside it and the garden around it are drawn by one hand. Every project starts with how you live,
                  and ends with a place that quietly fits it.
                </p>
              </div>

              <dl className="grid grid-cols-3 gap-4 border-t border-[#3D2B1F]/15 pt-6">
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt className="sr-only">{f.label}</dt>
                    <dd className="font-display text-[clamp(1.75rem,1.4rem+1.4vw,2.75rem)] font-bold leading-none tracking-[-0.03em] text-[#3D2B1F]">
                      {f.value}
                    </dd>
                    <dd aria-hidden="true" className="mt-2 t-caption text-[#3D2B1F]/55">{f.label}</dd>
                  </div>
                ))}
              </dl>
            </motion.div>
          </div>

          {/* Disciplines strip */}
          <ul className="mt-16 grid grid-cols-2 border-l border-t border-[#3D2B1F]/15 md:mt-24 md:grid-cols-4">
            {services.map((s, i) => (
              <li
                key={s.name}
                className="flex flex-col gap-3 border-b border-r border-[#3D2B1F]/15 px-5 py-6 md:px-6 md:py-8"
              >
                <span className="t-caption text-[#B45309]">0{i + 1}</span>
                <span className="t-h4 text-[#3D2B1F]">{s.name}</span>
              </li>
            ))}
          </ul>
        </section>

        <Pillars data={pillarsSectionData} />
      </main>

      <Team
        eyebrow={teamSectionData.eyebrow}
        title={teamSectionData.title}
        subtitle={teamSectionData.subtitle}
        description={teamSectionData.description}
        members={teamSectionData.members.map((member) => ({
          name: member.name,
          role: member.title,
          image: member.image,
          socials: member.socials
            .filter((social) => social.url && social.url !== "#")
            .map((social) => ({
              icon: socialIconFor(social.name),
              link: social.url,
              label: social.name,
            })),
        }))}
      />

      <ProjectCTA data={projectCTAData} />
    </>
  );
}
