interface IconProps {
  size?: number;
  className?: string;
}

export function GamepadGlyph({ size = 56, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M17.5 18C12 18 8.5 22.8 7.3 30.2L5.6 41.2C4.8 46.2 8.2 50 12.6 50C15.5 50 17.8 48.2 19.6 45.4L22.5 41H41.5L44.4 45.4C46.2 48.2 48.5 50 51.4 50C55.8 50 59.2 46.2 58.4 41.2L56.7 30.2C55.5 22.8 52 18 46.5 18H17.5Z"
        fill="currentColor"
      />
      <rect x="15.5" y="27.5" width="11" height="3.2" rx="1" fill="var(--metro-green)" />
      <rect x="19.4" y="23.6" width="3.2" height="11" rx="1" fill="var(--metro-green)" />
      <circle cx="44" cy="25.8" r="2.2" fill="var(--metro-green)" />
      <circle cx="48.2" cy="29.4" r="2.2" fill="var(--metro-green)" />
      <circle cx="39.8" cy="29.4" r="2.2" fill="var(--metro-green)" />
      <circle cx="44" cy="33" r="2.2" fill="var(--metro-green)" />
    </svg>
  );
}

export function MusicDeckGlyph({ size = 52, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M24 44V16L48 11V39"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path d="M24 23L48 18" stroke="currentColor" strokeWidth="4" />
      <circle cx="19" cy="45" r="6" fill="currentColor" />
      <circle cx="43" cy="40" r="6" fill="currentColor" />
    </svg>
  );
}

export function LabGlyph({ size = 48, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M24 12H40M27 12V26L15 47C13.6 49.4 15.3 52 18 52H46C48.7 52 50.4 49.4 49 47L37 26V12"
        stroke="currentColor"
        strokeWidth="3.8"
        strokeLinecap="square"
      />
      <path d="M21 38H43L47 47H17L21 38Z" fill="currentColor" opacity="0.88" />
    </svg>
  );
}

export function SocialGlyph({ size = 48, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="25" cy="22" r="8" fill="currentColor" />
      <path d="M11 49C11 40.5 17 35 25 35C33 35 39 40.5 39 49H11Z" fill="currentColor" />
      <circle cx="43" cy="25" r="6" fill="currentColor" opacity="0.72" />
      <path d="M36 49C36.8 42.6 40.4 38 46.2 38C51 38 55 41.8 55 49H36Z" fill="currentColor" opacity="0.72" />
    </svg>
  );
}

export function SettingsGlyph({ size = 48, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M28 10H36L37.8 16.6C39.6 17.2 41.2 18.2 42.7 19.4L49.2 17.5L53.2 24.4L48.4 29.2C48.7 30.1 48.8 31 48.8 32C48.8 33 48.7 33.9 48.4 34.8L53.2 39.6L49.2 46.5L42.7 44.6C41.2 45.8 39.6 46.8 37.8 47.4L36 54H28L26.2 47.4C24.4 46.8 22.8 45.8 21.3 44.6L14.8 46.5L10.8 39.6L15.6 34.8C15.3 33.9 15.2 33 15.2 32C15.2 31 15.3 30.1 15.6 29.2L10.8 24.4L14.8 17.5L21.3 19.4C22.8 18.2 24.4 17.2 26.2 16.6L28 10Z"
        fill="currentColor"
      />
      <circle cx="32" cy="32" r="8.5" fill="var(--tile-slate)" />
    </svg>
  );
}

export function GridBoxesGlyph({ size = 48, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect x="12" y="12" width="17" height="17" fill="currentColor" />
      <rect x="35" y="12" width="17" height="17" fill="currentColor" />
      <rect x="12" y="35" width="17" height="17" fill="currentColor" />
      <rect x="35" y="35" width="17" height="17" fill="currentColor" opacity="0.72" />
    </svg>
  );
}

export function ExternalArrowGlyph({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M7 17L17 7M17 7H9M17 7V15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
    </svg>
  );
}

export function PivotPeekIcon({
  kind,
  size = 44,
}: {
  kind: "home" | "projects" | "lab" | "social" | "settings";
  size?: number;
}) {
  if (kind === "home") return <GamepadGlyph size={size} />;
  if (kind === "projects") return <GridBoxesGlyph size={size} />;
  if (kind === "lab") return <LabGlyph size={size} />;
  if (kind === "social") return <SocialGlyph size={size} />;
  return <SettingsGlyph size={size} />;
}
