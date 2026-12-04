import type { ProjectItem } from "../types";

export function XboxOrb({ size = 38, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="orb-metal" cx="34%" cy="26%" r="74%">
          <stop offset="0%" stopColor="#f5f8f4" />
          <stop offset="48%" stopColor="#cdd7d0" />
          <stop offset="84%" stopColor="#859189" />
          <stop offset="100%" stopColor="#525c55" />
        </radialGradient>
        <radialGradient id="orb-lime-glow" cx="50%" cy="50%" r="52%">
          <stop offset="0%" stopColor="#b0f542" stopOpacity="0.95" />
          <stop offset="68%" stopColor="#58bd1f" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#2c7510" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30.5" fill="#232a25" />
      <circle cx="32" cy="32" r="28" fill="url(#orb-metal)" />
      <circle cx="32" cy="32" r="26" fill="url(#orb-lime-glow)" opacity="0.52" />
      <path
        d="M15 13 C25 22, 39 22, 49 13 C40 27, 40 37, 49 51 C39 42, 25 42, 15 51 C24 37, 24 27, 15 13 Z"
        fill="#62cc22"
        stroke="#2c7510"
        strokeWidth="1.4"
      />
      <ellipse cx="26" cy="17" rx="13" ry="6.2" fill="#ffffff" opacity="0.55" />
    </svg>
  );
}

export function GamerpicAvatar({ size = 76 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      role="img"
      aria-label="NotDomino gamerpic avatar"
      style={{
        borderRadius: 12,
        border: "2px solid var(--border-strong)",
        boxShadow: "0 4px 12px oklch(0.16 0.02 240 / 0.25)",
        flexShrink: 0,
      }}
    >
      <defs>
        <linearGradient id="gp-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#26323d" />
          <stop offset="55%" stopColor="#1b242c" />
          <stop offset="100%" stopColor="#11191f" />
        </linearGradient>
        <linearGradient id="gp-gloss" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="96" height="96" fill="url(#gp-bg)" />
      <circle cx="48" cy="48" r="36" fill="#5ec91f" opacity="0.14" />
      {/* Stylized domino tile */}
      <rect
        x="27"
        y="16"
        width="42"
        height="64"
        rx="8"
        fill="#eef3ef"
        stroke="#62cc22"
        strokeWidth="3"
      />
      <line x1="33" y1="48" x2="63" y2="48" stroke="#222a24" strokeWidth="2.5" strokeLinecap="round" />
      {/* Top pips (3) */}
      <circle cx="38" cy="26" r="3.6" fill="#1f2923" />
      <circle cx="48" cy="33" r="3.6" fill="#54ba1c" />
      <circle cx="58" cy="40" r="3.6" fill="#1f2923" />
      {/* Bottom pips (2) */}
      <circle cx="39" cy="59" r="3.6" fill="#1f2923" />
      <circle cx="57" cy="69" r="3.6" fill="#1f2923" />
      <rect width="96" height="44" fill="url(#gp-gloss)" />
    </svg>
  );
}

export function ProjectCoverArt({
  project,
  className = "",
}: {
  project: Pick<ProjectItem, "artKey" | "title" | "coverImage" | "categoryLabel">;
  className?: string;
}) {
  if (project.coverImage) {
    return (
      <div
        className={className}
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "16 / 9",
          borderRadius: 10,
          overflow: "hidden",
          border: "1px solid var(--border-strong)",
          background: "#161b20",
        }}
      >
        <img
          src={project.coverImage}
          alt={`${project.title} preview`}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "top center",
            display: "block",
          }}
        />
        <span
          style={{
            position: "absolute",
            left: 10,
            top: 10,
            padding: "3px 9px",
            borderRadius: 999,
            fontFamily: "var(--font-mono)",
            fontSize: "0.68rem",
            fontWeight: 600,
            color: "#f4f8f3",
            background: "oklch(0.16 0.02 248 / 0.82)",
            border: "1px solid oklch(0.75 0.18 134 / 0.65)",
          }}
        >
          REAL CAPTURE
        </span>
      </div>
    );
  }

  return <SvgCoverArt artKey={project.artKey as "the-cube" | "bmo" | "puregym" | "jds"} title={project.title} className={className} />;
}

