import { useCallback, useEffect, useState } from "react";

const PREFS_KEY = "aura_ui_prefs_v2";

function detectOsReducedMotion() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const DEFAULT_PREFS = {
  experienceMode: "standard", // "standard" | "calm" | "focus" | "night"
  avatarEnabled: true,
  graphicsQuality: "auto", // "auto" | "high" | "low" | "fallback2d"
  reducedMotion: detectOsReducedMotion(),
  careLounge3D: true,
};

function loadInitialPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
    }
  } catch {
    // ignore storage errors
  }
  return { ...DEFAULT_PREFS };
}

export function usePreferences() {
  const [prefs, setPrefs] = useState(loadInitialPrefs);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage errors
    }
  }, [prefs]);

  const updatePref = useCallback((patch) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetPrefs = useCallback(() => {
    setPrefs({ ...DEFAULT_PREFS });
    try {
      localStorage.removeItem(PREFS_KEY);
    } catch {
      // ignore
    }
  }, []);

  return { prefs, updatePref, resetPrefs };
}
