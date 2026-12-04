import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { AchievementDef } from "../types";
import { consoleSound } from "./sound";

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: "blade-runner",
    title: "Blade Runner",
    description: "Visited all four dashboard blades.",
    gamerscore: 20,
    icon: "blades",
  },
  {
    id: "spec-sheet",
    title: "Check the Spec",
    description: "Opened a full project dossier.",
    gamerscore: 15,
    icon: "spec",
  },
  {
    id: "night-shift",
    title: "Carbon Elite",
    description: "Switched the dashboard to Carbon Dark.",
    gamerscore: 15,
    icon: "theme",
  },
  {
    id: "guide-master",
    title: "Orb Press",
    description: "Opened the slide-over Console Guide.",
    gamerscore: 15,
    icon: "guide",
  },
  {
    id: "live-signal",
    title: "Live Signal",
    description: "Checked BMO's live status feed.",
    gamerscore: 15,
    icon: "signal",
  },
  {
    id: "player-one",
    title: "Player 1 Ready",
    description: "Navigated with keyboard shortcuts or a gamepad.",
    gamerscore: 20,
    icon: "pad",
  },
];

export const MAX_GAMERSCORE = ACHIEVEMENTS.reduce((sum, a) => sum + a.gamerscore, 0);

const STORAGE_KEY = "jonesy-achievements-v1";

interface AchievementContextValue {
  unlockedIds: string[];
  gamerscore: number;
  activeToast: AchievementDef | null;
  unlock: (id: string) => void;
  resetAll: () => void;
}

const AchievementContext = createContext<AchievementContextValue | null>(null);

function loadUnlocked(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((x): x is string => typeof x === "string");
    }
  } catch {
    // Ignore storage issues
  }
  return [];
}

export function AchievementProvider({ children }: { children: ReactNode }) {
  const [unlockedIds, setUnlockedIds] = useState<string[]>(() =>
    typeof window === "undefined" ? [] : loadUnlocked(),
  );
  const [queue, setQueue] = useState<AchievementDef[]>([]);
  const [activeToast, setActiveToast] = useState<AchievementDef | null>(null);
  const unlockedRef = useRef<Set<string>>(new Set(unlockedIds));

  useEffect(() => {
    unlockedRef.current = new Set(unlockedIds);
  }, [unlockedIds]);

  useEffect(() => {
    if (activeToast || queue.length === 0) return;
    const [next, ...rest] = queue;
    setActiveToast(next);
    setQueue(rest);
    consoleSound.play("achievement");
  }, [activeToast, queue]);

  useEffect(() => {
    if (!activeToast) return;
    const timer = window.setTimeout(() => {
      setActiveToast(null);
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [activeToast]);

  const unlock = useCallback((id: string) => {
    if (unlockedRef.current.has(id)) return;
    const def = ACHIEVEMENTS.find((item) => item.id === id);
    if (!def) return;

    unlockedRef.current.add(id);
    setUnlockedIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage failures
      }
      return next;
    });
    setQueue((prev) => [...prev, def]);
  }, []);

  const resetAll = useCallback(() => {
    unlockedRef.current = new Set();
    setUnlockedIds([]);
    setQueue([]);
    setActiveToast(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const gamerscore = useMemo(
    () =>
      ACHIEVEMENTS.filter((item) => unlockedIds.includes(item.id)).reduce(
        (sum, item) => sum + item.gamerscore,
        0,
      ),
    [unlockedIds],
  );

  const value = useMemo(
    () => ({ unlockedIds, gamerscore, activeToast, unlock, resetAll }),
    [unlockedIds, gamerscore, activeToast, unlock, resetAll],
  );

  return (
    <AchievementContext.Provider value={value}>
      {children}
      <div className="achievement-toast-wrap" aria-live="polite" aria-atomic="true">
        {activeToast ? (
          <div className="achievement-toast" role="status" data-testid="achievement-toast">
            <div className="achievement-orb" aria-hidden="true">
              {activeToast.gamerscore}G
            </div>
            <div>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "0.72rem",
                  letterSpacing: "0.09em",
                  textTransform: "uppercase",
                  color: "var(--xbox-lime-bright)",
                  fontWeight: 700,
                }}
              >
                Achievement Unlocked
              </div>
              <div style={{ fontWeight: 700, fontSize: "0.92rem" }}>
                {activeToast.title} ({activeToast.gamerscore}G)
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </AchievementContext.Provider>
  );
}

export function useAchievements(): AchievementContextValue {
  const ctx = useContext(AchievementContext);
  if (!ctx) throw new Error("useAchievements must be used inside AchievementProvider");
  return ctx;
}
