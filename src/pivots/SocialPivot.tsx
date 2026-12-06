import type { BmoStatusResponse, ProjectItem } from "../types";
import { PROJECTS } from "../data/projects";
import { ACHIEVEMENTS, MAX_GAMERSCORE, useAchievements } from "../lib/achievements";
import { consoleSound } from "../lib/sound";
import { GamerpicAvatar } from "../components/CoverArt";
import { ExternalArrowGlyph } from "../components/MetroIcons";

interface SocialPivotProps {
  bmoStatus: BmoStatusResponse | null;
  bmoLoading: boolean;
  onOpenProject: (project: ProjectItem) => void;
  onRefreshBmo: () => void;
}

export function SocialPivot({
  bmoStatus,
  bmoLoading,
  onOpenProject,
  onRefreshBmo,
}: SocialPivotProps) {
  const { unlockedIds, gamerscore, resetAll } = useAchievements();
  const bmo = PROJECTS.find((p) => p.slug === "bmo")!;
  const bmoState = bmoStatus?.state ?? "offline";

  return (
    <div className="metro-grid-social" data-spatial-grid="true">
      {/* Left: NotDomino Gamercard + Quick Public Links */}
      <div className="metro-social-primary">
        <section
          className="metro-tile metro-tile-slate metro-tile-static"
          style={{ padding: "16px 18px", justifyContent: "flex-start", gap: 14 }}
        >
          <div className="metro-gamercard-header">
            <GamerpicAvatar size={64} />
            <div className="metro-gamercard-identity">
              <div className="metro-gamercard-title-row">
                <h2 style={{ margin: 0, fontSize: "1.45rem", fontWeight: 300, lineHeight: 1.1 }}>
                  NotDomino
                </h2>
                <span
                  className="metro-tag"
                  style={{ background: "var(--metro-green)", color: "var(--ink-on-tile)", border: 0, fontWeight: 600 }}
                >
                  LIVE · jonesy.xyz
                </span>
              </div>
              <div className="metro-gamercard-meta">
                <span>
                  Rep:{" "}
                  <span style={{ color: "var(--orb-y)", letterSpacing: "0.08em" }} aria-label="5 out of 5 stars">
                    ★★★★★
                  </span>
                </span>
                <span className="metro-tag">Zone: Workbench</span>
                <span className="metro-tag">{gamerscore} / {MAX_GAMERSCORE}G</span>
              </div>
            </div>
          </div>

          <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ink-on-tile-muted)", lineHeight: 1.5 }}>
            Indie tinkerer building weird physics games, Discord music bots, offline Android AI, Linux desktop widgets, and fast client websites.
          </p>

          {/* Gamerscore Meter */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", color: "var(--ink-on-tile-muted)", marginBottom: 6 }}>
              <span>Dashboard Progress</span>
              <span style={{ fontFamily: "var(--font-mono)" }}>
                {unlockedIds.length} / {ACHIEVEMENTS.length} unlocked
              </span>
            </div>
            <div style={{ height: 6, background: "oklch(0.14 0.008 244)", overflow: "hidden" }}>
              <div
                style={{
                  width: `${Math.round((gamerscore / MAX_GAMERSCORE) * 100)}%`,
                  height: "100%",
                  background: "var(--metro-green)",
                }}
              />
            </div>
          </div>
        </section>

        {/* Action Link Tiles */}
        <div className="metro-social-links">
          <a
            href="https://github.com/NotDomino"
            target="_blank"
            rel="noreferrer"
            className="metro-tile metro-tile-green"
            data-metro-tile="true"
            style={{ minHeight: 112, padding: "14px 16px", justifyContent: "space-between" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", opacity: 0.9 }}>GITHUB</span>
              <ExternalArrowGlyph size={16} />
            </div>
            <div>
              <div className="metro-tile-title">@NotDomino</div>
              <div className="metro-tile-subtitle" style={{ fontSize: "0.8rem" }}>
                Open-source repos
              </div>
            </div>
          </a>

          <a
            href="https://bmo.jonesy.xyz"
            target="_blank"
            rel="noreferrer"
            className="metro-tile metro-tile-slate-alt"
            data-metro-tile="true"
            style={{ minHeight: 112, padding: "14px 16px", justifyContent: "space-between" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontFamily: "var(--font-mono)", fontSize: "0.72rem" }}>
                <span className={`status-dot status-dot-${bmoState}`} />
                {bmoLoading ? "..." : bmoState.toUpperCase()}
              </span>
              <ExternalArrowGlyph size={16} />
            </div>
            <div>
              <div className="metro-tile-title">BMO Web Deck</div>
              <div className="metro-tile-subtitle" style={{ fontSize: "0.8rem" }}>
                bmo.jonesy.xyz
              </div>
            </div>
          </a>
        </div>

        {/* Live BMO Signal Bar */}
        <div className="metro-tile metro-tile-slate metro-tile-static metro-bmo-bar">
          <div style={{ fontSize: "0.84rem", color: "var(--ink-on-tile-muted)", lineHeight: 1.4 }}>
            BMO Audio Engine:{" "}
            <strong style={{ color: "var(--ink-on-tile)" }}>
              {bmoStatus?.lavalinkOnline ? "Lavalink Connected" : "Offline"}
            </strong>
            {bmoStatus?.uptime ? ` · Uptime ${bmoStatus.uptime}` : ""}
          </div>
          <div className="metro-bmo-bar-actions" style={{ display: "flex", gap: 6 }}>
            <button
              type="button"
              className="metro-btn"
              data-metro-tile="true"
              style={{ padding: "6px 12px", fontSize: "0.78rem" }}
              onClick={() => {
                consoleSound.play("focus");
                onRefreshBmo();
              }}
            >
              Ping BMO
            </button>
            <button
              type="button"
              className="metro-btn metro-btn-green"
              data-metro-tile="true"
              style={{ padding: "6px 12px", fontSize: "0.78rem" }}
              onClick={() => onOpenProject(bmo)}
            >
              Specs
            </button>
          </div>
        </div>
      </div>

      {/* Right: Achievements Ledger */}
      <section
        className="metro-tile metro-tile-slate metro-tile-static"
        style={{ padding: "16px 18px", justifyContent: "flex-start", gap: 10 }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <div>
            <p className="metro-section-kicker" style={{ margin: 0 }}>
              Achievements
            </p>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.9rem", fontWeight: 600 }}>
              {gamerscore} / {MAX_GAMERSCORE}G
            </div>
          </div>
          {unlockedIds.length > 0 ? (
            <button
              type="button"
              className="metro-btn"
              data-metro-tile="true"
              style={{ padding: "5px 12px", fontSize: "0.76rem" }}
              onClick={() => {
                consoleSound.play("back");
                resetAll();
              }}
            >
              Reset
            </button>
          ) : null}
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          {ACHIEVEMENTS.map((item) => {
            const unlocked = unlockedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className="metro-achievement-row"
                style={{
                  background: unlocked ? "var(--tile-slate-alt)" : "oklch(0.18 0.008 244 / 0.75)",
                  opacity: unlocked ? 1 : 0.76,
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10, minWidth: 0, flex: 1 }}>
                  <span
                    aria-hidden="true"
                    style={{
                      width: 34,
                      height: 34,
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                      fontFamily: "var(--font-mono)",
                      fontWeight: 600,
                      fontSize: "0.72rem",
                      background: unlocked ? "var(--metro-green)" : "oklch(0.28 0.008 242)",
                      color: "var(--ink-on-tile)",
                    }}
                  >
                    {item.gamerscore}G
                  </span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        flexWrap: "wrap",
                      }}
                    >
                      <span style={{ fontWeight: 600, fontSize: "0.9rem", lineHeight: 1.2 }}>
                        {item.title}
                      </span>
                      <span
                        className="metro-tag"
                        style={{
                          padding: "2px 6px",
                          fontSize: "0.64rem",
                          background: unlocked ? "var(--metro-green-soft)" : undefined,
                          color: unlocked ? "var(--ink-on-tile)" : undefined,
                        }}
                      >
                        {unlocked ? "UNLOCKED" : "LOCKED"}
                      </span>
                    </div>
                    <div style={{ marginTop: 3, fontSize: "0.78rem", color: "var(--ink-on-tile-muted)", lineHeight: 1.38 }}>
                      {item.description}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