export function SvgCoverArt({
  artKey,
  title,
  className = "",
}: {
  artKey: "the-cube" | "bmo" | "puregym" | "jds";
  title: string;
  className?: string;
}) {
  if (artKey === "the-cube") {
    return (
      <svg
        viewBox="0 0 640 360"
        className={className}
        role="img"
        aria-label={`${title} 360 box art`}
        style={{
          width: "100%",
          aspectRatio: "16 / 9",
          display: "block",
          borderRadius: 10,
          border: "1px solid var(--border-strong)",
        }}
      >
        <defs>
          <linearGradient id="cube-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1b2026" />
            <stop offset="100%" stopColor="#0d1115" />
          </linearGradient>
          <radialGradient id="cube-spot" cx="50%" cy="14%" r="70%">
            <stop offset="0%" stopColor="#f5a623" stopOpacity="0.48" />
            <stop offset="55%" stopColor="#d95b16" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#0d1115" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="640" height="360" fill="url(#cube-bg)" />
        <rect width="640" height="360" fill="url(#cube-spot)" />
        {/* Industrial steel room grid */}
        <g stroke="#394452" strokeWidth="1.5" opacity="0.55">
          <line x1="90" y1="50" x2="550" y2="50" />
          <line x1="90" y1="310" x2="550" y2="310" />
          <line x1="90" y1="50" x2="90" y2="310" />
          <line x1="550" y1="50" x2="550" y2="310" />
          <line x1="0" y1="0" x2="90" y2="50" />
          <line x1="640" y1="0" x2="550" y2="50" />
          <line x1="0" y1="360" x2="90" y2="310" />
          <line x1="640" y1="360" x2="550" y2="310" />
        </g>
        {/* Hazard stripe bar at bottom */}
        <rect x="0" y="328" width="640" height="32" fill="#23282e" />
        <g fill="#e6a119" opacity="0.85">
          {Array.from({ length: 18 }).map((_, i) => (
            <polygon key={i} points={`${i * 40},360 ${i * 40 + 18},360 ${i * 40 + 30},328 ${i * 40 + 12},328`} />
          ))}
        </g>
        {/* Isometric floating Cube wireframe + glowing core */}
        <g transform="translate(320 170)">
          <polygon points="0,-84 82,-38 0,8 -82,-38" fill="#2a3440" stroke="#9ab0c7" strokeWidth="2.5" />
          <polygon points="-82,-38 0,8 0,96 -82,50" fill="#1e2630" stroke="#7c93aa" strokeWidth="2.5" />
          <polygon points="82,-38 0,8 0,96 82,50" fill="#141a22" stroke="#62788f" strokeWidth="2.5" />
          <circle cx="0" cy="8" r="18" fill="#ff9d2e" opacity="0.9" />
          <circle cx="0" cy="8" r="32" fill="none" stroke="#ff9d2e" strokeWidth="2" strokeDasharray="6 6" opacity="0.7" />
        </g>
        {/* Top 360 style ribbon */}
        <rect x="18" y="16" width="174" height="24" rx="12" fill="#5ec91f" />
        <text x="105" y="32" textAnchor="middle" fill="#102108" fontFamily="Exo 2, sans-serif" fontWeight="800" fontSize="12" letterSpacing="1.2">
          GODOT 4.7 CO-OP
        </text>
        <text x="320" y="302" textAnchor="middle" fill="#f2f6fa" fontFamily="Exo 2, sans-serif" fontWeight="800" fontSize="34" letterSpacing="6">
          THE CUBE
        </text>
      </svg>
    );
  }

  if (artKey === "bmo") {
    return (
      <svg
        viewBox="0 0 640 360"
        className={className}
        role="img"
        aria-label={`${title} 360 box art`}
        style={{
          width: "100%",
          aspectRatio: "16 / 9",
          display: "block",
          borderRadius: 10,
          border: "1px solid var(--border-strong)",
        }}
      >
        <defs>
          <linearGradient id="bmo-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1b6b68" />
            <stop offset="55%" stopColor="#145354" />
            <stop offset="100%" stopColor="#0e373a" />
          </linearGradient>
        </defs>
        <rect width="640" height="360" fill="url(#bmo-bg)" />
        {/* BMO Faceplate Screen */}
        <rect x="150" y="34" width="340" height="176" rx="18" fill="#bce8ce" stroke="#0c2f30" strokeWidth="6" />
        {/* Cute BMO eyes + smile */}
        <circle cx="246" cy="96" r="10" fill="#132e2c" />
        <circle cx="394" cy="96" r="10" fill="#132e2c" />
        <path d="M286 124 Q320 152 354 124" fill="none" stroke="#132e2c" strokeWidth="7" strokeLinecap="round" />
        {/* Audio bars below smile */}
        <g fill="#1c7a5c" opacity="0.82">
          <rect x="200" y="168" width="16" height="22" rx="4" />
          <rect x="226" y="156" width="16" height="34" rx="4" />
          <rect x="252" y="162" width="16" height="28" rx="4" />
          <rect x="372" y="158" width="16" height="32" rx="4" />
          <rect x="398" y="166" width="16" height="24" rx="4" />
          <rect x="424" y="172" width="16" height="18" rx="4" />
        </g>
        {/* Console Buttons on chassis */}
        <rect x="172" y="238" width="144" height="16" rx="8" fill="#0d2f30" />
        <g transform="translate(216 296)">
          <rect x="-28" y="-9" width="56" height="18" rx="4" fill="#f3c623" />
          <rect x="-9" y="-28" width="18" height="56" rx="4" fill="#f3c623" />
        </g>
        <circle cx="430" cy="276" r="16" fill="#e63e4a" />
        <circle cx="386" cy="300" r="13" fill="#4ad66d" />
        <polygon points="464,292 480,316 448,316" fill="#3da5d9" />
        <text x="320" y="254" textAnchor="middle" fill="#e2fbf0" fontFamily="JetBrains Mono, monospace" fontWeight="600" fontSize="14">
          bmo.jonesy.xyz
        </text>
      </svg>
    );
  }

  if (artKey === "puregym") {
    return (
      <svg
        viewBox="0 0 640 360"
        className={className}
        role="img"
        aria-label={`${title} 360 box art`}
        style={{
          width: "100%",
          aspectRatio: "16 / 9",
          display: "block",
          borderRadius: 10,
          border: "1px solid var(--border-strong)",
        }}
      >
        <rect width="640" height="360" fill="#151b23" />
        {/* Simulated top bar */}
        <rect x="28" y="24" width="584" height="38" rx="10" fill="#212a36" stroke="#364457" strokeWidth="1.5" />
        <circle cx="52" cy="43" r="6" fill="#62cc22" />
        <text x="68" y="48" fill="#dce6f2" fontFamily="JetBrains Mono, monospace" fontSize="13">
          OMARCHY BAR // PUREGYM LIVE
        </text>
        <rect x="492" y="32" width="106" height="22" rx="11" fill="#2b4520" stroke="#62cc22" />
        <text x="545" y="47" textAnchor="middle" fill="#aef57a" fontFamily="JetBrains Mono, monospace" fontWeight="600" fontSize="12">
          42 ACTIVE
        </text>
        {/* Occupancy Chart Bars */}
        <rect x="28" y="84" width="584" height="248" rx="14" fill="#1c2430" stroke="#313f52" strokeWidth="1.5" />
        {[34, 48, 72, 110, 142, 168, 128, 92, 116, 154, 180, 148, 96, 62].map((h, idx) => (
          <rect
            key={idx}
            x={56 + idx * 38}
            y={290 - h}
            width="24"
            height={h}
            rx="5"
            fill={idx === 10 ? "#6ee324" : idx > 8 ? "#489920" : "#34465d"}
          />
        ))}
        <text x="56" y="116" fill="#9fb2c9" fontFamily="Exo 2, sans-serif" fontWeight="700" fontSize="16">
          HOURLY GYM OCCUPANCY TELEMETRY
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 640 360"
      className={className}
      role="img"
      aria-label={`${title} 360 box art`}
      style={{
        width: "100%",
        aspectRatio: "16 / 9",
        display: "block",
        borderRadius: 10,
        border: "1px solid var(--border-strong)",
      }}
    >
      <defs>
        <linearGradient id="jds-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1b2738" />
          <stop offset="100%" stopColor="#101824" />
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#jds-bg)" />
      {/* Wireframe browser layout */}
      <rect x="44" y="34" width="552" height="292" rx="14" fill="#162130" stroke="#3c526e" strokeWidth="2" />
      <rect x="44" y="34" width="552" height="36" rx="14" fill="#213147" />
      <circle cx="72" cy="52" r="5.5" fill="#e65c5c" />
      <circle cx="92" cy="52" r="5.5" fill="#e6b84c" />
      <circle cx="112" cy="52" r="5.5" fill="#62cc22" />
      <rect x="78" y="96" width="230" height="24" rx="6" fill="#52b8ff" opacity="0.9" />
      <rect x="78" y="134" width="320" height="12" rx="6" fill="#7c96b4" opacity="0.6" />
      <rect x="78" y="156" width="270" height="12" rx="6" fill="#7c96b4" opacity="0.4" />
      <rect x="78" y="190" width="128" height="36" rx="18" fill="#62cc22" />
      <rect x="430" y="96" width="132" height="190" rx="10" fill="#203247" stroke="#47668a" />
      <rect x="446" y="114" width="100" height="62" rx="6" fill="#2c4461" />
      <rect x="446" y="190" width="84" height="10" rx="5" fill="#7c96b4" opacity="0.65" />
      <rect x="446" y="210" width="100" height="10" rx="5" fill="#7c96b4" opacity="0.4" />
      <rect x="446" y="242" width="100" height="26" rx="13" fill="#3a86ff" opacity="0.85" />
      <text x="78" y="286" fill="#dce8f7" fontFamily="Exo 2, sans-serif" fontWeight="800" fontSize="22" letterSpacing="1.5">
        JONES DIGITAL SERVICES
      </text>
    </svg>
  );
}
