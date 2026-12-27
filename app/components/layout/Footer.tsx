"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { footerPages, services, studio } from "../../config/navigation";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Studio local time. Isolated so its tick re-renders only this span — the old
 * footer re-rendered its whole tree every second. Minute precision is plenty.
 */
function StudioClock() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="tabular-nums" suppressHydrationWarning>
      {time ?? "--:--"} IST
    </span>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="t-eyebrow text-[#3D2B1F]/50">{title}</p>
      <div className="mt-5">{children}</div>
    </div>
  );
}

export default function Footer({ footerBgUrl }: { footerBgUrl?: string | null }) {
  const markRef = useRef<HTMLDivElement>(null);
  const markInView = useInView(markRef, { once: true, margin: "-10% 0px" });
  const year = new Date().getFullYear();

  return (
    <div className="px-3 pb-3 pt-10 md:px-5 md:pb-5">
      <footer className="relative isolate overflow-hidden border border-[#3D2B1F]/10 bg-[#FAF6F1]">
        {/* Backdrop photograph, washed into the paper */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <Image
            src={footerBgUrl || "/footer.webp"}
            alt=""
            fill
            loading="lazy"
            sizes="100vw"
            className="object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#FAF6F1]/80 via-[#FAF6F1]/55 to-[#FAF6F1]/20" />
        </div>

        <div className="shell pt-16 md:pt-24">
          {/* Closing statement */}
          <div className="flex flex-col gap-8 border-b border-[#3D2B1F]/15 pb-14 md:flex-row md:items-end md:justify-between md:pb-20">
            <h2 className="t-h2 max-w-[16ch] text-[#3D2B1F]">
              Have a space in mind? <span className="t-accent text-[#B45309]">Let&rsquo;s draw it.</span>
            </h2>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/contact" className="btn btn-solid">
                Start a project
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M7 17L17 7M17 7H7M17 7V17" />
                </svg>
              </Link>
              <a href={`mailto:${studio.email}`} className="btn btn-outline bg-[#FAF6F1]/50">
                Email the studio
              </a>
            </div>
          </div>

          {/* Columns */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-12 py-14 md:grid-cols-12 md:py-16">
            <div className="col-span-2 md:col-span-4">
              <FooterColumn title="Studio">
                <address className="not-italic text-[0.9375rem] leading-relaxed text-[#3D2B1F]">
                  {studio.addressLines.map((l) => (
                    <span key={l} className="block">{l}</span>
                  ))}
                </address>
                <p className="mt-4 t-caption text-[#3D2B1F]/55">
                  Local time · <StudioClock />
                </p>
              </FooterColumn>
            </div>

            <div className="md:col-span-2">
              <FooterColumn title="Pages">
                <ul className="space-y-2 text-[0.9375rem]">
                  {footerPages.map((p) => (
                    <li key={p.href}>
                      <Link href={p.href} className="link-draw text-[#3D2B1F]/80 hover:text-[#3D2B1F]">
                        {p.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </FooterColumn>
            </div>

            <div className="md:col-span-3">
              <FooterColumn title="Services">
                <ul className="space-y-2 text-[0.9375rem] text-[#3D2B1F]/80">
                  {services.map((s) => (
                    <li key={s.name}>{s.name}</li>
                  ))}
                </ul>
              </FooterColumn>
            </div>

            <div className="col-span-2 md:col-span-3">
              <FooterColumn title="Contact">
                <ul className="space-y-2 text-[0.9375rem]">
                  <li>
                    <a href={`mailto:${studio.email}`} className="link-draw break-all text-[#3D2B1F]/80 hover:text-[#3D2B1F]">
                      {studio.email}
                    </a>
                  </li>
                  {studio.phones.map((p) => (
                    <li key={p.href}>
                      <a href={p.href} className="link-draw tabular-nums text-[#3D2B1F]/80 hover:text-[#3D2B1F]">
                        {p.label}
                      </a>
                    </li>
                  ))}
                  <li>
                    <a href={studio.instagram.href} target="_blank" rel="noopener noreferrer" className="link-draw text-[#3D2B1F]/80 hover:text-[#3D2B1F]">
                      Instagram ↗
                    </a>
                  </li>
                </ul>
              </FooterColumn>
            </div>
          </div>

          {/* Base line */}
          <div className="flex flex-col gap-2 border-t border-[#3D2B1F]/15 py-6 t-caption text-[#3D2B1F]/55 sm:flex-row sm:items-center sm:justify-between">
            <span>© {year} {studio.name}</span>
            <span>Architecture · Interiors · Since {studio.founded}</span>
          </div>
        </div>

        {/* Wordmark */}
        <div ref={markRef} aria-hidden="true" className="select-none overflow-hidden">
          <motion.p
            initial={{ y: "40%", opacity: 0 }}
            animate={markInView ? { y: "18%", opacity: 1 } : undefined}
            transition={{ duration: 1.4, ease: EASE }}
            className="text-center font-display font-bold uppercase leading-[0.8] tracking-[-0.06em] text-[25vw] text-transparent bg-clip-text bg-gradient-to-b from-[#3D2B1F] to-[#3D2B1F]/10"
          >
            AD<span className="text-[#D97706]/80 [-webkit-text-fill-color:currentColor]">.</span>RS
          </motion.p>
        </div>
      </footer>
    </div>
  );
}
