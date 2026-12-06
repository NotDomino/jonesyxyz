import type { BmoStatusResponse, PivotId, ProjectItem } from "../types";
import { PROJECTS } from "../data/projects";
import { ProjectCoverArt } from "../components/CoverArt";
import { GamepadGlyph, MusicDeckGlyph } from "../components/MetroIcons";

interface HomePivotProps {
  bmoStatus: BmoStatusResponse | null;
  bmoLoading: boolean;
  onJumpPivot: (pivot: PivotId) => void;
  onOpenProject: (project: ProjectItem) => void;
}

export function HomePivot({
  bmoStatus,
  bmoLoading,
  onJumpPivot,
  onOpenProject,
}: HomePivotProps) {
  const theCube = PROJECTS.find((p) => p.slug === "the-cube")!;
  const bmo = PROJECTS.find((p) => p.slug === "bmo")!;
  const wikiedge = PROJECTS.find((p) => p.slug === "wikiedge")!;
  const puregym = PROJECTS.find((p) => p.slug === "puregym-omarchy")!;

  const bmoState = bmoStatus?.state ?? "offline";
  const bmoSubtitle = bmoLoading
    ? "Checking live signal..."
    : bmoState === "online"
      ? `Online (${bmoStatus?.guildCount ?? 0} servers)`
      : bmoState === "standby"
        ? "Standby · Web UI live"
        : "Offline";

  return (
    <div>
      <div className="metro-grid-home" data-spatial-grid="true">
        {/* Column 1, Top: Signature Xbox Green Action Tile */}
        <button
          type="button"
          className="metro-tile metro-tile-green metro-home-projects"
          data-metro-tile="true"
          data-testid="home-tile-projects"
          onClick={() => onJumpPivot("projects")}
        >
          <span className="metro-tile-icon-center">
            <GamepadGlyph size={56} />
          </span>
          <div className="metro-tile-label-bar">
            <h2 className="metro-tile-title">My Projects</h2>
          </div>
        </button>

        {/* Column 1, Bottom: Signature Xbox Green Live BMO Tile */}
        <button
          type="button"
          className="metro-tile metro-tile-green metro-home-bmo"
          data-metro-tile="true"
          data-testid="home-tile-bmo"
          onClick={() => onOpenProject(bmo)}
        >
          <span className="metro-tile-badge" data-testid="home-bmo-badge">
            <span className={`status-dot status-dot-${bmoState}`} />
            <span>{bmoLoading ? "..." : bmoState}</span>
          </span>
          <span className="metro-tile-icon-center">
            <MusicDeckGlyph size={48} />
          </span>
          <div className="metro-tile-label-bar">
            <h2 className="metro-tile-title">BMO Deck</h2>
            <p className="metro-tile-subtitle" style={{ fontSize: "0.78rem" }}>
              {bmoSubtitle}
            </p>
          </div>
        </button>

        {/* Columns 2-3, Rows 1-2: Featured Full-Bleed Hero Tile (The Cube) */}
        <button
          type="button"
          className="metro-tile metro-home-hero"
          data-metro-tile="true"
          data-testid="home-tile-hero"
          onClick={() => onOpenProject(theCube)}
        >
          <div className="metro-tile-media">
            <ProjectCoverArt project={theCube} variant="metro" />
          </div>
          <span className="metro-tile-badge">{theCube.status}</span>
          <div className="metro-tile-scrim metro-tile-scrim-hero">
            <h2 className="metro-tile-title-hero">{theCube.title}</h2>
            <p className="metro-tile-subtitle">
              Godot 4.7 Co-Op Physics Game-Show Prototype
            </p>
          </div>
        </button>

        {/* Column 4, Top: WikiEdge Real Capture Tile */}
        <button
          type="button"
          className="metro-tile metro-home-wikiedge"
          data-metro-tile="true"
          data-testid="home-tile-wikiedge"
          onClick={() => onOpenProject(wikiedge)}
        >
          <div className="metro-tile-media">
            <ProjectCoverArt project={wikiedge} variant="metro" />
          </div>
          <div className="metro-tile-scrim-soft" style={{ position: "relative", zIndex: 2 }}>
            <h2 className="metro-tile-title">{wikiedge.title}</h2>
            <p className="metro-tile-subtitle" style={{ fontSize: "0.78rem" }}>
              Offline Android AI
            </p>
          </div>
        </button>

        {/* Column 4, Bottom: PureGym Omarchy Widget Tile */}
        <button
          type="button"
          className="metro-tile metro-home-puregym"
          data-metro-tile="true"
          data-testid="home-tile-puregym"
          onClick={() => onOpenProject(puregym)}
        >
          <div className="metro-tile-media">
            <ProjectCoverArt project={puregym} variant="metro" />
          </div>
          <div className="metro-tile-scrim-soft" style={{ position: "relative", zIndex: 2 }}>
            <h2 className="metro-tile-title">PureGym Widget</h2>
            <p className="metro-tile-subtitle" style={{ fontSize: "0.78rem" }}>
              Omarchy Desktop Bar
            </p>
          </div>
        </button>
      </div>

      {/* Subtle caption row matching reference screenshot's quiet lower-right metadata */}
      <div className="metro-grid-caption">
        <span>NotDomino · Indie Builds & Workbench</span>
        <span>5 Featured Projects · jonesy.xyz</span>
      </div>
    </div>
  );
}
