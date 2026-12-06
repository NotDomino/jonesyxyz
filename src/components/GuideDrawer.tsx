import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { BmoStatusResponse, ProjectItem, ThemePreference } from "../types";
import { PROJECTS } from "../data/projects";
import { ACHIEVEMENTS, MAX_GAMERSCORE, useAchievements } from "../lib/achievements";
import { consoleSound } from "../lib/sound";
import { GamerpicAvatar } from "./CoverArt";

type GuideBladeId = "links" | "profile" | "settings";

interface GuideBladeMeta {
  id: GuideBladeId;
  label: string;
}

const GUIDE_BLADES: GuideBladeMeta[] = [
  { id: "links", label: "Links" },
  { id: "profile", label: "NotDomino" },
  { id: "settings", label: "Settings" },
];

interface GuideRowItem {
  id: string;
  label: string;
  meta?: string;
  icon: ReactNode;
  href?: string;
  testId?: string;
  onActivate?: () => void;
}

interface GuideDrawerProps {
  open: boolean;
  themePreference: ThemePreference;
  soundEnabled: boolean;
  bmoStatus: BmoStatusResponse | null;
  onClose: () => void;
  onChangeTheme: (pref: ThemePreference) => void;
  onToggleSound: () => void;
  onRefreshBmo: () => void;
  onOpenProject: (project: ProjectItem) => void;
}

