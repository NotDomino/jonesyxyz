import type { BladeMeta } from "../types";

export const BLADES: BladeMeta[] = [
  {
    id: "profile",
    label: "Profile",
    shortLabel: "Profile",
    subtitle: "NotDomino Gamercard, active builds, and live signal",
    colorVar: "var(--blade-profile)",
    colorStrongVar: "var(--blade-profile-strong)",
    colorSoftVar: "var(--blade-profile-soft)",
  },
  {
    id: "projects",
    label: "Projects",
    shortLabel: "Projects",
    subtitle: "Games, bots, offline AI, desktop widgets, and client sites",
    colorVar: "var(--blade-projects)",
    colorStrongVar: "var(--blade-projects-strong)",
    colorSoftVar: "var(--blade-projects-soft)",
  },
  {
    id: "lab",
    label: "Lab & Devlog",
    shortLabel: "Lab",
    subtitle: "Work-in-progress notes, prototypes, and random experiments",
    colorVar: "var(--blade-lab)",
    colorStrongVar: "var(--blade-lab-strong)",
    colorSoftVar: "var(--blade-lab-soft)",
  },
  {
    id: "system",
    label: "System",
    shortLabel: "System",
    subtitle: "Console themes, UI audio, controller check, and links",
    colorVar: "var(--blade-system)",
    colorStrongVar: "var(--blade-system-strong)",
    colorSoftVar: "var(--blade-system-soft)",
  },
];
