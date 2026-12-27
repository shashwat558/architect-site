"use client";

import { motion, AnimatePresence } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { footerPages, services, studio } from "../../config/navigation";

interface MenuOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export default function MenuOverlay({ isOpen, onClose }: MenuOverlayProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    window.dispatchEvent(new CustomEvent("lenis:stop"));
    requestAnimationFrame(() => closeBtnRef.current?.focus());
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.dispatchEvent(new CustomEvent("lenis:start"));
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-[70] flex flex-col bg-[#211710] text-[#FAF6F1]"
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <div className="shell flex h-[4.5rem] items-center justify-between md:h-20">
            <span className="font-display text-lg font-bold tracking-[-0.02em]">
              AD<span className="text-[#D97706]">.</span>RS
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              className="flex h-11 items-center gap-2.5 border border-[#FAF6F1]/20 px-4 text-sm font-medium transition-colors hover:border-[#FAF6F1] hover:bg-[#FAF6F1] hover:text-[#211710]"
            >
              Close
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>
          </div>

          <div className="shell flex flex-1 flex-col justify-between gap-12 overflow-y-auto pb-10 pt-6 md:pt-10" data-lenis-prevent>
            <nav aria-label="Menu">
              <ul>
                {footerPages.map((link, i) => {
                  const active = link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href);
                  return (
                    <li key={link.href} className="overflow-hidden border-b border-[#FAF6F1]/10">
                      <motion.div
                        initial={{ y: "100%" }}
                        animate={{ y: "0%" }}
                        transition={{ delay: 0.18 + i * 0.05, duration: 0.8, ease: EASE }}
                      >
                        <Link
                          href={link.href}
                          onClick={onClose}
                          aria-current={active ? "page" : undefined}
                          className="group flex items-baseline justify-between gap-6 py-3 md:py-4"
                        >
                          <span
                            className={`font-display text-[clamp(2.25rem,1.5rem+4vw,4.5rem)] font-bold leading-[1] tracking-[-0.035em] transition-colors duration-300 ${
                              active ? "text-[#D97706]" : "text-[#FAF6F1] group-hover:text-[#D97706]"
                            }`}
                          >
                            {link.name}
                          </span>
                          <span className="t-caption text-[#FAF6F1]/35">0{i + 1}</span>
                        </Link>
                      </motion.div>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <motion.div
              className="grid grid-cols-1 gap-8 sm:grid-cols-3"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.7, ease: EASE }}
            >
              <div>
                <p className="t-eyebrow text-[#FAF6F1]/40">What we do</p>
                <ul className="mt-4 space-y-1.5 text-[0.9375rem] text-[#FAF6F1]/80">
                  {services.map((s) => (
                    <li key={s.name}>{s.name}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="t-eyebrow text-[#FAF6F1]/40">Studio</p>
                <address className="mt-4 text-[0.9375rem] not-italic leading-relaxed text-[#FAF6F1]/80">
                  {studio.addressLines.map((l) => (
                    <span key={l} className="block">{l}</span>
                  ))}
                </address>
              </div>
              <div>
                <p className="t-eyebrow text-[#FAF6F1]/40">Say hello</p>
                <ul className="mt-4 space-y-1.5 text-[0.9375rem]">
                  <li>
                    <a href={`mailto:${studio.email}`} className="link-draw text-[#FAF6F1]/80 hover:text-[#FAF6F1]">
                      {studio.email}
                    </a>
                  </li>
                  {studio.phones.map((p) => (
                    <li key={p.href}>
                      <a href={p.href} className="link-draw text-[#FAF6F1]/80 hover:text-[#FAF6F1]">{p.label}</a>
                    </li>
                  ))}
                  <li>
                    <a href={studio.instagram.href} target="_blank" rel="noopener noreferrer" className="link-draw text-[#FAF6F1]/80 hover:text-[#FAF6F1]">
                      Instagram ↗
                    </a>
                  </li>
                </ul>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