function formatClock24h(date: Date): string {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function GuideGlyph({ kind }: { kind: string }) {
  const common = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", "aria-hidden": true as const };

  switch (kind) {
    case "home":
      return (
        <svg {...common}>
          <path d="M4 11.5L12 4.5L20 11.5V19.5H14.5V14.5H9.5V19.5H4V11.5Z" fill="currentColor" />
        </svg>
      );
    case "trophy":
      return (
        <svg {...common}>
          <path
            d="M7 4H17V9C17 11.8 14.8 14 12 14C9.2 14 7 11.8 7 9V4ZM4 6H7V9.5C5.2 9.3 4 8 4 6ZM17 6H20C20 8 18.8 9.3 17 9.5V6ZM10.5 14H13.5V17H16V20H8V17H10.5V14Z"
            fill="currentColor"
          />
        </svg>
      );
    case "signal":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="2.4" fill="currentColor" />
          <path
            d="M8.3 8.3A5.3 5.3 0 0 0 8.3 15.7M15.7 8.3A5.3 5.3 0 0 1 15.7 15.7M5.5 5.5A9.2 9.2 0 0 0 5.5 18.5M18.5 5.5A9.2 9.2 0 0 1 18.5 18.5"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      );
    case "github":
      return (
        <svg {...common}>
          <path
            d="M12 3A9 9 0 0 0 9.15 20.54C9.6 20.62 9.76 20.34 9.76 20.1V18.4C7.26 18.94 6.73 17.34 6.73 17.34C6.32 16.3 5.73 16.03 5.73 16.03C4.92 15.47 5.79 15.48 5.79 15.48C6.69 15.54 7.16 16.4 7.16 16.4C7.96 17.77 9.26 17.37 9.78 17.14C9.86 16.56 10.09 16.17 10.35 15.95C8.35 15.72 6.25 14.95 6.25 11.5C6.25 10.52 6.6 9.72 7.18 9.09C7.09 8.86 6.78 7.94 7.27 6.7C7.27 6.7 8.03 6.46 9.75 7.62A8.6 8.6 0 0 1 14.25 7.62C15.97 6.46 16.73 6.7 16.73 6.7C17.22 7.94 16.91 8.86 16.82 9.09C17.4 9.72 17.75 10.52 17.75 11.5C17.75 14.96 15.64 15.72 13.64 15.94C13.96 16.22 14.24 16.76 14.24 17.6V20.1C14.24 20.34 14.4 20.63 14.86 20.54A9 9 0 0 0 12 3Z"
            fill="currentColor"
          />
        </svg>
      );
    case "music":
      return (
        <svg {...common}>
          <path d="M9 17V6.5L19 4.5V15" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="miter" />
          <circle cx="7" cy="17.5" r="2.6" fill="currentColor" />
          <circle cx="17" cy="15.5" r="2.6" fill="currentColor" />
        </svg>
      );
    case "settings":
      return (
        <svg {...common}>
          <path
            d="M10.5 3.5H13.5L14.2 6.1C14.9 6.3 15.5 6.7 16.1 7.1L18.6 6.4L20.1 9L18.2 10.9C18.3 11.2 18.4 11.6 18.4 12C18.4 12.4 18.3 12.8 18.2 13.1L20.1 15L18.6 17.6L16.1 16.9C15.5 17.3 14.9 17.7 14.2 17.9L13.5 20.5H10.5L9.8 17.9C9.1 17.7 8.5 17.3 7.9 16.9L5.4 17.6L3.9 15L5.8 13.1C5.7 12.8 5.6 12.4 5.6 12C5.6 11.6 5.7 11.2 5.8 10.9L3.9 9L5.4 6.4L7.9 7.1C8.5 6.7 9.1 6.3 9.8 6.1L10.5 3.5Z"
            fill="currentColor"
          />
          <circle cx="12" cy="12" r="3" fill="#ffffff" fillOpacity="0.9" />
        </svg>
      );
    case "repo":
      return (
        <svg {...common}>
          <path
            d="M5 4H17C18.1 4 19 4.9 19 6V20L12 16.8L5 20V6C5 4.9 5.9 4 5 4Z"
            fill="currentColor"
          />
        </svg>
      );
    case "cube":
      return (
        <svg {...common}>
          <polygon points="12,3 20,7.5 12,12 4,7.5" fill="currentColor" />
          <polygon points="4,9 11.2,13.1 11.2,21 4,16.9" fill="currentColor" opacity="0.82" />
          <polygon points="20,9 12.8,13.1 12.8,21 20,16.9" fill="currentColor" opacity="0.62" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <path d="M5 12.5L9.8 17.2L19 7.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" />
        </svg>
      );
    case "circle":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
    case "sound-on":
      return (
        <svg {...common}>
          <path d="M4 9.5H8L13 5.5V18.5L8 14.5H4V9.5Z" fill="currentColor" />
          <path
            d="M16 9A4 4 0 0 1 16 15M18.3 6.8A7.2 7.2 0 0 1 18.3 17.2"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      );
    case "sound-off":
      return (
        <svg {...common}>
          <path d="M4 9.5H8L13 5.5V18.5L8 14.5H4V9.5Z" fill="currentColor" />
          <path d="M16 9.5L20.5 14M20.5 9.5L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
        </svg>
      );
    case "chime":
      return (
        <svg {...common}>
          <path d="M12 4C8.7 4 6.5 6.4 6.5 9.8V14.5L4.5 16.5V17.5H19.5V16.5L17.5 14.5V9.8C17.5 6.4 15.3 4 12 4Z" fill="currentColor" />
          <circle cx="12" cy="19.5" r="1.8" fill="currentColor" />
        </svg>
      );
    case "reset":
      return (
        <svg {...common}>
          <path
            d="M5.5 12A6.5 6.5 0 1 1 7.4 16.6M5.5 12V7.5M5.5 12H10"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="square"
          />
        </svg>
      );
    case "back":
      return (
        <svg {...common}>
          <path d="M15 5L8 12L15 19" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
        </svg>
      );
    default:
      return null;
  }
}

