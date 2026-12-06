import { useMemo } from "react";
import type { BmoStatusResponse, ProjectCategory, ProjectItem } from "../types";
import { PROJECTS } from "../data/projects";
import { consoleSound } from "../lib/sound";
import { ProjectCoverArt } from "../components/CoverArt";

interface ProjectsPivotProps {
  category: ProjectCategory;
  bmoStatus: BmoStatusResponse | null;
  onChangeCategory: (category: ProjectCategory) => void;
  onOpenProject: (project: ProjectItem) => void;
}

const CATEGORIES: { id: ProjectCategory; label: string }[] = [
  { id: "all", label: "all (5)" },
  { id: "game", label: "games" },
  { id: "bot", label: "bots" },
  { id: "app", label: "apps" },
  { id: "tool", label: "desktop" },
  { id: "web", label: "web" },
];

export function ProjectsPivot({
  category,
  bmoStatus,
  onChangeCategory,
  onOpenProject,
}: ProjectsPivotProps) {
  const filtered = useMemo(
    () => (category === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === category)),
    [category],
  );

  const bmoState = bmoStatus?.state ?? "offline";

  return (
    <div>
      <div className="metro-filter-strip">
        <div className="metro-filter-group" role="group" aria-label="Filter projects by category">
          {CATEGORIES.map((item) => {
            const active = category === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                className="metro-btn metro-btn-chip"
                data-testid={`projects-filter-${item.id}`}
                onClick={() => {
                  consoleSound.play("focus");
                  onChangeCategory(item.id);
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <span style={{ fontSize: "0.78rem", color: "var(--ink-caption)" }}>
          Select any tile for specs, media, and links
        </span>
      </div>

      <div className="metro-grid-projects" data-spatial-grid="true">
        {filtered.map((project, index) => {
          const isFeatured = category === "all" && index === 0;
          return (
            <button
              key={project.slug}
              type="button"
              className={`metro-tile ${isFeatured ? "metro-project-featured" : ""}`}
              data-metro-tile="true"
              data-testid={`project-tile-${project.slug}`}
              onClick={() => onOpenProject(project)}
            >
              <div className="metro-tile-media">
                <ProjectCoverArt project={project} variant="metro" />
              </div>

              <span className="metro-tile-badge">
                {project.hasLiveBmoStatus ? (
                  <span className={`status-dot status-dot-${bmoState}`} />
                ) : null}
                <span>
                  {project.hasLiveBmoStatus ? `BMO: ${bmoState}` : project.status}
                </span>
              </span>

              <div className={isFeatured ? "metro-tile-scrim metro-tile-scrim-hero" : "metro-tile-scrim"}>
                <h2 className={isFeatured ? "metro-tile-title-hero" : "metro-tile-title"}>
                  {project.title}
                </h2>
                <p className="metro-tile-subtitle" style={{ fontSize: isFeatured ? "0.92rem" : "0.78rem" }}>
                  {isFeatured ? project.tagline : `${project.categoryLabel} · ${project.gamerscore}G`}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
