import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PivotId, ProjectCategory, ProjectItem, ThemePreference } from "./types";
import { PIVOTS } from "./data/pivots";
import { PROJECTS } from "./data/projects";
import { AchievementProvider, useAchievements } from "./lib/achievements";
import { findSpatialCandidate, useConsoleInput } from "./lib/gamepad";
import type { SpatialDirection } from "./lib/gamepad";
import { consoleSound } from "./lib/sound";
import { useTheme } from "./lib/theme";
import { useBmoStatus } from "./lib/useBmoStatus";
import { GuideDrawer } from "./components/GuideDrawer";
import { ProjectDetailDialog } from "./components/ProjectDetailDialog";
import { PivotPeekIcon } from "./components/MetroIcons";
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

function DashboardApp() {
  const initial = useMemo(() => parseInitialLocation(), []);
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
  const tabRefs = useRef<Partial<Record<PivotId, HTMLButtonElement | null>>>({});
  const visitedPivotsRef = useRef<Set<PivotId>>(new Set([initial.pivot]));

  const { preference: themePreference, resolved: resolvedTheme, setPreference: setThemePref } = useTheme();
  const { status: bmoStatus, loading: bmoLoading, refresh: refreshBmo } = useBmoStatus();
  const { gamerscore, unlock } = useAchievements();

  const syncHash = useCallback((pivot: PivotId, openSlug: string | null) => {
    const nextHash = openSlug ? `#projects/${openSlug}` : `#${pivot}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, "", nextHash);
    }
  }, []);

  const switchPivot = useCallback(
    (nextPivot: PivotId, explicitDir?: "left" | "right") => {
      if (nextPivot === activePivot) return;
      const currentIdx = PIVOTS.findIndex((p) => p.id === activePivot);
      const nextIdx = PIVOTS.findIndex((p) => p.id === nextPivot);
      setDirection(explicitDir ?? (nextIdx >= currentIdx ? "right" : "left"));
      setActivePivot(nextPivot);
      setTransitionKey((k) => k + 1);
      consoleSound.play("pivot");
      syncHash(nextPivot, null);

      visitedPivotsRef.current.add(nextPivot);
      if (visitedPivotsRef.current.size === PIVOTS.length) {
        unlock("dashboard-tour");
      }
    },
    [activePivot, syncHash, unlock],
  );

  // Keep active tab scrolled cleanly into view on narrow screens
  useEffect(() => {
    const tabEl = tabRefs.current[activePivot];
    if (tabEl && typeof tabEl.scrollIntoView === "function") {
      tabEl.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }, [activePivot]);

  const stepPivot = useCallback(
    (delta: -1 | 1) => {
      const idx = PIVOTS.findIndex((p) => p.id === activePivot);
      const nextIdx = (idx + delta + PIVOTS.length) % PIVOTS.length;
      switchPivot(PIVOTS[nextIdx].id, delta > 0 ? "right" : "left");
    },
    [activePivot, switchPivot],
  );

  const handleOpenProject = useCallback(
    (project: ProjectItem) => {
      consoleSound.play("select");
      setOpenProject(project);
      unlock("spec-sheet");
      if (project.hasLiveBmoStatus) {
        unlock("live-signal");
      }
      syncHash(activePivot, project.slug);
    },
    [activePivot, syncHash, unlock],
  );

  const handleCloseProject = useCallback(() => {
    setOpenProject(null);
    syncHash(activePivot, null);
  }, [activePivot, syncHash]);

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
    if (activePivot === "home" || activePivot === "projects") {
      handleOpenProject(PROJECTS[0]);
    }
  }, [activePivot, handleOpenProject]);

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

  return (
    <div className="metro-viewport">
      {/* Top Panoramic Pivot Header + Compact Gamercard Corner */}
      <header className="metro-header">
        <div className="metro-header-spacer" aria-hidden="true" />

        <nav className="metro-pivot-bar" role="tablist" aria-label="Xbox 360 Metro dashboard sections">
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
                {pivot.label}
              </button>
            );
          })}
        </nav>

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
            <span className="metro-avatar-square" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <rect x="6" y="3" width="12" height="18" rx="1.5" stroke="#ffffff" strokeWidth="1.8" />
                <line x1="8" y1="12" x2="16" y2="12" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx="12" cy="7.5" r="1.4" fill="#ffffff" />
                <circle cx="10" cy="15.5" r="1.2" fill="#ffffff" />
                <circle cx="14" cy="17.5" r="1.2" fill="#ffffff" />
              </svg>
            </span>
          </button>
        </div>
      </header>

      {/* Main Centered Tile Stage + Peeking Adjacent Pivots */}
      <main className="metro-stage-band" aria-label="Xbox 360 Metro Dashboard">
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
            {activePivot === "home" ? (
              <HomePivot
                bmoStatus={bmoStatus}
                bmoLoading={bmoLoading}
                onJumpPivot={(p) => switchPivot(p)}
                onOpenProject={handleOpenProject}
              />
            ) : null}

            {activePivot === "projects" ? (
              <ProjectsPivot
                category={projectCategory}
                bmoStatus={bmoStatus}
                onChangeCategory={setProjectCategory}
                onOpenProject={handleOpenProject}
              />
            ) : null}

            {activePivot === "lab" ? <LabPivot onOpenProject={handleOpenProject} /> : null}

            {activePivot === "social" ? (
              <SocialPivot
                bmoStatus={bmoStatus}
                bmoLoading={bmoLoading}
                onOpenProject={handleOpenProject}
                onRefreshBmo={handleRefreshBmo}
              />
            ) : null}

            {activePivot === "settings" ? (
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
            ) : null}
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
      </main>

      {/* Bottom Floating Xbox Controller Legend (matching reference screenshot) */}
      <footer className="metro-footer">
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
        activePivot={activePivot}
        themePreference={themePreference}
        soundEnabled={soundEnabled}
        bmoStatus={bmoStatus}
        onClose={() => setGuideOpen(false)}
        onSelectPivot={(p) => switchPivot(p)}
        onChangeTheme={handleChangeTheme}
        onToggleSound={handleToggleSound}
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
