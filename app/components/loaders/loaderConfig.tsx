/**
 * Loader Configuration
 * Only the active loader is bundled. To switch, swap the dynamic import below.
 */

import dynamic from "next/dynamic";

export const getActiveLoader = () =>
  dynamic(() => import("./CinematicLoader"), {
    ssr: false,
    loading: () => (
      <div data-intro-loader className="fixed inset-0 z-[9999] bg-black" />
    ),
  });
