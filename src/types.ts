export type PivotId = "home" | "projects" | "lab" | "social" | "settings";

export type ThemePreference = "silver" | "carbon" | "system";

export type ProjectCategory = "all" | "game" | "bot" | "app" | "tool" | "web";

export interface ProjectMediaItem {
  type: "image" | "art";
  src?: string;
  alt: string;
  caption: string;
  artKey?: "the-cube" | "bmo" | "puregym" | "jds";
}

export interface ProjectLink {
  label: string;
  href: string;
  primary?: boolean;
}

export interface ProjectItem {
  slug: string;
  title: string;
  tagline: string;
  category: Exclude<ProjectCategory, "all">;
  categoryLabel: string;
  status: string;
  statusTone: "live" | "active" | "shipped" | "daily";
  year: string;
  gamerscore: number;
  artKey: "the-cube" | "bmo" | "wikiedge" | "puregym" | "jds";
  coverImage?: string;
  summary: string;
  highlights: string[];
  stack: string[];
  media: ProjectMediaItem[];
  links: ProjectLink[];
  hasLiveBmoStatus?: boolean;
}

export interface DevlogEntry {
  id: string;
  date: string;
  projectSlug?: string;
  projectLabel: string;
  tag: string;
  title: string;
  body: string;
  bullets: string[];
}

export interface BmoStatusResponse {
  state: "online" | "standby" | "offline";
  botName: string;
  lavalinkOnline: boolean;
  guildCount: number;
  activeStreams: number;
  uptime: string | null;
  checkedAt: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  gamerscore: number;
  icon: "pivots" | "spec" | "theme" | "guide" | "signal" | "pad";
}

export interface PivotMeta {
  id: PivotId;
  label: string;
  subtitle: string;
  peekTopLabel: string;
  peekBottomLabel: string;
  peekIcon: "home" | "projects" | "lab" | "social" | "settings";
  peekTone: "green" | "slate";
}
