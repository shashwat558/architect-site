"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, useScroll, useMotionValueEvent } from "motion/react";
import { useRef, useState } from "react";
import MenuOverlay from "./MenuOverlay";
import { primaryNav } from "../../config/navigation";

export default function Header({ logoUrl }: { logoUrl?: string | null }) {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { scrollY } = useScroll();
  // Refs mirror the booleans so setState only runs on real flips, not on
  // every scroll frame (each render repaints the backdrop blur).
  const hiddenRef = useRef(false);
  const scrolledRef = useRef(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    const shouldHide = latest > previous && latest > 160;
    if (shouldHide !== hiddenRef.current) {
      hiddenRef.current = shouldHide;
      setHidden(shouldHide);
    }
    const shouldBeScrolled = latest > 24;
    if (shouldBeScrolled !== scrolledRef.current) {
      scrolledRef.current = shouldBeScrolled;
      setScrolled(shouldBeScrolled);
    }
  });

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname?.startsWith(href));

  return (
    <>
      <MenuOverlay isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:focus:bg-[#3D2B1F] focus:px-4 focus:py-2 focus:text-sm focus:text-[#FAF6F1]"
      >
        Skip to content
      </a>

      <motion.header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
          scrolled
            ? "bg-[#FAF6F1]/80 backdrop-blur-md shadow-[0_1px_0_rgba(61,43,31,0.08)]"
            : "bg-transparent"
        }`}
        animate={{ y: hidden && !isMenuOpen ? "-100%" : "0%" }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="shell flex h-[4.5rem] items-center justify-between gap-6 md:h-20">
          <Link href="/" aria-label="Ad.Rs Design Studio — home" className="relative block h-9 w-28 shrink-0 md:h-10 md:w-32">
            <Image
              src={logoUrl || "/logo.png"}
              alt="Ad.Rs Design Studio"
              fill
              priority
              sizes="128px"
              className="object-contain object-left"
            />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-9 lg:flex">
            {primaryNav
              .filter((l) => l.href !== "/contact")
              .map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={`link-draw text-[0.9375rem] font-medium tracking-[-0.005em] transition-colors ${
                    isActive(link.href)
                      ? "text-[#3D2B1F] [background-size:100%_1px]"
                      : "text-[#3D2B1F]/70 hover:text-[#3D2B1F]"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link href="/contact" className="btn btn-solid hidden !min-h-11 !px-5 md:inline-flex">
              Start a project
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M7 17L17 7M17 7H7M17 7V17" />
              </svg>
            </Link>

            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={isMenuOpen}
              aria-label="Open menu"
              className="group flex h-11 items-center gap-2.5 border border-[#3D2B1F]/20 bg-[#FAF6F1]/50 pl-4 pr-3.5 text-sm font-medium text-[#3D2B1F] transition-colors hover:border-[#3D2B1F] hover:bg-[#3D2B1F] hover:text-[#FAF6F1] lg:hidden"
            >
              Menu
              <span aria-hidden="true" className="flex flex-col gap-[5px]">
                <span className="block h-px w-4 bg-current" />
                <span className="block h-px w-4 bg-current transition-[width] duration-300 group-hover:w-2.5" />
              </span>
            </button>
          </div>
        </div>
      </motion.header>
    </>
  );
}
