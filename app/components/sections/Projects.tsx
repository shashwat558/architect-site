"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCursor } from "../../context/CursorContext";
import type { ProjectsSectionData } from "../../data/types";
import SectionHeading from "../ui/SectionHeading";

export type ProjectsProps = {
  data: ProjectsSectionData;
};

const EASE = [0.16, 1, 0.3, 1] as const;

function Arrow({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      {dir === "right" ? <path d="M5 12h14M13 6l6 6-6 6" /> : <path d="M19 12H5M11 6l-6 6 6 6" />}
    </svg>
  );
}

/**
 * Selected works rail. Native horizontal scroll with snap points: it follows
 * the finger on touch, works with trackpads and keyboards, and costs nothing
 * on the main thread (the old version re-implemented dragging in JS).
 */
export default function Projects({ data }: ProjectsProps) {
  const { setCursorVariant } = useCursor();
  const railRef = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const total = String(data.projects.length).padStart(2, "0");

  const updateEdges = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const start = el.scrollLeft < 8;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    setEdge((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    updateEdges();
    el.addEventListener("scroll", updateEdges, { passive: true });
    const ro = new ResizeObserver(updateEdges);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", updateEdges);
      ro.disconnect();
    };
  }, [updateEdges]);

  const step = (dir: 1 | -1) => {
    const el = railRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const amount = card ? card.offsetWidth + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * amount, behavior: "smooth" });
  };

  return (
    <section aria-labelledby="works-title" className="py-20 md:py-28">
      <div className="shell flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <SectionHeading
          id="works-title"
          eyebrow={data.eyebrow}
          index="01"
          title={data.title}
          accent={data.subtitle}
        />
        <div className="flex items-center gap-3">
          <div className="mr-2 hidden items-center gap-1.5 md:flex">
            <button
              type="button"
              onClick={() => step(-1)}
              disabled={edge.start}
              aria-label="Previous project"
              className="grid size-11 place-items-center border border-[#3D2B1F]/20 text-[#3D2B1F] transition-colors hover:border-[#3D2B1F] hover:bg-[#3D2B1F] hover:text-[#FAF6F1] disabled:pointer-events-none disabled:opacity-30"
            >
              <Arrow dir="left" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              disabled={edge.end}
              aria-label="Next project"
              className="grid size-11 place-items-center border border-[#3D2B1F]/20 text-[#3D2B1F] transition-colors hover:border-[#3D2B1F] hover:bg-[#3D2B1F] hover:text-[#FAF6F1] disabled:pointer-events-none disabled:opacity-30"
            >
              <Arrow dir="right" />
            </button>
          </div>
          <Link href={data.ctaHref} className="btn btn-outline">
            {data.ctaLabel}
          </Link>
        </div>
      </div>

      <div
        ref={railRef}
        role="region"
        aria-label="Selected projects"
        tabIndex={0}
        className="hide-scrollbar mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain scroll-px-[clamp(1.25rem,0.6rem+2.6vw,4rem)] px-[clamp(1.25rem,0.6rem+2.6vw,4rem)] pb-2 md:mt-16 focus-visible:outline-offset-[-2px] xl:px-[max(clamp(1.25rem,0.6rem+2.6vw,4rem),calc((100vw-1440px)/2+4rem))] xl:scroll-px-[max(clamp(1.25rem,0.6rem+2.6vw,4rem),calc((100vw-1440px)/2+4rem))]"
      >
        {data.projects.map((project, index) => {
          const slug = project.link.split("/").pop();
          return (
            <motion.article
              key={project.id}
              data-card
              className="group w-[82vw] shrink-0 snap-start sm:w-[58vw] md:w-[44vw] lg:w-[34vw] xl:w-[30rem]"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.9, delay: Math.min(index, 3) * 0.08, ease: EASE }}
            >
              <Link href={project.link} className="block">
                <div
                  className="relative aspect-[4/5] overflow-hidden bg-[#EDE5D8]"
                  onMouseEnter={() => setCursorVariant("project")}
                  onMouseLeave={() => setCursorVariant("default")}
                >
                  {project.image ? (
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      sizes="(max-width: 640px) 82vw, (max-width: 1024px) 44vw, 480px"
                      loading={index < 2 ? "eager" : "lazy"}
                      quality={75}
                      className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                      style={{ viewTransitionName: `project-image-${slug}` } as React.CSSProperties}
                    />
                  ) : null}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#211710]/45 via-transparent to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
                  <span className="absolute left-4 top-4 bg-[#FAF6F1]/85 px-3 py-1 t-caption text-[#3D2B1F] backdrop-blur-sm">
                    {String(index + 1).padStart(2, "0")} / {total}
                  </span>
                  <span className="absolute bottom-4 left-4 t-caption text-[#FAF6F1]/90">{project.category}</span>
                </div>

                <div className="mt-5 flex items-baseline justify-between gap-4">
                  <h3 className="t-h3 text-[#3D2B1F] transition-colors duration-300 group-hover:text-[#B45309]">
                    {project.title}
                  </h3>
                  {project.year ? <span className="shrink-0 t-caption text-[#3D2B1F]/50">{project.year}</span> : null}
                </div>
              </Link>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
