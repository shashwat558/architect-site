"use client";

import { motion } from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const;

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  /** The italic serif half of the headline. */
  accent?: string;
  /** Drafting index shown before the eyebrow, e.g. "01". */
  index?: string;
  /** Optional supporting paragraph. */
  lead?: string;
  align?: "left" | "center";
  id?: string;
  as?: "h1" | "h2";
  className?: string;
};

/**
 * The one way a section introduces itself: mono eyebrow with an index rule,
 * a grotesk headline whose second half turns to serif italic, optional lead.
 */
export default function SectionHeading({
  eyebrow,
  title,
  accent,
  index,
  lead,
  align = "left",
  id,
  as = "h2",
  className = "",
}: SectionHeadingProps) {
  const Tag = as;
  const centered = align === "center";
  return (
    <motion.div
      className={`flex max-w-3xl flex-col ${centered ? "mx-auto items-center text-center" : "items-start"} ${className}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, ease: EASE }}
    >
      <p className="flex items-center gap-3 t-eyebrow text-[#B45309]">
        {index ? <span className="text-[#3D2B1F]/40">{index}</span> : null}
        <span aria-hidden="true" className="h-px w-8 bg-current opacity-60" />
        {eyebrow}
      </p>
      <Tag id={id} className={`mt-5 ${as === "h1" ? "t-h1" : "t-h2"} text-[#3D2B1F]`}>
        {title}
        {accent ? (
          <>
            {" "}
            <span className="t-accent text-[#B45309]">{accent}</span>
          </>
        ) : null}
      </Tag>
      {lead ? <p className={`mt-6 max-w-[52ch] t-lead text-[#6B5B4F] ${centered ? "mx-auto" : ""}`}>{lead}</p> : null}
    </motion.div>
  );
}
