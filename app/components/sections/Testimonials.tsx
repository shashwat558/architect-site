"use client";

import Image from "next/image";
import type { Testimonial, TestimonialsSectionData } from "../../data/types";
import SectionHeading from "../ui/SectionHeading";

type TestimonialsProps = {
  data: TestimonialsSectionData;
};

function initials(name: string) {
  return name
    .split(/\s|&/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

function Card({ t }: { t: Testimonial }) {
  return (
    <figure className="flex w-[min(84vw,26rem)] shrink-0 flex-col justify-between border border-[#3D2B1F]/10 bg-[#FAF6F1]/70 p-7 md:p-8">
      <blockquote>
        <span aria-hidden="true" className="block font-serif text-5xl leading-[0.6] text-[#D97706]">&ldquo;</span>
        <p className="mt-4 font-serif text-[1.1875rem] leading-[1.45] tracking-[-0.005em] text-[#3D2B1F]">{t.text}</p>
      </blockquote>
      <figcaption className="mt-8 flex items-center gap-3.5 border-t border-[#3D2B1F]/10 pt-5">
        {t.image ? (
          <span className="relative size-10 shrink-0 overflow-hidden rounded-full">
            <Image src={t.image} alt="" fill sizes="40px" className="object-cover" />
          </span>
        ) : (
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-[#EDE5D8] t-caption text-[#3D2B1F]/70">
            {initials(t.author)}
          </span>
        )}
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-[#3D2B1F]">{t.author}</span>
          <span className="block truncate t-caption text-[#3D2B1F]/50">
            {[t.role, t.project].filter(Boolean).join(" · ")}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

export default function Testimonials({ data }: TestimonialsProps) {
  const list = data.testimonials;
  const half = Math.ceil(list.length / 2);
  // Two rows drifting in opposite directions; each row is doubled for a seamless loop.
  const rowA = list.length > 3 ? list.slice(0, half) : list;
  const rowB = list.length > 3 ? list.slice(half) : list;

  return (
    <section aria-labelledby="testimonials-title" className="cv-auto overflow-hidden border-y border-[#3D2B1F]/10 py-20 md:py-28">
      <div className="shell">
        <SectionHeading
          id="testimonials-title"
          eyebrow={data.eyebrow}
          index="03"
          title={data.title}
          accent={data.subtitle}
          align="center"
        />
      </div>

      <div className="hover-pause mt-14 flex flex-col gap-5 md:mt-20 md:gap-6">
        {[rowA, rowB].map((row, r) => {
          // Pad each set to at least 6 cards so one set is wider than any
          // screen — otherwise a gap opens at the loop seam on wide displays.
          const set = Array.from({ length: Math.max(1, Math.ceil(6 / Math.max(1, row.length))) }, () => row).flat();
          return (
            <div key={r} className="mask-gradient flex overflow-hidden">
              <div
                className={`marquee-track flex w-max gap-5 pr-5 md:gap-6 md:pr-6 ${r === 0 ? "animate-marquee-left" : "animate-marquee-right"}`}
              >
                {[...set, ...set].map((t, i) => (
                  <div key={`${t.id}-${i}`} aria-hidden={i >= row.length ? true : undefined}>
                    <Card t={t} />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
