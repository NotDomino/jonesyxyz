import { useEffect, useRef } from "react";
import type { BladeId, BmoStatusResponse, ThemePreference } from "../types";
import { BLADES } from "../data/blades";
import { MAX_GAMERSCORE, useAchievements } from "../lib/achievements";
import { consoleSound } from "../lib/sound";
import { GamerpicAvatar, XboxOrb } from "./CoverArt";

interface GuideDrawerProps {
  open: boolean;
  activeBlade: BladeId;
  themePreference: ThemePreference;
  soundEnabled: boolean;
  bmoStatus: BmoStatusResponse | null;
  onClose: () => void;
  onSelectBlade: (id: BladeId) => void;
  onChangeTheme: (pref: ThemePreference) => void;
  onToggleSound: () => void;
}

export function GuideDrawer({
  open,
  activeBlade,
  themePreference,
  soundEnabled,
  bmoStatus,
  onClose,
  onSelectBlade,
  onChangeTheme,
  onToggleSound,
}: GuideDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { gamerscore, unlockedIds } = useAchievements();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose();
    };

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        consoleSound.play("back");
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, [onClose]);

  const bmoState = bmoStatus?.state ?? "offline";

  return (
    <dialog
      ref={dialogRef}
      className="guide-dialog"
      aria-labelledby="guide-drawer-title"
      data-testid="guide-drawer"
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "16px 18px",
          borderBottom: "1px solid var(--border-subtle)",
          background:
            "linear-gradient(180deg, oklch(0.66 0.2 135) 0%, oklch(0.5 0.19 135) 100%)",
          color: "var(--ink-on-accent)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <XboxOrb size={32} />
          <div>
            <h1
              id="guide-drawer-title"
              style={{
                margin: 0,
                fontFamily: "var(--font-display)",
                fontSize: "1.05rem",
                fontWeight: 800,
                letterSpacing: "0.05em",
                textTransform: "uppercase",
              }}
            >
              Console Guide
            </h1>
            <div style={{ fontSize: "0.75rem", opacity: 0.9, fontFamily: "var(--font-mono)" }}>
              NotDomino // jonesy.xyz
            </div>
          </div>
        </div>
        <button
          type="button"
          autoFocus
          onClick={() => {
            consoleSound.play("back");
            onClose();
          }}
          className="btn-360"
          style={{ padding: "5px 12px", fontSize: "0.78rem", color: "var(--ink-primary)" }}
        >
          Close
        </button>
      </div>

      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "16px 18px",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        {/* Mini Gamercard */}
        <div className="panel-360" style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <GamerpicAvatar size={54} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1rem" }}>
              NotDomino
            </div>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.76rem",
                color: "var(--ink-secondary)",
              }}
            >
              {gamerscore} / {MAX_GAMERSCORE}G ({unlockedIds.length} unlocked)
            </div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                marginTop: 4,
                fontFamily: "var(--font-mono)",
                fontSize: "0.72rem",
                color: "var(--ink-muted)",
              }}
            >
              <span className={`status-dot status-dot-${bmoState}`} />
              BMO: {bmoState}
            </div>
          </div>
        </div>

        {/* Blade Quick Jump */}
        <div>
          <p className="section-label">Jump to Blade</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {BLADES.map((blade) => {
              const isActive = blade.id === activeBlade;
              return (
                <button
                  key={blade.id}
                  type="button"
                  className="blade-row"
                  data-active={isActive}
                  onClick={() => {
                    onSelectBlade(blade.id);
                    onClose();
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span
                      aria-hidden="true"
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 999,
                        background: blade.colorVar,
                      }}
                    />
                    <span style={{ fontFamily: "var(--font-display)", fontWeight: 700 }}>
                      {blade.label}
                    </span>
                  </span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "var(--ink-muted)" }}>
                    {isActive ? "ACTIVE" : "OPEN"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Preferences */}
        <div>
          <p className="section-label">Quick Preferences</p>
          <div className="well-360" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>Theme</span>
              <div style={{ display: "flex", gap: 4 }}>
                {(["silver", "carbon", "system"] as ThemePreference[]).map((pref) => (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => onChangeTheme(pref)}
                    className={`btn-360 ${themePreference === pref ? "btn-360-primary" : ""}`}
                    style={{ padding: "5px 10px", fontSize: "0.74rem", textTransform: "capitalize" }}
                    data-testid={`guide-theme-${pref}`}
                  >
                    {pref}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>UI Sound Effects</span>
              <button
                type="button"
                onClick={onToggleSound}
                className={`btn-360 ${soundEnabled ? "btn-360-primary" : ""}`}
                style={{ padding: "5px 12px", fontSize: "0.74rem" }}
              >
                {soundEnabled ? "On" : "Muted"}
              </button>
            </div>
          </div>
        </div>

        {/* External Links */}
        <div>
          <p className="section-label">External Links</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <a
              href="https://github.com/NotDomino"
              target="_blank"
              rel="noreferrer"
              className="blade-row"
              style={{ textDecoration: "none" }}
            >
              <span style={{ fontWeight: 600 }}>GitHub (@NotDomino)</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.74rem", color: "var(--ink-muted)" }}>
                OPEN
              </span>
            </a>
            <a
              href="https://bmo.jonesy.xyz"
              target="_blank"
              rel="noreferrer"
              className="blade-row"
              style={{ textDecoration: "none" }}
            >
              <span style={{ fontWeight: 600 }}>BMO Music Deck</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.74rem", color: "var(--ink-muted)" }}>
                bmo.jonesy.xyz
              </span>
            </a>
          </div>
        </div>
      </div>
    </dialog>
  );
}
