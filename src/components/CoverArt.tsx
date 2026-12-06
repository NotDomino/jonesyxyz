import type { ProjectItem } from "../types";

export function XboxOrb({ size = 34, className = "" }: { size?: number; className?: string }) {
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
        fill="#62b814"
        stroke="#2c7510"
        strokeWidth="1.4"
      />
      <ellipse cx="26" cy="17" rx="13" ry="6.2" fill="#ffffff" opacity="0.55" />
    </svg>
  );
}

export function GamerpicAvatar({ size = 72 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      role="img"
      aria-label="NotDomino gamerpic avatar"
      style={{
        borderRadius: 0,
        border: "2px solid oklch(1 0 0 / 0.28)",
        flexShrink: 0,
        display: "block",
      }}
    >
      <defs>
        <linearGradient id="gp-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#26323d" />
          <stop offset="55%" stopColor="#1b242c" />
          <stop offset="100%" stopColor="#11191f" />
        </linearGradient>
      </defs>
      <rect width="96" height="96" fill="url(#gp-bg)" />
      <circle cx="48" cy="48" r="36" fill="#62b814" opacity="0.18" />
      <rect
        x="27"
        y="16"
        width="42"
        height="64"
        rx="6"
        fill="#eef3ef"
        stroke="#62b814"
        strokeWidth="3"
      />
      <line x1="33" y1="48" x2="63" y2="48" stroke="#222a24" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="38" cy="26" r="3.6" fill="#1f2923" />
      <circle cx="48" cy="33" r="3.6" fill="#54ba1c" />
      <circle cx="58" cy="40" r="3.6" fill="#1f2923" />
      <circle cx="39" cy="59" r="3.6" fill="#1f2923" />
      <circle cx="57" cy="69" r="3.6" fill="#1f2923" />
    </svg>
  );
}

