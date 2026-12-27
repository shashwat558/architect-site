/**
 * Grainy mesh gradient backdrop — soft, sweeping light with heavy film grain.
 * The studio's one decorative background (no drafting grids anywhere).
 *
 * Static by design: a few layered gradients plus one SVG-noise layer, painted
 * once. No blur filters, no animation, so it costs nothing while scrolling.
 *
 * Place inside a `relative isolate overflow-hidden` parent.
 */

type Tone = "night" | "ember" | "paper";

const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.85 0 0 0 0 0.75 0 0 0 0 0.65 0 0 0 2.2 -0.7'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const TONES: Record<Tone, { base: string; layers: string; grain: number }> = {
  // Black with embers glowing up from the lower right — the intro loader.
  night: {
    base: "#000",
    layers: [
      "radial-gradient(60% 55% at 78% 88%, rgba(234,88,12,0.55), transparent 70%)",
      "radial-gradient(45% 40% at 18% 12%, rgba(146,64,14,0.40), transparent 70%)",
      "linear-gradient(118deg, transparent 38%, rgba(217,119,6,0.16) 52%, transparent 66%)",
    ].join(","),
    grain: 0.16,
  },
  // Deep umber shot through with amber light — CTA panels.
  ember: {
    base: "#24140B",
    layers: [
      "radial-gradient(70% 60% at 12% 0%, rgba(194,65,12,0.85), transparent 70%)",
      "radial-gradient(55% 55% at 92% 28%, rgba(245,158,11,0.55), transparent 70%)",
      "radial-gradient(80% 60% at 55% 110%, rgba(124,45,18,0.9), transparent 70%)",
      "linear-gradient(118deg, transparent 30%, rgba(251,191,36,0.22) 46%, transparent 62%)",
    ].join(","),
    grain: 0.2,
  },
  // Warm paper with a peach glow — light pages.
  paper: {
    base: "#FAF6F1",
    layers: [
      "radial-gradient(55% 50% at 85% 15%, rgba(251,146,60,0.38), transparent 70%)",
      "radial-gradient(60% 55% at 8% 92%, rgba(217,119,6,0.26), transparent 70%)",
      "linear-gradient(118deg, transparent 35%, rgba(253,186,116,0.30) 50%, transparent 65%)",
    ].join(","),
    grain: 0.12,
  },
};

export default function GrainGradient({ tone = "ember", className = "" }: { tone?: Tone; className?: string }) {
  const t = TONES[tone];
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 ${className}`}>
      <div className="absolute inset-0" style={{ backgroundColor: t.base, backgroundImage: t.layers }} />
      <div
        className="absolute inset-0"
        style={{ backgroundImage: NOISE, backgroundSize: "240px 240px", opacity: t.grain }}
      />
    </div>
  );
}