export function GuideDrawer({
  open,
  themePreference,
  soundEnabled,
  bmoStatus,
  onClose,
  onChangeTheme,
  onToggleSound,
  onRefreshBmo,
  onOpenProject,
}: GuideDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const rowRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeBlade, setActiveBlade] = useState<GuideBladeId>("profile");
  const [focusedRow, setFocusedRow] = useState(0);
  const [showAchievements, setShowAchievements] = useState(false);
  const [clockText, setClockText] = useState(() => formatClock24h(new Date()));
  const { gamerscore, unlockedIds, resetAll } = useAchievements();

  const bmoProject = useMemo(() => PROJECTS.find((p) => p.slug === "bmo")!, []);
  const cubeProject = useMemo(() => PROJECTS.find((p) => p.slug === "the-cube")!, []);
  const bmoState = bmoStatus?.state ?? "offline";

  // Reset to center profile blade whenever the Guide opens
  useEffect(() => {
    if (open) {
      setActiveBlade("profile");
      setFocusedRow(0);
      setShowAchievements(false);
      setClockText(formatClock24h(new Date()));
    }
  }, [open]);

  // Live clock tick while Guide is open
  useEffect(() => {
    if (!open) return;
    const timer = window.setInterval(() => {
      setClockText(formatClock24h(new Date()));
    }, 15_000);
    return () => window.clearInterval(timer);
  }, [open]);

  // Sync native <dialog> showModal / close
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const closeGuide = useCallback(() => {
    consoleSound.play("back");
    onClose();
  }, [onClose]);

  const selectBlade = useCallback((blade: GuideBladeId) => {
    setActiveBlade((prev) => {
      if (prev !== blade) {
        consoleSound.play("pivot");
      }
      return blade;
    });
    setShowAchievements(false);
    setFocusedRow(0);
  }, []);

  const stepBlade = useCallback(
    (delta: -1 | 1) => {
      const idx = GUIDE_BLADES.findIndex((b) => b.id === activeBlade);
      const nextIdx = (idx + delta + GUIDE_BLADES.length) % GUIDE_BLADES.length;
      selectBlade(GUIDE_BLADES[nextIdx].id);
    },
    [activeBlade, selectBlade],
  );

  // Light dismiss + native close sync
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

  const themeShort =
    themePreference === "silver" ? "Silver" : themePreference === "carbon" ? "Dark" : "System";

  const rows: GuideRowItem[] = useMemo(() => {
    if (activeBlade === "links") {
      return [
        {
          id: "links-github",
          label: "GitHub Profile",
          meta: "@NotDomino",
          icon: <GuideGlyph kind="github" />,
          href: "https://github.com/NotDomino",
        },
        {
          id: "links-bmo-deck",
          label: "BMO Music Deck",
          meta: "bmo.jonesy.xyz",
          icon: <GuideGlyph kind="music" />,
          href: "https://bmo.jonesy.xyz",
        },
        {
          id: "links-wikiedge",
          label: "WikiEdge Repo",
          meta: "Open Source",
          icon: <GuideGlyph kind="repo" />,
          href: "https://github.com/NotDomino/wikiedge",
        },
        {
          id: "links-bmo-spec",
          label: "BMO Live Dossier",
          meta: bmoState,
          icon: <GuideGlyph kind="signal" />,
          onActivate: () => {
            onClose();
            onOpenProject(bmoProject);
          },
        },
        {
          id: "links-cube-spec",
          label: "The Cube Dossier",
          meta: "In Dev",
          icon: <GuideGlyph kind="cube" />,
          onActivate: () => {
            onClose();
            onOpenProject(cubeProject);
          },
        },
        {
          id: "links-return",
          label: "Return to Dashboard",
          icon: <GuideGlyph kind="home" />,
          onActivate: closeGuide,
        },
      ];
    }

    if (activeBlade === "settings") {
      return [
        {
          id: "settings-silver",
          label: "Theme: Metro Silver",
          meta: themePreference === "silver" ? "Active" : "",
          icon: <GuideGlyph kind={themePreference === "silver" ? "check" : "circle"} />,
          testId: "guide-theme-silver",
          onActivate: () => onChangeTheme("silver"),
        },
        {
          id: "settings-carbon",
          label: "Theme: Dark Charcoal",
          meta: themePreference === "carbon" ? "Active" : "",
          icon: <GuideGlyph kind={themePreference === "carbon" ? "check" : "circle"} />,
          testId: "guide-theme-carbon",
          onActivate: () => onChangeTheme("carbon"),
        },
        {
          id: "settings-system",
          label: "Theme: Match System",
          meta: themePreference === "system" ? "Active" : "",
          icon: <GuideGlyph kind={themePreference === "system" ? "check" : "circle"} />,
          testId: "guide-theme-system",
          onActivate: () => onChangeTheme("system"),
        },
        {
          id: "settings-sound",
          label: "UI Sound Effects",
          meta: soundEnabled ? "On" : "Muted",
          icon: <GuideGlyph kind={soundEnabled ? "sound-on" : "sound-off"} />,
          testId: "guide-sound-toggle",
          onActivate: onToggleSound,
        },
        {
          id: "settings-chime",
          label: "Test Console Chime",
          meta: "Play",
          icon: <GuideGlyph kind="chime" />,
          onActivate: () => consoleSound.play("achievement"),
        },
        {
          id: "settings-reset",
          label: "Reset Achievements",
          meta: `${gamerscore}G`,
          icon: <GuideGlyph kind="reset" />,
          onActivate: () => {
            consoleSound.play("back");
            resetAll();
          },
        },
      ];
    }

    // Center blade: NotDomino (default active)
    return [
      {
        id: "profile-return",
        label: "Return to Dashboard",
        icon: <GuideGlyph kind="home" />,
        testId: "guide-return-dashboard",
        onActivate: closeGuide,
      },
      {
        id: "profile-achievements",
        label: "Achievements",
        meta: `${unlockedIds.length}/${ACHIEVEMENTS.length}`,
        icon: <GuideGlyph kind="trophy" />,
        testId: "guide-open-achievements",
        onActivate: () => {
          consoleSound.play("select");
          setShowAchievements(true);
          setFocusedRow(0);
        },
      },
      {
        id: "profile-bmo-signal",
        label: "BMO Live Signal",
        meta: bmoState,
        icon: <GuideGlyph kind="signal" />,
        testId: "guide-ping-bmo",
        onActivate: () => {
          consoleSound.play("focus");
          onRefreshBmo();
        },
      },
      {
        id: "profile-github",
        label: "GitHub (@NotDomino)",
        icon: <GuideGlyph kind="github" />,
        href: "https://github.com/NotDomino",
      },
      {
        id: "profile-bmo-deck",
        label: "BMO Music Deck",
        meta: "bmo.jonesy.xyz",
        icon: <GuideGlyph kind="music" />,
        href: "https://bmo.jonesy.xyz",
      },
      {
        id: "profile-settings",
        label: "Preferences",
        meta: `${themeShort} · ${soundEnabled ? "SFX On" : "Muted"}`,
        icon: <GuideGlyph kind="settings" />,
        onActivate: () => selectBlade("settings"),
      },
    ];
  }, [
    activeBlade,
    bmoProject,
    bmoState,
    closeGuide,
    cubeProject,
    gamerscore,
    onChangeTheme,
    onClose,
    onOpenProject,
    onRefreshBmo,
    onToggleSound,
    resetAll,
    selectBlade,
    soundEnabled,
    themePreference,
    themeShort,
    unlockedIds.length,
  ]);

  // Focus active row cleanly when switching blades or opening sub-views
  useEffect(() => {
    if (!open) return;
    const target = rowRefs.current[focusedRow];
    if (target) {
      target.focus({ preventScroll: true });
    }
  }, [open, activeBlade, showAchievements, focusedRow]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDialogElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === "ArrowLeft" || e.key === "q" || e.key === "Q") {
      e.preventDefault();
      stepBlade(-1);
      return;
    }

    if (e.key === "ArrowRight" || e.key === "e" || e.key === "E") {
      e.preventDefault();
      stepBlade(1);
      return;
    }

    if (e.key === "x" || e.key === "X") {
      e.preventDefault();
      onToggleSound();
      return;
    }

    if (e.key === "Backspace") {
      e.preventDefault();
      if (showAchievements) {
        consoleSound.play("back");
        setShowAchievements(false);
        setFocusedRow(1);
      } else {
        closeGuide();
      }
      return;
    }

    const rowCount = showAchievements ? 1 : rows.length;
    if (e.key === "ArrowDown" && rowCount > 1) {
      e.preventDefault();
      consoleSound.play("focus");
      setFocusedRow((prev) => (prev + 1) % rowCount);
    } else if (e.key === "ArrowUp" && rowCount > 1) {
      e.preventDefault();
      consoleSound.play("focus");
      setFocusedRow((prev) => (prev - 1 + rowCount) % rowCount);
    }
  };

  const handleBackAction = () => {
    if (showAchievements) {
      consoleSound.play("back");
      setShowAchievements(false);
      setFocusedRow(1);
      return;
    }
    closeGuide();
  };

  const handleSelectAction = () => {
    const activeEl = rowRefs.current[focusedRow];
    if (activeEl) {
      activeEl.click();
    }
  };

  const chargeBars = Math.max(1, Math.min(4, Math.ceil((gamerscore / MAX_GAMERSCORE) * 4) || 1));

  return (
    <dialog
      ref={dialogRef}
      className="metro-guide"
      aria-labelledby="guide-drawer-title"
      data-testid="guide-drawer"
      onKeyDown={handleKeyDown}
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <div className="guide360-shell">
        {/* Top Floating Bar: Xbox Guide | Centered Gamerpic | Battery + Live Clock */}
        <header className="guide360-topbar">
          <h1 id="guide-drawer-title" className="guide360-title">
            Xbox Guide
          </h1>

          <div className="guide360-avatar-frame" title={`NotDomino · ${gamerscore} / ${MAX_GAMERSCORE}G`}>
            <GamerpicAvatar size={52} />
          </div>

          <div className="guide360-status-col">
            <div className="guide360-battery-row" aria-label={`Gamerscore ${gamerscore} of ${MAX_GAMERSCORE}G, BMO ${bmoState}`}>
              <span className={`status-dot status-dot-${bmoState}`} />
              <svg width="26" height="13" viewBox="0 0 26 13" fill="none" aria-hidden="true">
                <rect x="1" y="1" width="21" height="11" rx="1.2" stroke="rgba(255,255,255,0.85)" strokeWidth="1.4" />
                <rect x="22.5" y="4" width="2.4" height="5" rx="0.6" fill="rgba(255,255,255,0.85)" />
                {[0, 1, 2, 3].map((idx) => (
                  <rect
                    key={idx}
                    x={3.2 + idx * 4.4}
                    y="3"
                    width="3.2"
                    height="7"
                    fill={idx < chargeBars ? "#76d824" : "rgba(255,255,255,0.16)"}
                  />
                ))}
              </svg>
            </div>
            <time className="guide360-clock">{clockText}</time>
          </div>
        </header>

        {/* Center 2012 Xbox 360 Mini-Blades Assembly */}
        <div className="guide360-deck" role="tablist" aria-label="Xbox Guide blades">
          {GUIDE_BLADES.map((blade, bladeIdx) => {
            const isActive = blade.id === activeBlade;
            const activeIdx = GUIDE_BLADES.findIndex((b) => b.id === activeBlade);
            const sideClass = bladeIdx < activeIdx ? "guide360-spine-left" : "guide360-spine-right";

            if (!isActive) {
              return (
                <button
                  key={blade.id}
                  id={`guide-blade-tab-${blade.id}`}
                  type="button"
                  role="tab"
                  aria-selected="false"
                  className={`guide360-spine ${sideClass}`}
                  data-testid={`guide-blade-${blade.id}`}
                  onClick={() => selectBlade(blade.id)}
                >
                  <span className="guide360-spine-label">{blade.label}</span>
                </button>
              );
            }

            return (
              <div
                key={blade.id}
                className="guide360-active-blade"
                data-active-guide-blade={blade.id}
              >
                <button
                  id={`guide-blade-tab-${blade.id}`}
                  type="button"
                  role="tab"
                  aria-selected="true"
                  className="guide360-active-spine"
                  data-testid={`guide-blade-${blade.id}`}
                  onClick={() => {
                    if (showAchievements) {
                      consoleSound.play("back");
                      setShowAchievements(false);
                      setFocusedRow(0);
                    }
                  }}
                >
                  <span className="guide360-active-spine-label">{blade.label}</span>
                </button>

                <div
                  className="guide360-panel"
                  role="tabpanel"
                  aria-labelledby={`guide-blade-tab-${blade.id}`}
                >
                  {showAchievements && blade.id === "profile" ? (
                    <div className="guide360-subview" data-testid="guide-achievements-view">
                      <button
                        ref={(el) => {
                          rowRefs.current[0] = el;
                        }}
                        type="button"
                        className="guide360-row"
                        data-selected="true"
                        onClick={() => {
                          consoleSound.play("back");
                          setShowAchievements(false);
                          setFocusedRow(1);
                        }}
                      >
                        <span className="guide360-row-label">Back to NotDomino</span>
                        <span className="guide360-row-right">
                          <span className="guide360-row-meta">
                            {gamerscore}/{MAX_GAMERSCORE}G
                          </span>
                          <span className="guide360-row-icon">
                            <GuideGlyph kind="back" />
                          </span>
                        </span>
                      </button>

                      <div className="guide360-ach-list">
                        {ACHIEVEMENTS.map((ach) => {
                          const unlocked = unlockedIds.includes(ach.id);
                          return (
                            <div
                              key={ach.id}
                              className="guide360-ach-item"
                              data-unlocked={unlocked}
                            >
                              <span className="guide360-ach-badge">{ach.gamerscore}G</span>
                              <div className="guide360-ach-copy">
                                <div className="guide360-ach-title">{ach.title}</div>
                                <div className="guide360-ach-desc">{ach.description}</div>
                              </div>
                              <span className="guide360-ach-state">
                                {unlocked ? "UNLOCKED" : "LOCKED"}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="guide360-list">
                      {rows.map((row, idx) => {
                        const selected = idx === focusedRow;
                        const commonProps = {
                          className: "guide360-row",
                          "data-selected": selected,
                          "data-testid": row.testId,
                          onMouseEnter: () => setFocusedRow(idx),
                          onFocus: () => setFocusedRow(idx),
                        };

                        const content = (
                          <>
                            <span className="guide360-row-label">{row.label}</span>
                            <span className="guide360-row-right">
                              {row.meta ? <span className="guide360-row-meta">{row.meta}</span> : null}
                              <span className="guide360-row-icon">{row.icon}</span>
                            </span>
                          </>
                        );

                        if (row.href) {
                          return (
                            <a
                              key={row.id}
                              ref={(el) => {
                                rowRefs.current[idx] = el;
                              }}
                              href={row.href}
                              target="_blank"
                              rel="noreferrer"
                              {...commonProps}
                            >
                              {content}
                            </a>
                          );
                        }

                        return (
                          <button
                            key={row.id}
                            ref={(el) => {
                              rowRefs.current[idx] = el;
                            }}
                            type="button"
                            autoFocus={blade.id === "profile" && idx === 0}
                            onClick={row.onActivate}
                            {...commonProps}
                          >
                            {content}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Classic Xbox 360 Controller Prompt Bar (Desktop) & Clean Close Action (Mobile) */}
        <footer className="guide360-footer metro-hide-mobile">
          <button type="button" className="guide360-prompt" onClick={handleSelectAction}>
            <span className="btn-cap btn-cap-a">A</span>
            <span>Select</span>
          </button>

          <button type="button" className="guide360-prompt" onClick={handleBackAction}>
            <span className="btn-cap btn-cap-b">B</span>
            <span>{showAchievements ? "Back" : "Close"}</span>
          </button>

          <button type="button" className="guide360-prompt" onClick={onToggleSound}>
            <span className="btn-cap btn-cap-x">X</span>
            <span>{soundEnabled ? "Mute SFX" : "Enable SFX"}</span>
          </button>

          <button type="button" className="guide360-prompt" onClick={closeGuide}>
            <span className="btn-cap btn-cap-y">Y</span>
            <span>Dashboard</span>
          </button>
        </footer>

        <div className="guide360-mobile-actions metro-show-mobile">
          <button type="button" className="metro-btn" style={{ width: "100%" }} onClick={handleBackAction}>
            {showAchievements ? "Back to NotDomino" : "Close Guide"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
