import type { BladeId, BmoStatusResponse, ProjectItem } from "../types";
import { PROJECTS } from "../data/projects";
import { MAX_GAMERSCORE, useAchievements } from "../lib/achievements";
import { consoleSound } from "../lib/sound";
import { GamerpicAvatar, ProjectCoverArt } from "../components/CoverArt";

interface ProfileBladeProps {
  bmoStatus: BmoStatusResponse | null;
  bmoLoading: boolean;
  onJumpBlade: (blade: BladeId) => void;
  onOpenProject: (project: ProjectItem) => void;
  onOpenGuide: () => void;
  onRefreshBmo: () => void;
}

export function ProfileBlade({
  bmoStatus,
  bmoLoading,
  onJumpBlade,
  onOpenProject,
  onOpenGuide,
  onRefreshBmo,
}: ProfileBladeProps) {
  const { gamerscore, unlockedIds } = useAchievements();
  const theCube = PROJECTS.find((p) => p.slug === "the-cube")!;
  const bmo = PROJECTS.find((p) => p.slug === "bmo")!;
  const wikiedge = PROJECTS.find((p) => p.slug === "wikiedge")!;

  const bmoState = bmoStatus?.state ?? "offline";
  const bmoLabel = bmoLoading
    ? "Pinging bmo.jonesy.xyz..."
    : bmoState === "online"
      ? `Online (${bmoStatus?.guildCount ?? 0} servers)`
      : bmoState === "standby"
        ? "Standby (Web UI live)"
        : "Offline / Unreachable";

  return (
    <div style={{ display: "grid", gap: 18 }}>
      {/* Classic 2006 Gamercard Strip */}
      <section className="panel-360" aria-label="Gamercard">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16, minWidth: 0 }}>
            <GamerpicAvatar size={76} />
            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <h2
                  style={{
                    margin: 0,
                    fontFamily: "var(--font-display)",
                    fontSize: "clamp(1.35rem, 2.2vw, 1.7rem)",
                    fontWeight: 800,
                    letterSpacing: "0.02em",
                  }}
                >
                  NotDomino
                </h2>
                <span className="tag-360" style={{ color: "var(--xbox-lime-deep)", fontWeight: 700 }}>
                  LIVE // jonesy.xyz
                </span>
              </div>
              <p
                style={{
                  margin: "5px 0 8px",
                  color: "var(--ink-secondary)",
                  fontSize: "0.92rem",
                  maxWidth: "56ch",
                  lineHeight: 1.45,
                }}
              >
                Indie tinkerer building weird physics games, Discord music bots, offline Android AI,
                Linux desktop widgets, and fast client websites.
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.78rem",
                    color: "var(--ink-secondary)",
                  }}
                >
                  Rep:{" "}
                  <span style={{ color: "var(--blade-profile)", letterSpacing: "0.08em" }} aria-label="5 out of 5 stars">
                    ★★★★★
                  </span>
                </span>
                <span className="tag-360">Zone: Workbench</span>
                <span className="tag-360">5 Featured Builds</span>
              </div>
            </div>
          </div>

          {/* Gamerscore Meter */}
          <div className="well-360" style={{ minWidth: 196 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                marginBottom: 6,
              }}
            >
              <span className="section-label" style={{ margin: 0 }}>
                Gamerscore
              </span>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontWeight: 700,
                  fontSize: "0.95rem",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {gamerscore} / {MAX_GAMERSCORE}G
              </span>
            </div>
            <div
              style={{
                height: 8,
                borderRadius: 999,
                background: "var(--border-subtle)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${Math.round((gamerscore / MAX_GAMERSCORE) * 100)}%`,
                  height: "100%",
                  borderRadius: 999,
                  background: "linear-gradient(90deg, var(--xbox-lime-deep), var(--xbox-lime-bright))",
                }}
              />
            </div>
            <div
              style={{
                marginTop: 6,
                fontFamily: "var(--font-mono)",
                fontSize: "0.72rem",
                color: "var(--ink-muted)",
              }}
            >
              {unlockedIds.length} of 6 dashboard achievements
            </div>
          </div>
        </div>
      </section>

      {/* Asymmetric Main Split: Featured Builds vs Console Actions */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
          gap: 16,
          alignItems: "start",
        }}
      >
        {/* Left: Currently Building Spotlight */}
        <section className="panel-360" style={{ display: "grid", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <p className="section-label" style={{ margin: 0 }}>
              Currently Building
            </p>
            <span className="tag-360">Active Slot 01</span>
          </div>

          <ProjectCoverArt project={theCube} />

          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <h3
                style={{
                  margin: 0,
                  fontFamily: "var(--font-display)",
                  fontSize: "1.2rem",
                  fontWeight: 800,
                }}
              >
                {theCube.title}
              </h3>
              <span className="tag-360">{theCube.status}</span>
            </div>
            <p style={{ margin: "6px 0 12px", fontSize: "0.88rem", color: "var(--ink-secondary)", lineHeight: 1.5 }}>
              {theCube.tagline}. Shifting steel chambers, soundstage traps, soul orbs, and a live studio audience.
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn-360 btn-360-primary"
                onClick={() => onOpenProject(theCube)}
              >
                Inspect The Cube
              </button>
              <button
                type="button"
                className="btn-360"
                onClick={() => onJumpBlade("lab")}
              >
                Read Devlog
              </button>
            </div>
          </div>
        </section>

        {/* Right: Live BMO Tile + Quick Navigation Rows */}
        <div style={{ display: "grid", gap: 14 }}>
          {/* Live BMO Presence Panel */}
          <section className="panel-360" style={{ display: "grid", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <p className="section-label" style={{ margin: 0 }}>
                Live Service Signal
              </p>
              <button
                type="button"
                className="telemetry-chip telemetry-chip-btn"
                onClick={() => {
                  consoleSound.play("focus");
                  onRefreshBmo();
                }}
              >
                Refresh
              </button>
            </div>

            <div className="well-360" style={{ display: "grid", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className={`status-dot status-dot-${bmoState}`} />
                  <strong style={{ fontFamily: "var(--font-display)", fontSize: "1rem" }}>
                    BMO Discord Bot
                  </strong>
                </div>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.74rem", color: "var(--ink-muted)" }}>
                  bmo.jonesy.xyz
                </span>
              </div>
              <div style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}>{bmoLabel}</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", paddingTop: 2 }}>
                <a
                  href="https://bmo.jonesy.xyz"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-360 btn-360-primary"
                  style={{ padding: "6px 13px", fontSize: "0.8rem" }}
                >
                  Open Web Deck
                </a>
                <button
                  type="button"
                  className="btn-360"
                  style={{ padding: "6px 13px", fontSize: "0.8rem" }}
                  onClick={() => onOpenProject(bmo)}
                >
                  View Specs
                </button>
              </div>
            </div>
          </section>

          {/* Console Quick Actions */}
          <section className="panel-360" style={{ display: "grid", gap: 8 }}>
            <p className="section-label" style={{ margin: 0 }}>
              Quick Launch
            </p>
            <button
              type="button"
              className="blade-row"
              onClick={() => onJumpBlade("projects")}
            >
              <div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 700 }}>
                  Browse Full Projects Library
                </div>
                <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                  The Cube, BMO, WikiEdge, PureGym Widget, JDS
                </div>
              </div>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.74rem", color: "var(--ink-muted)" }}>
                5 ITEMS
              </span>
            </button>

            <button
              type="button"
              className="blade-row"
              onClick={() => onOpenProject(wikiedge)}
            >
              <div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 700 }}>
                  WikiEdge Offline AI Demo
                </div>
                <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                  Watch airplane-mode RAG and ASCII water captures
                </div>
              </div>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.74rem", color: "var(--ink-muted)" }}>
                OPEN SOURCE
              </span>
            </button>

            <button
              type="button"
              className="blade-row"
              onClick={onOpenGuide}
            >
              <div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 700 }}>
                  Open Slide-Over Guide
                </div>
                <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                  Theme switcher, UI audio, and shortcuts (Press G)
                </div>
              </div>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.74rem", color: "var(--ink-muted)" }}>
                GUIDE
              </span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
