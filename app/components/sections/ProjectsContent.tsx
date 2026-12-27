"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCursor } from "../../context/CursorContext";
import type { ProjectsContentData } from "../../data/types";

export type ProjectsContentProps = {
  data: ProjectsContentData;
};

const EASE = [0.16, 1, 0.3, 1] as const;

export default function ProjectsContent({ data }: ProjectsContentProps) {
  const [filter, setFilter] = useState(data.categories[0] ?? "All");
  const { setCursorVariant } = useCursor();

  const filtered = filter === "All" ? data.projects : data.projects.filter((p) => p.category === filter);
  const countFor = (cat: string) =>
    cat === "All" ? data.projects.length : data.projects.filter((p) => p.category === cat).length;

  return (
    <>
      <header className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div>
          <motion.p
            className="flex items-center gap-3 t-eyebrow text-[#B45309]"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <span aria-hidden="true" className="h-px w-8 bg-current opacity-60" />
            Portfolio · {String(data.projects.length).padStart(2, "0")} projects
          </motion.p>
          <motion.h1
            className="mt-6 t-h1 text-[#3D2B1F]"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.05, ease: EASE }}
          >
            {data.heading} <span className="t-accent text-[#B45309]">so far.</span>
          </motion.h1>
        </div>
        <motion.p
          className="max-w-[38ch] t-body text-[#6B5B4F]"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.15, ease: EASE }}
        >
          Homes, workplaces, kitchens and gardens across Bhopal — each one drawn around the people who use it.
        </motion.p>
      </header>

      {/* Filters */}
      <motion.div
        role="tablist"
        aria-label="Filter projects by category"
        className="hide-scrollbar mt-14 -mx-[clamp(1.25rem,0.6rem+2.6vw,4rem)] flex gap-2 overflow-x-auto border-b border-[#3D2B1F]/15 px-[clamp(1.25rem,0.6rem+2.6vw,4rem)] pb-5 md:mx-0 md:px-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.25, duration: 0.8 }}
      >
        {data.categories.map((cat) => {
          const active = filter === cat;
          return (
            <button
              key={cat}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setFilter(cat)}
              className={`flex h-10 shrink-0 items-center gap-2 border px-4 text-sm font-medium transition-colors duration-300 ${
                active
                  ? "border-[#3D2B1F] bg-[#3D2B1F] text-[#FAF6F1]"
                  : "border-[#3D2B1F]/15 text-[#3D2B1F]/70 hover:border-[#3D2B1F]/50 hover:text-[#3D2B1F]"
              }`}
            >
              {cat}
              <span className={`t-caption ${active ? "text-[#FAF6F1]/60" : "text-[#3D2B1F]/40"}`}>{countFor(cat)}</span>
            </button>
          );
        })}
      </motion.div>

      {/* Grid */}
      <motion.ul layout className="mt-12 grid grid-cols-1 gap-x-8 gap-y-16 md:mt-16 md:grid-cols-2 md:gap-y-20">
        <AnimatePresence mode="popLayout">
          {filtered.map((project, index) => {
            const slug = project.link.split("/").pop();
            return (
              <motion.li
                key={project.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.6, delay: Math.min(index * 0.05, 0.25), ease: EASE }}
                className={index % 2 === 1 ? "md:mt-24" : ""}
              >
                <Link href={project.link} className="group block">
                  <div
                    className="relative aspect-[4/3] overflow-hidden bg-[#EDE5D8]"
                    onMouseEnter={() => setCursorVariant("project")}
                    onMouseLeave={() => setCursorVariant("default")}
                  >
                    {project.image ? (
                      <Image
                        src={project.image}
                        alt={project.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        quality={78}
                        loading={index < 2 ? "eager" : "lazy"}
                        className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                        style={{ viewTransitionName: `project-image-${slug}` } as React.CSSProperties}
                      />
                    ) : (
                      <span className="absolute inset-0 grid place-items-center font-display text-6xl font-bold text-[#3D2B1F]/15">
                        {project.title[0]}
                      </span>
                    )}
                  </div>

                  <div className="mt-5 grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1.5 border-t border-[#3D2B1F]/15 pt-5">
                    <h2 className="t-h3 text-[#3D2B1F] transition-colors duration-300 group-hover:text-[#B45309]">
                      {project.title}
                    </h2>
                    <span className="t-caption text-[#3D2B1F]/50">{project.year}</span>
                    <p className="t-small text-[#6B5B4F]">
                      {[project.category, project.location].filter(Boolean).join(" · ")}
                    </p>
                    <span aria-hidden="true" className="text-[#3D2B1F]/40 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#B45309]">
                      →
                    </span>
                  </div>
                </Link>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </motion.ul>

      {filtered.length === 0 ? (
        <div className="py-32 text-center">
          <p className="font-serif text-2xl italic text-[#6B5B4F]">{data.emptyMessage}</p>
        </div>
      ) : null}
    </>
  );
}
