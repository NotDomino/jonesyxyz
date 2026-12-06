import type { BmoStatusResponse, ThemePreference } from "../types";
import { consoleSound } from "../lib/sound";

interface SettingsPivotProps {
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

export function SettingsPivot({
  themePreference,
  resolvedTheme,
  soundEnabled,
  gamepadName,
  lastButton,
  bmoStatus,
  onChangeTheme,
  onToggleSound,
  onRefreshBmo,
}: SettingsPivotProps) {
  const bmoState = bmoStatus?.state ?? "offline";

  return (
    <div className="metro-grid-settings" data-spatial-grid="true">
      {/* Tile 1: Dashboard Theme */}
      <section className="metro-tile metro-tile-slate metro-tile-static metro-settings-card">
        <div>
          <p className="metro-section-kicker">Display & Theme</p>
          <h2 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 300 }}>
            Dashboard Appearance
          </h2>
          <p style={{ margin: "6px 0 0", fontSize: "0.86rem", color: "var(--ink-on-tile-muted)", lineHeight: 1.45 }}>
            Active surface:{" "}
            <strong style={{ color: "var(--ink-on-tile)" }}>
              {resolvedTheme === "silver" ? "2012 Metro Silver" : "Dark Charcoal"}
            </strong>
          </p>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          {(
            [
              { id: "silver", label: "2012 Metro Silver (Default)" },
              { id: "carbon", label: "Dark Charcoal" },
              { id: "system", label: "Match System" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              data-metro-tile="true"
              data-testid={`settings-theme-${item.id}`}
              className={`metro-btn ${themePreference === item.id ? "metro-btn-green" : ""}`}
              style={{ justifyContent: "space-between", width: "100%" }}
              onClick={() => onChangeTheme(item.id)}
            >
              <span>{item.label}</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem" }}>
                {themePreference === item.id ? "ACTIVE" : ""}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Tile 2: Audio & Sound Effects */}
      <section className="metro-tile metro-tile-slate metro-tile-static metro-settings-card">
        <div>
          <p className="metro-section-kicker">Audio</p>
          <h2 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 300 }}>
            Console UI Sound
          </h2>
          <p style={{ margin: "6px 0 0", fontSize: "0.86rem", color: "var(--ink-on-tile-muted)", lineHeight: 1.45 }}>
            Synthesized Web Audio pivot slides, tile focus ticks, Guide chimes, and achievement pops.
          </p>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <button
            type="button"
            data-metro-tile="true"
            data-testid="settings-sound-toggle"
            className={`metro-btn ${soundEnabled ? "metro-btn-green" : ""}`}
            style={{ justifyContent: "space-between", width: "100%" }}
            onClick={onToggleSound}
          >
            <span>UI Sound Effects</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem" }}>
              {soundEnabled ? "ON" : "MUTED"}
            </span>
          </button>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            <button
              type="button"
              data-metro-tile="true"
              className="metro-btn"
              style={{ fontSize: "0.82rem", padding: "8px 10px" }}
              onClick={() => consoleSound.play("pivot")}
            >
              Test Slide
            </button>
            <button
              type="button"
              data-metro-tile="true"
              className="metro-btn"
              style={{ fontSize: "0.82rem", padding: "8px 10px" }}
              onClick={() => consoleSound.play("achievement")}
            >
              Test Pop
            </button>
          </div>
        </div>
      </section>

      {/* Tile 3: Controls & Edge Status */}
      <section className="metro-tile metro-tile-slate metro-tile-static metro-settings-card">
        <div>
          <p className="metro-section-kicker">System & Input</p>
          <h2 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 300 }}>
            <span className="metro-hide-mobile">Controller & Edge</span>
            <span className="metro-show-mobile">Navigation & Edge</span>
          </h2>
          <p className="metro-hide-mobile" style={{ margin: "6px 0 8px", fontSize: "0.82rem", color: "var(--ink-on-tile-muted)", lineHeight: 1.4 }}>
            {gamepadName
              ? `Connected: ${gamepadName}${lastButton ? ` (${lastButton})` : ""}`
              : "Plug in an Xbox/USB controller or navigate with Arrow keys, Q/E, Enter, G, and Esc."}
          </p>
          <p className="metro-show-mobile" style={{ margin: "6px 0 8px", fontSize: "0.86rem", color: "var(--ink-on-tile-muted)", lineHeight: 1.45 }}>
            Swipe left or right anywhere to switch sections, use the bottom Metro bar, or tap Guide in the top right.
          </p>
          <div className="metro-hide-mobile" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
            <span className="metro-tag">Q / E or LB / RB: Tabs</span>
            <span className="metro-tag">Arrows: Move Tile</span>
            <span className="metro-tag">Enter / A: Open</span>
            <span className="metro-tag">G / Y: Guide</span>
            <span className="metro-tag">X: BMO Status</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            paddingTop: 10,
            borderTop: "1px solid var(--metro-hairline)",
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.8rem", fontFamily: "var(--font-mono)" }}>
            <span className={`status-dot status-dot-${bmoState}`} />
            BMO: {bmoState}
          </span>
          <button
            type="button"
            data-metro-tile="true"
            className="metro-btn"
            style={{ padding: "6px 12px", fontSize: "0.78rem" }}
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
  );
}
