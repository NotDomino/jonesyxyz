import { useEffect, useState } from "react";
import type { ThemePreference } from "../types";

const STORAGE_KEY = "jonesy-theme";

function readStoredTheme(): ThemePreference {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === "silver" || value === "carbon" || value === "system") {
      return value;
    }
  } catch {
    // Storage blocked
  }
  return "silver";
}

function resolveEffectiveTheme(pref: ThemePreference): "silver" | "carbon" {
  if (pref === "carbon") return "carbon";
  if (pref === "silver") return "silver";
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  return prefersDark ? "carbon" : "silver";
}

function applyThemeToDocument(pref: ThemePreference): void {
  const resolved = resolveEffectiveTheme(pref);
  document.documentElement.dataset.theme = resolved;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    if (pref === "carbon") meta.setAttribute("content", "dark");
    else if (pref === "silver") meta.setAttribute("content", "light");
    else meta.setAttribute("content", "light dark");
  }
}

export function useTheme() {
  const [preference, setPreferenceState] = useState<ThemePreference>(() =>
    typeof window === "undefined" ? "silver" : readStoredTheme(),
  );
  const [resolved, setResolved] = useState<"silver" | "carbon">(() =>
    typeof window === "undefined" ? "silver" : resolveEffectiveTheme(readStoredTheme()),
  );

  const setPreference = (next: ThemePreference) => {
    setPreferenceState(next);
    setResolved(resolveEffectiveTheme(next));
    applyThemeToDocument(next);
    try {
      if (next === "silver") {
        localStorage.setItem(STORAGE_KEY, "silver");
      } else {
        localStorage.setItem(STORAGE_KEY, next);
      }
    } catch {
      // Ignore storage failures
    }
  };

  useEffect(() => {
    applyThemeToDocument(preference);
    setResolved(resolveEffectiveTheme(preference));
  }, [preference]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onMediaChange = () => {
      if (preference === "system") {
        applyThemeToDocument("system");
        setResolved(resolveEffectiveTheme("system"));
      }
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        const next = readStoredTheme();
        setPreferenceState(next);
        setResolved(resolveEffectiveTheme(next));
        applyThemeToDocument(next);
      }
    };
    media.addEventListener("change", onMediaChange);
    window.addEventListener("storage", onStorage);
    return () => {
      media.removeEventListener("change", onMediaChange);
      window.removeEventListener("storage", onStorage);
    };
  }, [preference]);

  return { preference, resolved, setPreference };
}
