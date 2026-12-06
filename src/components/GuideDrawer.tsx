import { useEffect, useRef } from "react";
import type { BmoStatusResponse, PivotId, ThemePreference } from "../types";
import { PIVOTS } from "../data/pivots";
import { MAX_GAMERSCORE, useAchievements } from "../lib/achievements";
import { consoleSound } from "../lib/sound";
import { GamerpicAvatar, XboxOrb } from "./CoverArt";

interface GuideDrawerProps {
  open: boolean;
  activePivot: PivotId;
  themePreference: ThemePreference;
  soundEnabled: boolean;
  bmoStatus: BmoStatusResponse | null;
  onClose: () => void;
  onSelectPivot: (id: PivotId) => void;
  onChangeTheme: (pref: ThemePreference) => void;
  onToggleSound: () => void;
}

export function GuideDrawer({
  open,
  activePivot,
  themePreference,
  soundEnabled,
  bmoStatus,
  onClose,
  onSelectPivot,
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
      className="metro-guide"
      aria-labelledby="guide-drawer-title"
      data-testid="guide-drawer"
      {...({ closedby: "any" } as Record<string, string>)}
    >
      {/* Flat Metro Green Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "14px 18px",
          background: "var(--metro-green)",
          color: "var(--ink-on-tile)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <XboxOrb size={30} />
          <div>
            <h1
              id="guide-drawer-title"
              style={{
                margin: 0,
                fontSize: "1.15rem",
                fontWeight: 400,
                lineHeight: 1.1,
              }}
            >
              Xbox Guide
            </h1>
            <div style={{ fontSize: "0.74rem", opacity: 0.9, fontFamily: "var(--font-mono)" }}>
              NotDomino · jonesy.xyz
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
          className="metro-btn"
          style={{ padding: "5px 12px", fontSize: "0.78rem" }}
        >
          Close
        </button>
      </div>

      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "16px 18px 18px",
          display: "grid",
          gap: 16,
        }}
      >
        {/* Mini Gamercard */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: 12,
            background: "var(--sheet-panel)",
          }}
        >
          <GamerpicAvatar size={52} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 600, fontSize: "1rem" }}>NotDomino</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--ink-on-tile-muted)" }}>
              {gamerscore} / {MAX_GAMERSCORE}G ({unlockedIds.length} unlocked)
            </div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                marginTop: 3,
                fontFamily: "var(--font-mono)",
                fontSize: "0.72rem",
                color: "var(--ink-on-tile-muted)",
              }}
            >
              <span className={`status-dot status-dot-${bmoState}`} />
              BMO: {bmoState}
            </div>
          </div>
        </div>

        {/* Pivot Quick Jump */}
        <div>
          <p className="metro-section-kicker">Dashboard Tabs</p>
          <div style={{ display: "grid", gap: 4 }}>
            {PIVOTS.map((pivot) => {
              const isActive = pivot.id === activePivot;
              return (
                <button
                  key={pivot.id}
                  type="button"
                  className="metro-row"
                  data-active={isActive}
                  onClick={() => {
                    onSelectPivot(pivot.id);
                    onClose();
                  }}
                >
                  <span style={{ fontSize: "0.98rem", fontWeight: isActive ? 600 : 400, textTransform: "lowercase" }}>
                    {pivot.label}
                  </span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", opacity: 0.85 }}>
                    {isActive ? "ACTIVE" : "OPEN"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Preferences */}
        <div>
          <p className="metro-section-kicker">Quick Preferences</p>
          <div style={{ display: "grid", gap: 10, padding: 12, background: "var(--sheet-panel)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: "0.86rem" }}>Theme</span>
              <div style={{ display: "flex", gap: 4 }}>
                {(
                  [
                    { id: "silver", label: "Silver" },
                    { id: "carbon", label: "Dark" },
                    { id: "system", label: "System" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeTheme(item.id)}
                    className={`metro-btn ${themePreference === item.id ? "metro-btn-green" : ""}`}
                    style={{ padding: "5px 10px", fontSize: "0.75rem" }}
                    data-testid={`guide-theme-${item.id}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <span style={{ fontSize: "0.86rem" }}>UI Sound Effects</span>
              <button
                type="button"
                onClick={onToggleSound}
                className={`metro-btn ${soundEnabled ? "metro-btn-green" : ""}`}
                style={{ padding: "5px 12px", fontSize: "0.75rem" }}
              >
                {soundEnabled ? "On" : "Muted"}
              </button>
            </div>
          </div>
        </div>

        {/* External Links */}
        <div>
          <p className="metro-section-kicker">External Links</p>
          <div style={{ display: "grid", gap: 4 }}>
            <a
              href="https://github.com/NotDomino"
              target="_blank"
              rel="noreferrer"
              className="metro-row"
            >
              <span>GitHub (@NotDomino)</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", opacity: 0.8 }}>
                OPEN
              </span>
            </a>
            <a
              href="https://bmo.jonesy.xyz"
              target="_blank"
              rel="noreferrer"
              className="metro-row"
            >
              <span>BMO Music Deck</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", opacity: 0.8 }}>
                bmo.jonesy.xyz
              </span>
            </a>
          </div>
        </div>
      </div>
    </dialog>
  );
}
