import type { BmoStatusResponse, ThemePreference } from "../types";
import { ACHIEVEMENTS, MAX_GAMERSCORE, useAchievements } from "../lib/achievements";
import { consoleSound } from "../lib/sound";

interface SystemBladeProps {
  themePreference: ThemePreference;
  resolvedTheme: "silver" | "carbon";
  soundEnabled: boolean;
  gamepadName: string | null;
  lastButton: string | null;
  bmoStatus: BmoStatusResponse | null;
  onChangeTheme: (pref: ThemePreference) => void;
  onToggleSound: () => void;
  onRefreshBmo: () => void;
}

export function SystemBlade({
  themePreference,
  resolvedTheme,
  soundEnabled,
  gamepadName,
  lastButton,
  bmoStatus,
  onChangeTheme,
  onToggleSound,
  onRefreshBmo,
}: SystemBladeProps) {
  const { unlockedIds, gamerscore, resetAll } = useAchievements();

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
        gap: 16,
        alignItems: "start",
      }}
    >
      {/* Left: Console Settings & Input Diagnostics */}
      <div style={{ display: "grid", gap: 14 }}>
        <section className="panel-360" style={{ display: "grid", gap: 12 }}>
          <p className="section-label" style={{ margin: 0 }}>
            Console Settings
          </p>

          <div className="well-360" style={{ display: "grid", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.92rem" }}>Dashboard Theme</div>
                <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                  Active surface: {resolvedTheme === "silver" ? "2006 Classic Silver" : "Carbon Dark"}
                </div>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {(
                  [
                    { id: "silver", label: "Classic Silver" },
                    { id: "carbon", label: "Carbon Dark" },
                    { id: "system", label: "System" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`system-theme-${item.id}`}
                    className={`btn-360 ${themePreference === item.id ? "btn-360-primary" : ""}`}
                    style={{ padding: "6px 12px", fontSize: "0.78rem" }}
                    onClick={() => onChangeTheme(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="well-360" style={{ display: "grid", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.92rem" }}>Synthesized UI Audio</div>
                <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                  Web Audio API blade swooshes, blips, and chimes
                </div>
              </div>
              <button
                type="button"
                data-testid="system-sound-toggle"
                className={`btn-360 ${soundEnabled ? "btn-360-primary" : ""}`}
                style={{ padding: "6px 14px", fontSize: "0.8rem" }}
                onClick={onToggleSound}
              >
                {soundEnabled ? "Sound: On" : "Sound: Muted"}
              </button>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn-360"
                style={{ padding: "5px 11px", fontSize: "0.74rem" }}
                onClick={() => consoleSound.play("blade")}
              >
                Test Blade Swoosh
              </button>
              <button
                type="button"
                className="btn-360"
                style={{ padding: "5px 11px", fontSize: "0.74rem" }}
                onClick={() => consoleSound.play("achievement")}
              >
                Test Achievement Pop
              </button>
            </div>
          </div>
        </section>

        <section className="panel-360" style={{ display: "grid", gap: 10 }}>
          <p className="section-label" style={{ margin: 0 }}>
            Controller & Keyboard Navigation
          </p>
          <div className="well-360" style={{ display: "grid", gap: 8, fontSize: "0.85rem" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <span>Gamepad Status</span>
              <span className="tag-360">
                {gamepadName ? "Connected" : "No controller detected"}
              </span>
            </div>
            {gamepadName ? (
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.74rem", color: "var(--ink-secondary)" }}>
                {gamepadName} {lastButton ? `// Last: ${lastButton}` : ""}
              </div>
            ) : (
              <div style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>
                Plug in an Xbox or USB gamepad and press any button to activate LB/RB, D-Pad, A, B, and Guide controls.
              </div>
            )}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, paddingTop: 4 }}>
              <span className="tag-360">Left / Right or Q / E: Blades</span>
              <span className="tag-360">Up / Down: Select Row</span>
              <span className="tag-360">Enter: Open</span>
              <span className="tag-360">G: Console Guide</span>
              <span className="tag-360">Esc: Back</span>
            </div>
          </div>
        </section>

        <section className="panel-360" style={{ display: "grid", gap: 8 }}>
          <p className="section-label" style={{ margin: 0 }}>
            Public Links & Signal
          </p>
          <a
            href="https://github.com/NotDomino"
            target="_blank"
            rel="noreferrer"
            className="blade-row"
            style={{ textDecoration: "none" }}
          >
            <span style={{ fontWeight: 700 }}>GitHub // @NotDomino</span>
            <span className="tag-360">github.com</span>
          </a>
          <a
            href="https://bmo.jonesy.xyz"
            target="_blank"
            rel="noreferrer"
            className="blade-row"
            style={{ textDecoration: "none" }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 700 }}>
              <span className={`status-dot status-dot-${bmoStatus?.state ?? "offline"}`} />
              BMO Web Deck
            </span>
            <span className="tag-360">bmo.jonesy.xyz</span>
          </a>
          <a
            href="https://github.com/NotDomino/wikiedge"
            target="_blank"
            rel="noreferrer"
            className="blade-row"
            style={{ textDecoration: "none" }}
          >
            <span style={{ fontWeight: 700 }}>WikiEdge Repository</span>
            <span className="tag-360">Open Source</span>
          </a>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 4 }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.74rem", color: "var(--ink-muted)" }}>
              Cloudflare Pages // Edge Proxy /api/bmo-status
            </span>
            <button
              type="button"
              className="btn-360"
              style={{ padding: "4px 10px", fontSize: "0.74rem" }}
              onClick={() => {
                consoleSound.play("focus");
                onRefreshBmo();
              }}
            >
              Ping BMO
            </button>
          </div>
        </section>
      </div>

      {/* Right: Achievements Ledger */}
      <section className="panel-360" style={{ display: "grid", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <div>
            <p className="section-label" style={{ margin: 0 }}>
              Dashboard Achievements
            </p>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.84rem", fontWeight: 700 }}>
              {gamerscore} / {MAX_GAMERSCORE}G Unlocked
            </div>
          </div>
          {unlockedIds.length > 0 ? (
            <button
              type="button"
              className="btn-360"
              style={{ padding: "5px 11px", fontSize: "0.74rem" }}
              onClick={() => {
                consoleSound.play("back");
                resetAll();
              }}
            >
              Reset
            </button>
          ) : null}
        </div>

        <div style={{ display: "grid", gap: 8 }}>
          {ACHIEVEMENTS.map((item) => {
            const unlocked = unlockedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className="well-360"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  opacity: unlocked ? 1 : 0.72,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                  <div
                    aria-hidden="true"
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: "50%",
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                      fontFamily: "var(--font-display)",
                      fontWeight: 800,
                      fontSize: "0.72rem",
                      background: unlocked
                        ? "radial-gradient(circle at 35% 30%, var(--xbox-lime-bright), var(--xbox-lime-deep))"
                        : "var(--surface-panel-alt)",
                      color: unlocked ? "oklch(0.16 0.04 135)" : "var(--ink-muted)",
                      border: "1px solid var(--border-strong)",
                    }}
                  >
                    {item.gamerscore}G
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "0.94rem" }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                      {item.description}
                    </div>
                  </div>
                </div>
                <span className="tag-360" style={{ flexShrink: 0 }}>
                  {unlocked ? "UNLOCKED" : "LOCKED"}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