export function ProjectCoverArt({
  project,
  variant = "metro",
  className = "",
}: {
  project: Pick<ProjectItem, "artKey" | "title" | "coverImage" | "categoryLabel">;
  variant?: "metro" | "dialog";
  className?: string;
}) {
  const isMetro = variant === "metro";

  if (project.coverImage) {
    return (
      <div
        className={className}
        style={{
          position: "relative",
          width: "100%",
          height: isMetro ? "100%" : "auto",
          aspectRatio: isMetro ? undefined : "16 / 9",
          overflow: "hidden",
          background: "#12161b",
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
      </div>
    );
  }

  return (
    <SvgCoverArt
      artKey={project.artKey as "the-cube" | "bmo" | "puregym" | "jds"}
      title={project.title}
      variant={variant}
      className={className}
    />
  );
}

export function SvgCoverArt({
  artKey,
  title,
  variant = "metro",
  className = "",
}: {
  artKey: "the-cube" | "bmo" | "puregym" | "jds";
  title: string;
  variant?: "metro" | "dialog";
  className?: string;
}) {
  const isMetro = variant === "metro";
  const svgStyle: React.CSSProperties = isMetro
    ? { width: "100%", height: "100%", display: "block" }
    : { width: "100%", aspectRatio: "16 / 9", display: "block" };

  if (artKey === "the-cube") {
    return (
      <svg
        viewBox="0 0 640 360"
        preserveAspectRatio="xMidYMid slice"
        className={className}
        role="img"
        aria-label={`${title} cover art`}
        style={svgStyle}
      >
        <defs>
          <linearGradient id="cube-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e242c" />
            <stop offset="100%" stopColor="#0c1015" />
          </linearGradient>
          <radialGradient id="cube-spot" cx="50%" cy="18%" r="72%">
            <stop offset="0%" stopColor="#ffb338" stopOpacity="0.52" />
            <stop offset="52%" stopColor="#d95b16" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#0c1015" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="640" height="360" fill="url(#cube-bg)" />
        <rect width="640" height="360" fill="url(#cube-spot)" />
        <g stroke="#445264" strokeWidth="1.6" opacity="0.6">
          <line x1="86" y1="42" x2="554" y2="42" />
          <line x1="86" y1="286" x2="554" y2="286" />
          <line x1="86" y1="42" x2="86" y2="286" />
          <line x1="554" y1="42" x2="554" y2="286" />
          <line x1="0" y1="0" x2="86" y2="42" />
          <line x1="640" y1="0" x2="554" y2="42" />
          <line x1="0" y1="330" x2="86" y2="286" />
          <line x1="640" y1="330" x2="554" y2="286" />
        </g>
        <g transform="translate(320 154)">
          <polygon points="0,-90 88,-40 0,10 -88,-40" fill="#2e3947" stroke="#b0c7de" strokeWidth="2.6" />
          <polygon points="-88,-40 0,10 0,104 -88,54" fill="#202935" stroke="#859eb7" strokeWidth="2.6" />
          <polygon points="88,-40 0,10 0,104 88,54" fill="#151c25" stroke="#667e96" strokeWidth="2.6" />
          <circle cx="0" cy="10" r="20" fill="#ff9d2e" opacity="0.95" />
          <circle cx="0" cy="10" r="36" fill="none" stroke="#ff9d2e" strokeWidth="2.2" strokeDasharray="6 6" opacity="0.72" />
        </g>
      </svg>
    );
  }

  if (artKey === "bmo") {
    return (
      <svg
        viewBox="0 0 640 360"
        preserveAspectRatio="xMidYMid slice"
        className={className}
        role="img"
        aria-label={`${title} cover art`}
        style={svgStyle}
      >
        <defs>
          <linearGradient id="bmo-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e7571" />
            <stop offset="55%" stopColor="#145657" />
            <stop offset="100%" stopColor="#0c3437" />
          </linearGradient>
        </defs>
        <rect width="640" height="360" fill="url(#bmo-bg)" />
        <rect x="148" y="28" width="344" height="176" rx="14" fill="#bce8ce" stroke="#0c2f30" strokeWidth="6" />
        <circle cx="246" cy="92" r="10" fill="#132e2c" />
        <circle cx="394" cy="92" r="10" fill="#132e2c" />
        <path d="M286 120 Q320 148 354 120" fill="none" stroke="#132e2c" strokeWidth="7" strokeLinecap="round" />
        <g fill="#1c7a5c" opacity="0.85">
          <rect x="200" y="164" width="16" height="22" rx="3" />
          <rect x="226" y="152" width="16" height="34" rx="3" />
          <rect x="252" y="158" width="16" height="28" rx="3" />
          <rect x="372" y="154" width="16" height="32" rx="3" />
          <rect x="398" y="162" width="16" height="24" rx="3" />
          <rect x="424" y="168" width="16" height="18" rx="3" />
        </g>
        <g transform="translate(216 266)">
          <rect x="-26" y="-8" width="52" height="16" rx="3" fill="#f3c623" />
          <rect x="-8" y="-26" width="16" height="52" rx="3" fill="#f3c623" />
        </g>
        <circle cx="430" cy="252" r="15" fill="#e63e4a" />
        <circle cx="388" cy="274" r="12" fill="#4ad66d" />
      </svg>
    );
  }

  if (artKey === "puregym") {
    return (
      <svg
        viewBox="0 0 640 360"
        preserveAspectRatio="xMidYMid slice"
        className={className}
        role="img"
        aria-label={`${title} cover art`}
        style={svgStyle}
      >
        <rect width="640" height="360" fill="#151b23" />
        <rect x="28" y="24" width="584" height="38" fill="#212a36" stroke="#364457" strokeWidth="1.5" />
        <circle cx="230" cy="43" r="5.5" fill="#62b814" />
        <text x="328" y="48" textAnchor="middle" fill="#dce6f2" fontFamily="JetBrains Mono, monospace" fontSize="13">
          PUREGYM LIVE
        </text>
        <rect x="28" y="80" width="584" height="240" fill="#1c2430" stroke="#313f52" strokeWidth="1.5" />
        {[34, 48, 72, 110, 142, 168, 128, 92, 116, 154, 180, 148, 96, 62].map((h, idx) => (
          <rect
            key={idx}
            x={56 + idx * 38}
            y={288 - h}
            width="24"
            height={h}
            fill={idx === 10 ? "#72d61c" : idx > 8 ? "#4e9e18" : "#34465d"}
          />
        ))}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 640 360"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label={`${title} cover art`}
      style={svgStyle}
    >
      <defs>
        <linearGradient id="jds-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1b2738" />
          <stop offset="100%" stopColor="#101824" />
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#jds-bg)" />
      <rect x="44" y="34" width="552" height="270" fill="#162130" stroke="#3c526e" strokeWidth="2" />
      <rect x="44" y="34" width="552" height="34" fill="#213147" />
      <circle cx="70" cy="51" r="5" fill="#e65c5c" />
      <circle cx="88" cy="51" r="5" fill="#e6b84c" />
      <circle cx="106" cy="51" r="5" fill="#62b814" />
      <rect x="78" y="96" width="230" height="24" fill="#52b8ff" opacity="0.9" />
      <rect x="78" y="134" width="310" height="12" fill="#7c96b4" opacity="0.6" />
      <rect x="78" y="156" width="260" height="12" fill="#7c96b4" opacity="0.4" />
      <rect x="78" y="190" width="128" height="34" fill="#62b814" />
      <rect x="424" y="94" width="136" height="176" fill="#203247" stroke="#47668a" />
      <rect x="440" y="112" width="104" height="62" fill="#2c4461" />
      <rect x="440" y="188" width="84" height="10" fill="#7c96b4" opacity="0.65" />
      <rect x="440" y="208" width="104" height="10" fill="#7c96b4" opacity="0.4" />
      <rect x="440" y="234" width="104" height="22" fill="#3a86ff" opacity="0.85" />
    </svg>
  );
}
