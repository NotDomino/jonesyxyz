import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { PivotId, ProjectCategory, ProjectItem, ThemePreference } from "./types";
import { PIVOTS } from "./data/pivots";
import { PROJECTS } from "./data/projects";
import { AchievementProvider, useAchievements } from "./lib/achievements";
import { findSpatialCandidate, useConsoleInput } from "./lib/gamepad";
import type { SpatialDirection } from "./lib/gamepad";
import { consoleSound } from "./lib/sound";
import { useTheme } from "./lib/theme";
import { useBmoStatus } from "./lib/useBmoStatus";
import { useIsMobile } from "./lib/useIsMobile";
import { GuideDrawer } from "./components/GuideDrawer";
import { ProjectDetailDialog } from "./components/ProjectDetailDialog";
import { MobileTabGlyph, PivotPeekIcon } from "./components/MetroIcons";
import { HomePivot } from "./pivots/HomePivot";
import { ProjectsPivot } from "./pivots/ProjectsPivot";
import { LabPivot } from "./pivots/LabPivot";
import { SocialPivot } from "./pivots/SocialPivot";
import { SettingsPivot } from "./pivots/SettingsPivot";

function parseInitialLocation(): { pivot: PivotId; projectSlug: string | null } {
  const hash = window.location.hash.replace(/^#\/?/, "").trim();
  if (!hash) return { pivot: "home", projectSlug: null };
  const [first, second] = hash.split("/");
  if (first === "projects") {
    const match = second ? PROJECTS.find((p) => p.slug === second) : null;
    return { pivot: "projects", projectSlug: match ? match.slug : null };
  }
  if (first === "home" || first === "lab" || first === "social" || first === "settings") {
    return { pivot: first, projectSlug: null };
  }
  // Backwards-compatible aliases from the old 2006 Blades URLs
  if (first === "profile") return { pivot: "social", projectSlug: null };
  if (first === "system") return { pivot: "settings", projectSlug: null };
  return { pivot: "home", projectSlug: null };
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

interface SnapEvent extends Event {
  snapTargetInline?: Element | null;
}

function DashboardApp() {
  const initial = useMemo(() => parseInitialLocation(), []);
  const isMobile = useIsMobile();

  const [activePivot, setActivePivot] = useState<PivotId>(initial.pivot);
  const [direction, setDirection] = useState<"left" | "right">("right");
  const [transitionKey, setTransitionKey] = useState(0);
  const [guideOpen, setGuideOpen] = useState(false);
  const [projectCategory, setProjectCategory] = useState<ProjectCategory>("all");
  const [openProject, setOpenProject] = useState<ProjectItem | null>(() =>
    initial.projectSlug ? PROJECTS.find((p) => p.slug === initial.projectSlug) ?? null : null,
  );
  const [soundEnabled, setSoundEnabled] = useState(() => consoleSound.isEnabled());

  const stageRef = useRef<HTMLDivElement>(null);
  const pagerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<PivotId, HTMLButtonElement | null>>>({});
  const visitedPivotsRef = useRef<Set<PivotId>>(new Set([initial.pivot]));
  const activePivotRef = useRef<PivotId>(activePivot);
  const programmaticTargetRef = useRef<PivotId | null>(null);
  const programmaticTimerRef = useRef<number | null>(null);

  activePivotRef.current = activePivot;

  const { preference: themePreference, resolved: resolvedTheme, setPreference: setThemePref } = useTheme();
  const { status: bmoStatus, loading: bmoLoading, refresh: refreshBmo } = useBmoStatus();
  const { gamerscore, unlock } = useAchievements();

  const syncHash = useCallback((pivot: PivotId, openSlug: string | null) => {
    const nextHash = openSlug ? `#projects/${openSlug}` : `#${pivot}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, "", nextHash);
    }
  }, []);

  const recordPivotVisit = useCallback(
    (nextPivot: PivotId) => {
      visitedPivotsRef.current.add(nextPivot);
      if (visitedPivotsRef.current.size === PIVOTS.length) {
        unlock("dashboard-tour");
      }
    },
    [unlock],
  );

  const commitSwipePivot = useCallback(
    (nextPivot: PivotId) => {
      if (nextPivot === activePivotRef.current) return;
      const currentIdx = PIVOTS.findIndex((p) => p.id === activePivotRef.current);
      const nextIdx = PIVOTS.findIndex((p) => p.id === nextPivot);
      setDirection(nextIdx >= currentIdx ? "right" : "left");
      setActivePivot(nextPivot);
      consoleSound.play("pivot");
      syncHash(nextPivot, null);
      recordPivotVisit(nextPivot);
    },
    [recordPivotVisit, syncHash],
  );

  const scrollPagerToPivot = useCallback((nextPivot: PivotId, instant = false) => {
    const pager = pagerRef.current;
    if (!pager) return;
    const nextIdx = PIVOTS.findIndex((p) => p.id === nextPivot);
    if (nextIdx < 0) return;

    if (programmaticTimerRef.current !== null) {
      window.clearTimeout(programmaticTimerRef.current);
      programmaticTimerRef.current = null;
    }

    const useInstant = instant || prefersReducedMotion();
    if (!useInstant) {
      programmaticTargetRef.current = nextPivot;
      programmaticTimerRef.current = window.setTimeout(() => {
        programmaticTargetRef.current = null;
        programmaticTimerRef.current = null;
      }, 600);
    } else {
      programmaticTargetRef.current = null;
    }

    pager.scrollTo({
      left: nextIdx * pager.clientWidth,
      behavior: useInstant ? "auto" : "smooth",
    });
  }, []);

  const switchPivot = useCallback(
    (nextPivot: PivotId, explicitDir?: "left" | "right") => {
      if (nextPivot === activePivotRef.current) {
        if (isMobile) {
          scrollPagerToPivot(nextPivot, false);
        }
        return;
      }

      const currentIdx = PIVOTS.findIndex((p) => p.id === activePivotRef.current);
      const nextIdx = PIVOTS.findIndex((p) => p.id === nextPivot);
      setDirection(explicitDir ?? (nextIdx >= currentIdx ? "right" : "left"));
      setActivePivot(nextPivot);
      if (!isMobile) {
        setTransitionKey((k) => k + 1);
      } else {
        scrollPagerToPivot(nextPivot, false);
      }
      consoleSound.play("pivot");
      syncHash(nextPivot, null);
      recordPivotVisit(nextPivot);
    },
    [isMobile, recordPivotVisit, scrollPagerToPivot, syncHash],
  );

  // Align horizontal pager immediately on mobile mount and viewport resize/orientation changes
  useLayoutEffect(() => {
    if (!isMobile) return;
    const pager = pagerRef.current;
    if (!pager) return;

    const alignNow = () => {
      const idx = PIVOTS.findIndex((p) => p.id === activePivotRef.current);
      if (idx >= 0 && pager.clientWidth > 0) {
        pager.scrollLeft = idx * pager.clientWidth;
      }
    };

    alignNow();

    if (typeof ResizeObserver === "undefined") return;
    let lastWidth = pager.clientWidth;
    const ro = new ResizeObserver(() => {
      if (pager.clientWidth > 0 && pager.clientWidth !== lastWidth) {
        lastWidth = pager.clientWidth;
        alignNow();
      }
    });
    ro.observe(pager);
    return () => ro.disconnect();
  }, [isMobile]);

  // Synchronize horizontal swipe gestures with active pivot state (scrollsnapchange + fallback)
  useEffect(() => {
    if (!isMobile) return;
    const pager = pagerRef.current;
    if (!pager) return;

    const resolveFromScroll = () => {
      const width = pager.clientWidth;
      if (width <= 0) return;
      const idx = Math.round(pager.scrollLeft / width);
      const clamped = Math.max(0, Math.min(PIVOTS.length - 1, idx));
      const nextId = PIVOTS[clamped].id;

      if (programmaticTargetRef.current) {
        if (nextId === programmaticTargetRef.current) {
          programmaticTargetRef.current = null;
          if (programmaticTimerRef.current !== null) {
            window.clearTimeout(programmaticTimerRef.current);
            programmaticTimerRef.current = null;
          }
        }
        return;
      }

      commitSwipePivot(nextId);
    };

    const handleUserGestureStart = () => {
      programmaticTargetRef.current = null;
      if (programmaticTimerRef.current !== null) {
        window.clearTimeout(programmaticTimerRef.current);
        programmaticTimerRef.current = null;
      }
    };

    const handleSnapChange = (event: Event) => {
      const snapTarget = (event as SnapEvent).snapTargetInline as HTMLElement | null | undefined;
      const slideId = snapTarget?.dataset?.pivotSlide as PivotId | undefined;
      if (!slideId) {
        resolveFromScroll();
        return;
      }

      if (programmaticTargetRef.current) {
        if (slideId === programmaticTargetRef.current) {
          programmaticTargetRef.current = null;
          if (programmaticTimerRef.current !== null) {
            window.clearTimeout(programmaticTimerRef.current);
            programmaticTimerRef.current = null;
          }
        }
        return;
      }

      commitSwipePivot(slideId);
    };

    let scrollDebounce: number | null = null;
    const handleScroll = () => {
      if (scrollDebounce !== null) {
        window.clearTimeout(scrollDebounce);
      }
      scrollDebounce = window.setTimeout(() => {
        scrollDebounce = null;
        resolveFromScroll();
      }, 95);
    };

    const handleScrollEnd = () => {
      if (scrollDebounce !== null) {
        window.clearTimeout(scrollDebounce);
        scrollDebounce = null;
      }
      resolveFromScroll();
    };

    pager.addEventListener("pointerdown", handleUserGestureStart, { passive: true });
    pager.addEventListener("touchstart", handleUserGestureStart, { passive: true });
    pager.addEventListener("scrollsnapchange", handleSnapChange);
    pager.addEventListener("scrollend", handleScrollEnd);
    pager.addEventListener("scroll", handleScroll, { passive: true });

    // IntersectionObserver fallback for Safari/Firefox when settling without scrollsnapchange
    let observer: IntersectionObserver | null = null;
    if (!("onscrollsnapchange" in HTMLElement.prototype) && typeof IntersectionObserver !== "undefined") {
      const slides = pager.querySelectorAll<HTMLElement>("[data-pivot-slide]");
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting || entry.intersectionRatio < 0.6) continue;
            const slideId = (entry.target as HTMLElement).dataset.pivotSlide as PivotId | undefined;
            if (!slideId) continue;
            if (programmaticTargetRef.current) {
              if (slideId === programmaticTargetRef.current) {
                programmaticTargetRef.current = null;
              }
              continue;
            }
            commitSwipePivot(slideId);
          }
        },
        { root: pager, threshold: 0.6 },
      );
      slides.forEach((slide) => observer!.observe(slide));
    }

    return () => {
      if (scrollDebounce !== null) window.clearTimeout(scrollDebounce);
      pager.removeEventListener("pointerdown", handleUserGestureStart);
      pager.removeEventListener("touchstart", handleUserGestureStart);
      pager.removeEventListener("scrollsnapchange", handleSnapChange);
      pager.removeEventListener("scrollend", handleScrollEnd);
      pager.removeEventListener("scroll", handleScroll);
      observer?.disconnect();
    };
  }, [commitSwipePivot, isMobile]);

  useEffect(() => {
    return () => {
      if (programmaticTimerRef.current !== null) {
        window.clearTimeout(programmaticTimerRef.current);
      }
    };
  }, []);

  // Keep active tab scrolled cleanly into view on desktop narrow viewports
  useEffect(() => {
    if (isMobile) return;
    const tabEl = tabRefs.current[activePivot];
    if (tabEl && typeof tabEl.scrollIntoView === "function") {
      tabEl.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }, [activePivot, isMobile]);

  const stepPivot = useCallback(
    (delta: -1 | 1) => {
      const idx = PIVOTS.findIndex((p) => p.id === activePivotRef.current);
      const nextIdx = (idx + delta + PIVOTS.length) % PIVOTS.length;
      switchPivot(PIVOTS[nextIdx].id, delta > 0 ? "right" : "left");
    },
    [switchPivot],
  );

  const handleOpenProject = useCallback(
    (project: ProjectItem) => {
      consoleSound.play("select");
      setOpenProject(project);
      unlock("spec-sheet");
      if (project.hasLiveBmoStatus) {
        unlock("live-signal");
      }
      syncHash(activePivotRef.current, project.slug);
    },
    [syncHash, unlock],
  );

  const handleCloseProject = useCallback(() => {
    setOpenProject(null);
    syncHash(activePivotRef.current, null);
  }, [syncHash]);

  const handleToggleGuide = useCallback(() => {
    setGuideOpen((prev) => {
      const next = !prev;
      consoleSound.play(next ? "guide" : "back");
      if (next) unlock("guide-master");
      return next;
    });
  }, [unlock]);

  const handleInspectBmo = useCallback(() => {
    const bmo = PROJECTS.find((p) => p.slug === "bmo");
    if (bmo) handleOpenProject(bmo);
  }, [handleOpenProject]);

  const handleChangeTheme = useCallback(
    (pref: ThemePreference) => {
      consoleSound.play("select");
      setThemePref(pref);
      if (pref === "carbon") {
        unlock("night-shift");
      }
    },
    [setThemePref, unlock],
  );

  const handleToggleSound = useCallback(() => {
    const next = !soundEnabled;
    consoleSound.setEnabled(next);
    setSoundEnabled(next);
    if (next) consoleSound.play("select");
  }, [soundEnabled]);

  const handleRefreshBmo = useCallback(() => {
    unlock("live-signal");
    void refreshBmo();
  }, [refreshBmo, unlock]);

  const handleSpatialMove = useCallback((dir: SpatialDirection): boolean => {
    const container = stageRef.current?.querySelector<HTMLElement>('[data-spatial-grid="true"]');
    if (!container) return false;

    const active = document.activeElement as HTMLElement | null;
    const insideGrid = Boolean(active && container.contains(active) && active.dataset.metroTile === "true");

    if (!insideGrid) {
      if (dir === "down" || dir === "up") {
        const first = container.querySelector<HTMLElement>('[data-metro-tile="true"]');
        if (first) {
          consoleSound.play("focus");
          first.focus();
          first.scrollIntoView({ block: "nearest", inline: "nearest" });
          return true;
        }
      }
      return false;
    }

    const next = findSpatialCandidate(container, active!, dir);
    if (next) {
      consoleSound.play("focus");
      next.focus();
      next.scrollIntoView({ block: "nearest", inline: "nearest" });
      return true;
    }

    return false;
  }, []);

  const handleConfirm = useCallback(() => {
    const container = stageRef.current;
    const active = document.activeElement as HTMLElement | null;
    if (active && container?.contains(active) && active.dataset.metroTile === "true") {
      active.click();
      return;
    }
    if (activePivotRef.current === "home" || activePivotRef.current === "projects") {
      handleOpenProject(PROJECTS[0]);
    }
  }, [handleOpenProject]);

  const { gamepadName, lastButton } = useConsoleInput({
    onPrevPivot: () => stepPivot(-1),
    onNextPivot: () => stepPivot(1),
    onSpatialMove: handleSpatialMove,
    onConfirm: handleConfirm,
    onBack: () => {
      if (guideOpen) setGuideOpen(false);
      else if (openProject) handleCloseProject();
    },
    onToggleGuide: handleToggleGuide,
    onInspectBmo: handleInspectBmo,
    onControllerInput: () => unlock("player-one"),
    disabled: guideOpen || Boolean(openProject),
  });

  const activeIndex = PIVOTS.findIndex((p) => p.id === activePivot);
  const prevMeta = PIVOTS[(activeIndex - 1 + PIVOTS.length) % PIVOTS.length];
  const nextMeta = PIVOTS[(activeIndex + 1) % PIVOTS.length];
  const bmoState = bmoStatus?.state ?? "offline";

  const renderPivot = (pivotId: PivotId) => {
    if (pivotId === "home") {
      return (
        <HomePivot
          bmoStatus={bmoStatus}
          bmoLoading={bmoLoading}
          onJumpPivot={(p) => switchPivot(p)}
          onOpenProject={handleOpenProject}
        />
      );
    }
    if (pivotId === "projects") {
      return (
        <ProjectsPivot
          category={projectCategory}
          bmoStatus={bmoStatus}
          onChangeCategory={setProjectCategory}
          onOpenProject={handleOpenProject}
        />
      );
    }
    if (pivotId === "lab") {
      return <LabPivot onOpenProject={handleOpenProject} />;
    }
    if (pivotId === "social") {
      return (
        <SocialPivot
          bmoStatus={bmoStatus}
          bmoLoading={bmoLoading}
          onOpenProject={handleOpenProject}
          onRefreshBmo={handleRefreshBmo}
        />
      );
    }
    return (
      <SettingsPivot
        themePreference={themePreference}
        resolvedTheme={resolvedTheme}
        soundEnabled={soundEnabled}
        gamepadName={gamepadName}
        lastButton={lastButton}
        bmoStatus={bmoStatus}
        onChangeTheme={handleChangeTheme}
        onToggleSound={handleToggleSound}
        onRefreshBmo={handleRefreshBmo}
      />
    );
  };

  return (
    <div className="metro-viewport">
      {/* Top Compact Identity / Gamercard Header (Desktop: top-right; Mobile: full-width top bar) */}
      <header className="metro-top-chrome">
        <div className="metro-gamercard-corner">
          <button
            type="button"
            className="metro-profile-trigger"
            onClick={handleToggleGuide}
            aria-expanded={guideOpen}
            aria-label="Open Xbox Guide (shortcut G or Y)"
            data-testid="guide-orb-button"
          >
            <span className="metro-profile-meta">
              <span className="metro-profile-name">NotDomino</span>
              <span className="metro-profile-sub" data-testid="topbar-bmo-chip">
                <span className={`status-dot status-dot-${bmoState}`} />
                <span>
                  BMO: {bmoLoading ? "..." : bmoState} · {gamerscore}G
                </span>
              </span>
            </span>
            <span className="metro-guide-chip">
              <span className="metro-guide-chip-label">Guide</span>
              <span className="metro-avatar-square" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <rect x="6" y="3" width="12" height="18" rx="1.5" stroke="#ffffff" strokeWidth="1.8" />
                  <line x1="8" y1="12" x2="16" y2="12" stroke="#ffffff" strokeWidth="1.5" />
                  <circle cx="12" cy="7.5" r="1.4" fill="#ffffff" />
                  <circle cx="10" cy="15.5" r="1.2" fill="#ffffff" />
                  <circle cx="14" cy="17.5" r="1.2" fill="#ffffff" />
                </svg>
              </span>
            </span>
          </button>
        </div>
      </header>

      {/* Single Semantic Pivot Tab Bar (Desktop: centered top panoramic strip; Mobile: docked bottom bar) */}
      <nav
        className="metro-pivot-bar"
        role="tablist"
        aria-label="Xbox 360 Metro dashboard sections"
        data-testid="pivot-tablist"
      >
        {PIVOTS.map((pivot) => {
          const selected = pivot.id === activePivot;
          return (
            <button
              key={pivot.id}
              ref={(el) => {
                tabRefs.current[pivot.id] = el;
              }}
              id={`pivot-tab-${pivot.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              className="metro-pivot-tab"
              data-testid={`pivot-tab-${pivot.id}`}
              onClick={() => switchPivot(pivot.id)}
            >
              <span className="metro-pivot-tab-icon" aria-hidden="true">
                <MobileTabGlyph kind={pivot.peekIcon} size={19} />
              </span>
              <span className="metro-pivot-tab-label">{pivot.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Main Stage Band (Desktop: centered tiles + peeking strips; Mobile: 1:1 swipeable horizontal pager) */}
      <main className="metro-stage-band" aria-label="Xbox 360 Metro Dashboard">
        {isMobile ? (
          <div
            ref={pagerRef}
            className="metro-mobile-pager"
            data-active-pivot={activePivot}
            data-testid="active-pivot"
            aria-label="Swipe left or right to switch dashboard tabs"
          >
            {PIVOTS.map((pivot) => {
              const isCurrent = pivot.id === activePivot;
              return (
                <section
                  key={pivot.id}
                  className="metro-mobile-slide"
                  data-pivot-slide={pivot.id}
                  data-testid={`mobile-slide-${pivot.id}`}
                  role="tabpanel"
                  aria-labelledby={`pivot-tab-${pivot.id}`}
                  aria-hidden={!isCurrent}
                >
                  <div className="metro-mobile-slide-inner">{renderPivot(pivot.id)}</div>
                </section>
              );
            })}
          </div>
        ) : (
          <>
            {/* Left Peeking Neighbor Strip */}
            <button
              type="button"
              className="metro-peek metro-peek-left"
              onClick={() => switchPivot(prevMeta.id, "left")}
              aria-label={`Switch to ${prevMeta.label} tab`}
              data-testid={`peek-prev-${prevMeta.id}`}
            >
              <span
                className={`metro-peek-tile ${
                  prevMeta.peekTone === "green" ? "metro-peek-tile-green" : "metro-peek-tile-slate"
                }`}
              >
                <span className="metro-peek-icon">
                  <PivotPeekIcon kind={prevMeta.peekIcon} size={42} />
                </span>
                <span className="metro-peek-label">{prevMeta.peekTopLabel}</span>
              </span>
              <span className="metro-peek-tile metro-peek-tile-slate">
                <span className="metro-peek-label">{prevMeta.peekBottomLabel}</span>
              </span>
            </button>

            {/* Active Center Tile Canvas */}
            <section
              ref={stageRef}
              className="metro-canvas"
              role="tabpanel"
              aria-labelledby={`pivot-tab-${activePivot}`}
              data-active-pivot={activePivot}
              data-testid="active-pivot"
            >
              <div
                key={transitionKey}
                className={`metro-stage-scroll ${
                  direction === "right" ? "metro-anim-right" : "metro-anim-left"
                }`}
              >
                {renderPivot(activePivot)}
              </div>
            </section>

            {/* Right Peeking Neighbor Strip */}
            <button
              type="button"
              className="metro-peek metro-peek-right"
              onClick={() => switchPivot(nextMeta.id, "right")}
              aria-label={`Switch to ${nextMeta.label} tab`}
              data-testid={`peek-next-${nextMeta.id}`}
            >
              <span
                className={`metro-peek-tile ${
                  nextMeta.peekTone === "green" ? "metro-peek-tile-green" : "metro-peek-tile-slate"
                }`}
              >
                <span className="metro-peek-icon">
                  <PivotPeekIcon kind={nextMeta.peekIcon} size={42} />
                </span>
                <span className="metro-peek-label">{nextMeta.peekTopLabel}</span>
              </span>
              <span className="metro-peek-tile metro-peek-tile-slate">
                <span className="metro-peek-label">{nextMeta.peekBottomLabel}</span>
              </span>
            </button>
          </>
        )}
      </main>

      {/* Bottom Floating Xbox Controller Legend (Desktop only; completely hidden on mobile) */}
      <footer className="metro-footer" data-testid="metro-footer">
        <div className="metro-prompt-group">
          <button type="button" className="metro-prompt" onClick={handleConfirm}>
            <span className="btn-cap btn-cap-a">A</span>
            <span>Select</span>
          </button>

          <button type="button" className="metro-prompt" onClick={handleInspectBmo}>
            <span className="btn-cap btn-cap-x">X</span>
            <span>BMO Status</span>
          </button>

          <button type="button" className="metro-prompt" onClick={handleToggleGuide}>
            <span className="btn-cap btn-cap-y">Y</span>
            <span>Guide</span>
          </button>
        </div>

        <div className="metro-prompt-group metro-hide-mobile">
          <button type="button" className="metro-prompt" onClick={() => stepPivot(-1)}>
            <span className="btn-cap btn-cap-bumper">LB</span>
            <span>{prevMeta.label}</span>
          </button>
          <button type="button" className="metro-prompt" onClick={() => stepPivot(1)}>
            <span className="btn-cap btn-cap-bumper">RB</span>
            <span>{nextMeta.label}</span>
          </button>
          <button
            type="button"
            className="metro-prompt"
            onClick={handleToggleSound}
            aria-label={soundEnabled ? "Mute UI sounds" : "Enable UI sounds"}
            style={{ fontFamily: "var(--font-mono)", fontSize: "0.74rem", opacity: 0.85 }}
          >
            SFX: {soundEnabled ? "ON" : "OFF"}
          </button>
        </div>
      </footer>

      <GuideDrawer
        open={guideOpen}
        themePreference={themePreference}
        soundEnabled={soundEnabled}
        bmoStatus={bmoStatus}
        onClose={() => setGuideOpen(false)}
        onChangeTheme={handleChangeTheme}
        onToggleSound={handleToggleSound}
        onRefreshBmo={handleRefreshBmo}
        onOpenProject={handleOpenProject}
      />

      <ProjectDetailDialog
        project={openProject}
        bmoStatus={bmoStatus}
        onClose={handleCloseProject}
        onRefreshBmo={handleRefreshBmo}
      />
    </div>
  );
}

export function App() {
  return (
    <AchievementProvider>
      <DashboardApp />
    </AchievementProvider>
  );
}

export default App;
