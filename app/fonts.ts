import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import localFont from "next/font/local";

/**
 * Ad.Rs type system — three voices, one job each.
 *
 *  Display  Cabinet Grotesk  Headlines. Confident, architectural, slightly warm.
 *  Serif    Instrument Serif Italic accents inside headlines and pull quotes —
 *                            the "quiet" half of every statement.
 *  Text     Geist            Body copy and UI.
 *  Mono     Geist Mono       Drafting labels: eyebrows, indices, coordinates.
 *
 * Every face is loaded here once and exposed as a CSS variable on <body>;
 * components only ever use the Tailwind families (font-display / font-serif /
 * font-sans / font-mono) or the t-* type utilities in globals.css.
 */

export const display = localFont({
  src: [
    { path: "../public/fonts/cabinet-grotesk/CabinetGrotesk-Regular.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/cabinet-grotesk/CabinetGrotesk-Medium.woff2", weight: "500", style: "normal" },
    { path: "../public/fonts/cabinet-grotesk/CabinetGrotesk-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-cabinet",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
  adjustFontFallback: "Arial",
});

export const serif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

export const sans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

export const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const fontVariables = `${display.variable} ${serif.variable} ${sans.variable} ${mono.variable}`;
