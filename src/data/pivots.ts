import type { PivotMeta } from "../types";

export const PIVOTS: PivotMeta[] = [
  {
    id: "home",
    label: "home",
    subtitle: "Featured builds, quick launch, and live BMO signal",
    peekTopLabel: "My Projects",
    peekBottomLabel: "BMO Deck",
    peekIcon: "home",
    peekTone: "green",
  },
  {
    id: "projects",
    label: "projects",
    subtitle: "Games, bots, offline AI, desktop tools, and client web builds",
    peekTopLabel: "All Builds",
    peekBottomLabel: "5 Installed",
    peekIcon: "projects",
    peekTone: "green",
  },
  {
    id: "lab",
    label: "lab",
    subtitle: "Devlog dispatches, airplane-mode captures, and active notes",
    peekTopLabel: "Devlog",
    peekBottomLabel: "Captures",
    peekIcon: "lab",
    peekTone: "slate",
  },
  {
    id: "social",
    label: "social",
    subtitle: "NotDomino gamercard, public links, and dashboard achievements",
    peekTopLabel: "Gamercard",
    peekBottomLabel: "Links & 100G",
    peekIcon: "social",
    peekTone: "green",
  },
  {
    id: "settings",
    label: "settings",
    subtitle: "Metro Silver or Dark Charcoal theme, audio cues, and controller check",
    peekTopLabel: "Theme",
    peekBottomLabel: "System",
    peekIcon: "settings",
    peekTone: "slate",
  },
];
