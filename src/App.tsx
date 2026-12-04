import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { BladeId, ProjectCategory, ProjectItem, ThemePreference } from "./types";
import { BLADES } from "./data/blades";
import { PROJECTS } from "./data/projects";
import { AchievementProvider, useAchievements } from "./lib/achievements";
import { useConsoleInput } from "./lib/gamepad";
import { consoleSound } from "./lib/sound";
import { useTheme } from "./lib/theme";
import { useBmoStatus } from "./lib/useBmoStatus";
import { XboxOrb } from "./components/CoverArt";
import { GuideDrawer } from "./components/GuideDrawer";
import { ProjectDetailDialog } from "./components/ProjectDetailDialog";
import { ProfileBlade } from "./blades/ProfileBlade";
import { ProjectsBlade } from "./blades/ProjectsBlade";
import { LabBlade } from "./blades/LabBlade";
import { SystemBlade } from "./blades/SystemBlade";

function parseInitialLocation(): { blade: BladeId; projectSlug: string | null } {
  const hash = window.location.hash.replace(/^#\/?/, "").trim();
  if (!hash) return { blade: "profile", projectSlug: null };
  const [first, second] = hash.split("/");
  if (first === "projects") {
    const match = second ? PROJECTS.find((p) => p.slug === second) : null;
    return { blade: "projects", projectSlug: match ? match.slug : null };
  }
  if (first === "profile" || first === "lab" || first === "system") {
    return { blade: first, projectSlug: null };
  }
  return { blade: "profile", projectSlug: null };
}

function formatClock(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
}

function DashboardApp() {
  const initial = useMemo(() => parseInitialLocation(), []);
  const [activeBlade, setActiveBlade] = useState<BladeId>(initial.blade);
  const [direction, setDirection] = useState<"left" | "right">("right");
  const [transitionKey, setTransitionKey] = useState(0);
  const [guideOpen, setGuideOpen] = useState(false);
  const [projectCategory, setProjectCategory] = useState<ProjectCategory>("all");
  const [selectedProjectSlug, setSelectedProjectSlug] = useState<string>(
    initial.projectSlug ?? PROJECTS[0].slug,
  );
  const [openProject, setOpenProject] = useState<ProjectItem | null>(() =>
    initial.projectSlug ? PROJECTS.find((p) => p.slug === initial.projectSlug) ?? null : null,
  );
  const [soundEnabled, setSoundEnabled] = useState(() => consoleSound.isEnabled());
  const [clock, setClock] = useState(() => formatClock(new Date()));

  const visitedBladesRef = useRef<Set<BladeId>>(new Set([initial.blade]));
  const { preference: themePreference, resolved: resolvedTheme, setPreference: setThemePref } = useTheme();
  const { status: bmoStatus, loading: bmoLoading, refresh: refreshBmo } = useBmoStatus();
  const { unlock } = useAchievements();

  useEffect(() => {
    const timer = window.setInterval(() => setClock(formatClock(new Date())), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const syncHash = useCallback((blade: BladeId, openSlug: string | null) => {
    const nextHash = openSlug ? `#projects/${openSlug}` : `#${blade}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, "", nextHash);
    }
  }, []);

  const switchBlade = useCallback(
    (nextBlade: BladeId) => {
      if (nextBlade === activeBlade) return;
      const currentIdx = BLADES.findIndex((b) => b.id === activeBlade);
      const nextIdx = BLADES.findIndex((b) => b.id === nextBlade);
      setDirection(nextIdx >= currentIdx ? "right" : "left");
      setActiveBlade(nextBlade);
      setTransitionKey((k) => k + 1);
      consoleSound.play("blade");
      syncHash(nextBlade, null);

      visitedBladesRef.current.add(nextBlade);
      if (visitedBladesRef.current.size === BLADES.length) {
        unlock("blade-runner");
      }
    },
    [activeBlade, syncHash, unlock],
  );

  const stepBlade = useCallback(
    (delta: -1 | 1) => {
      const idx = BLADES.findIndex((b) => b.id === activeBlade);
      const nextIdx = (idx + delta + BLADES.length) % BLADES.length;
      switchBlade(BLADES[nextIdx].id);
    },
    [activeBlade, switchBlade],
  );

  const handleOpenProject = useCallback(
    (project: ProjectItem) => {
      consoleSound.play("select");
      setSelectedProjectSlug(project.slug);
      setOpenProject(project);
      unlock("spec-sheet");
      if (project.hasLiveBmoStatus) {
        unlock("live-signal");
      }
      syncHash("projects", project.slug);
    },
    [syncHash, unlock],
  );

  const handleCloseProject = useCallback(() => {
    setOpenProject(null);
    syncHash(activeBlade, null);
  }, [activeBlade, syncHash]);

  const handleToggleGuide = useCallback(() => {
    setGuideOpen((prev) => {
      const next = !prev;
      consoleSound.play(next ? "guide" : "back");
      if (next) unlock("guide-master");
      return next;
    });
  }, [unlock]);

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

  const filteredProjects = useMemo(
    () =>
      projectCategory === "all"
        ? PROJECTS
        : PROJECTS.filter((p) => p.category === projectCategory),
    [projectCategory],
  );

  const moveProjectSelection = useCallback(
    (delta: -1 | 1) => {
      if (activeBlade !== "projects" || filteredProjects.length === 0) return;
      const idx = filteredProjects.findIndex((p) => p.slug === selectedProjectSlug);
      const nextIdx =
        idx < 0 ? 0 : (idx + delta + filteredProjects.length) % filteredProjects.length;
      consoleSound.play("focus");
      setSelectedProjectSlug(filteredProjects[nextIdx].slug);
    },
    [activeBlade, filteredProjects, selectedProjectSlug],
  );

  const confirmSelectedProject = useCallback(() => {
    if (activeBlade !== "projects") return;
    const match =
      filteredProjects.find((p) => p.slug === selectedProjectSlug) ?? filteredProjects[0];
    if (match) handleOpenProject(match);
  }, [activeBlade, filteredProjects, handleOpenProject, selectedProjectSlug]);

  const { gamepadName, lastButton } = useConsoleInput({
    onPrevBlade: () => stepBlade(-1),
    onNextBlade: () => stepBlade(1),
    onMoveUp: () => moveProjectSelection(-1),
    onMoveDown: () => moveProjectSelection(1),
    onConfirm: confirmSelectedProject,
    onBack: () => {
      if (guideOpen) setGuideOpen(false);
      else if (openProject) handleCloseProject();
    },
    onToggleGuide: handleToggleGuide,
    onControllerInput: () => unlock("player-one"),
    disabled: guideOpen || Boolean(openProject),
  });

  const activeIndex = BLADES.findIndex((b) => b.id === activeBlade);
  const activeMeta = BLADES[activeIndex];
  const leftSpines = BLADES.slice(0, activeIndex);
  const rightSpines = BLADES.slice(activeIndex + 1);
  const bmoState = bmoStatus?.state ?? "offline";

  return (
    <div className="console-viewport">
      {/* Top Bar */}
      <header className="console-topbar">
        <button
          type="button"
          className="orb-trigger"
          onClick={handleToggleGuide}
          aria-expanded={guideOpen}
          aria-label="Open Console Guide (shortcut G)"
          data-testid="guide-orb-button"
        >
          <XboxOrb size={38} className="orb-sphere" />
          <span className="topbar-brand">
            <span className="topbar-gamertag">NotDomino</span>
            <span className="topbar-domain">jonesy.xyz // 2006 blades</span>
          </span>
        </button>

        <div className="topbar-telemetry">
          <button
            type="button"
            className="telemetry-chip telemetry-chip-btn"
            onClick={() => {
              const bmo = PROJECTS.find((p) => p.slug === "bmo");
              if (bmo) handleOpenProject(bmo);
            }}
            title="Inspect BMO live signal"
            data-testid="topbar-bmo-chip"
          >
            <span className={`status-dot status-dot-${bmoState}`} />
            <span>BMO: {bmoLoading ? "..." : bmoState}</span>
          </button>

          {gamepadName ? (
            <span className="telemetry-chip telemetry-hide-mobile" title={gamepadName}>
              PAD: P1
            </span>
          ) : null}

          <button
            type="button"
            className="telemetry-chip telemetry-chip-btn telemetry-hide-mobile"
            onClick={handleToggleSound}
            aria-label={soundEnabled ? "Mute UI sounds" : "Enable UI sounds"}
          >
            SFX: {soundEnabled ? "ON" : "OFF"}
          </button>

          <span className="telemetry-chip telemetry-hide-mobile" aria-label="Local time">
            {clock}
          </span>
        </div>
      </header>

      {/* Mobile Blade Tabs */}
      <nav className="mobile-blade-tabs" role="tablist" aria-label="Dashboard blades">
        {BLADES.map((blade) => {
          const selected = blade.id === activeBlade;
          return (
            <button
              key={blade.id}
              type="button"
              role="tab"
              aria-selected={selected}
              className="mobile-blade-tab"
              style={
                {
                  "--tab-accent": blade.colorVar,
                  "--tab-accent-strong": blade.colorStrongVar,
                } as React.CSSProperties
              }
              onClick={() => switchBlade(blade.id)}
            >
              {blade.shortLabel}
            </button>
          );
        })}
      </nav>

      {/* Center Curved Blades Chassis */}
      <main className="blades-chassis" aria-label="Xbox 360 Blades Dashboard">
        {/* Left Stacked Curved Spines */}
        {leftSpines.length > 0 ? (
          <div className="spine-stack spine-stack-left" aria-label="Previous blades">
            {leftSpines.map((blade, i) => (
              <button
                key={blade.id}
                type="button"
                className="blade-spine blade-spine-left"
                style={{ "--blade-accent": blade.colorVar } as React.CSSProperties}
                onClick={() => switchBlade(blade.id)}
                aria-label={`Switch to ${blade.label} blade`}
                data-testid={`blade-spine-${blade.id}`}
              >
                <span className="spine-cap" aria-hidden="true" />
                <span className="spine-label">{blade.label}</span>
                <span className="spine-index">0{i + 1}</span>
              </button>
            ))}
          </div>
        ) : null}

        {/* Active Center Blade */}
        <section
          className="active-blade"
          role="tabpanel"
          aria-labelledby="active-blade-heading"
          data-active-blade={activeBlade}
          data-testid="active-blade"
          style={
            {
              "--active-accent": activeMeta.colorVar,
              "--active-accent-strong": activeMeta.colorStrongVar,
              "--active-accent-soft": activeMeta.colorSoftVar,
            } as React.CSSProperties
          }
        >
          <div className="blade-header">
            <div className="blade-header-title-wrap">
              <h1 id="active-blade-heading" className="blade-header-title">
                {activeMeta.label}
              </h1>
              <span className="blade-header-subtitle">{activeMeta.subtitle}</span>
            </div>
            <span className="blade-header-pill">
              BLADE 0{activeIndex + 1} / 0{BLADES.length}
            </span>
          </div>

          <div
            key={transitionKey}
            className={`blade-stage ${
              direction === "right" ? "blade-stage-anim-right" : "blade-stage-anim-left"
            }`}
          >
            {activeBlade === "profile" ? (
              <ProfileBlade
                bmoStatus={bmoStatus}
                bmoLoading={bmoLoading}
                onJumpBlade={switchBlade}
                onOpenProject={handleOpenProject}
                onOpenGuide={handleToggleGuide}
                onRefreshBmo={handleRefreshBmo}
              />
            ) : null}

            {activeBlade === "projects" ? (
              <ProjectsBlade
                category={projectCategory}
                selectedSlug={selectedProjectSlug}
                bmoStatus={bmoStatus}
                onChangeCategory={(cat) => {
                  setProjectCategory(cat);
                  const nextList = cat === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === cat);
                  if (nextList.length > 0) setSelectedProjectSlug(nextList[0].slug);
                }}
                onSelectSlug={setSelectedProjectSlug}
                onOpenProject={handleOpenProject}
              />
            ) : null}

            {activeBlade === "lab" ? <LabBlade onOpenProject={handleOpenProject} /> : null}

            {activeBlade === "system" ? (
              <SystemBlade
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

        {/* Right Stacked Curved Spines */}
        {rightSpines.length > 0 ? (
          <div className="spine-stack spine-stack-right" aria-label="Next blades">
            {rightSpines.map((blade, idx) => (
              <button
                key={blade.id}
                type="button"
                className="blade-spine blade-spine-right"
                style={{ "--blade-accent": blade.colorVar } as React.CSSProperties}
                onClick={() => switchBlade(blade.id)}
                aria-label={`Switch to ${blade.label} blade`}
                data-testid={`blade-spine-${blade.id}`}
              >
                <span className="spine-cap" aria-hidden="true" />
                <span className="spine-label">{blade.label}</span>
                <span className="spine-index">0{activeIndex + idx + 2}</span>
              </button>
            ))}
          </div>
        ) : null}
      </main>

      {/* Bottom Interactive Console Prompt Bar */}
      <footer className="console-footer">
        <div className="prompt-group">
          <button
            type="button"
            className="console-prompt"
            onClick={() => stepBlade(-1)}
          >
            <span className="btn-cap btn-cap-bumper">LB</span>
            <span>Prev Blade</span>
          </button>
          <button
            type="button"
            className="console-prompt"
            onClick={() => stepBlade(1)}
          >
            <span className="btn-cap btn-cap-bumper">RB</span>
            <span>Next Blade</span>
          </button>
          {activeBlade === "projects" ? (
            <button
              type="button"
              className="console-prompt"
              onClick={confirmSelectedProject}
            >
              <span className="btn-cap btn-cap-a">A</span>
              <span>Inspect Build</span>
            </button>
          ) : null}
          <button
            type="button"
            className="console-prompt"
            onClick={handleToggleGuide}
          >
            <span className="btn-cap btn-cap-guide">G</span>
            <span>Guide</span>
          </button>
        </div>

        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.74rem",
            color: "var(--ink-muted)",
          }}
        >
          jonesy.xyz // Cloudflare Pages
        </div>
      </footer>

      <GuideDrawer
        open={guideOpen}
        activeBlade={activeBlade}
        themePreference={themePreference}
        soundEnabled={soundEnabled}
        bmoStatus={bmoStatus}
        onClose={() => setGuideOpen(false)}
        onSelectBlade={switchBlade}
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
