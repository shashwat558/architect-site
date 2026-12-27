"use client";

import { useSyncExternalStore } from "react";
import { INTRO_STORAGE_KEY } from "./intro-key";

/**
 * The intro loader plays once per browser session.
 *
 * - Client-side navigation back to "/" re-mounts the home page, so a module
 *   flag remembers that the intro already ran in this JS session.
 * - A full reload loses module state, so sessionStorage carries it across
 *   reloads (and the inline <head> script reads it before first paint).
 * - New tab / new session: the intro plays again, once.
 */
export { INTRO_STORAGE_KEY };

let seen = false;

function readSeen(): boolean {
  if (seen) return true;
  try {
    seen = window.sessionStorage.getItem(INTRO_STORAGE_KEY) === "1";
  } catch {
    // Storage blocked (private mode, sandbox): fall back to the module flag.
  }
  return seen;
}

export function markIntroSeen() {
  seen = true;
  try {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
  } catch {
    /* ignore */
  }
  document.documentElement.dataset.intro = "seen";
}

const noopSubscribe = () => () => {};

/**
 * True when the intro already played this session. During hydration React
 * uses the server value (false) so markup matches, then immediately
 * re-renders with the real value — the CSS in globals.css keyed on
 * html[data-intro="seen"] covers that one frame.
 */
export function useIntroSeen(): boolean {
  return useSyncExternalStore(noopSubscribe, readSeen, () => false);
}
