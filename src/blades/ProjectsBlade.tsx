import { useMemo } from "react";
import type { BmoStatusResponse, ProjectCategory, ProjectItem } from "../types";
import { PROJECTS } from "../data/projects";
import { consoleSound } from "../lib/sound";
import { ProjectCoverArt } from "../components/CoverArt";

interface ProjectsBladeProps {
  category: ProjectCategory;
  selectedSlug: string;
  bmoStatus: BmoStatusResponse | null;
  onChangeCategory: (category: ProjectCategory) => void;
  onSelectSlug: (slug: string) => void;
  onOpenProject: (project: ProjectItem) => void;
}

const CATEGORIES: { id: ProjectCategory; label: string }[] = [
  { id: "all", label: "All (5)" },
  { id: "game", label: "Games" },
  { id: "bot", label: "Bots" },
  { id: "app", label: "Apps" },
  { id: "tool", label: "Desktop" },
  { id: "web", label: "Web" },
];

export function ProjectsBlade({
  category,
  selectedSlug,
  bmoStatus,
  onChangeCategory,
  onSelectSlug,
  onOpenProject,
}: ProjectsBladeProps) {
  const filtered = useMemo(
    () => (category === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === category)),
    [category],
  );

  const activeProject =
    filtered.find((p) => p.slug === selectedSlug) ?? filtered[0] ?? PROJECTS[0];

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {/* Filter Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} role="group" aria-label="Project categories">
          {CATEGORIES.map((item) => {
            const active = category === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  consoleSound.play("focus");
                  onChangeCategory(item.id);
                }}
                className={`btn-360 ${active ? "btn-360-primary" : ""}`}
                style={{ padding: "6px 12px", fontSize: "0.78rem" }}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.74rem", color: "var(--ink-muted)" }}>
          Use Up/Down + Enter or click any build
        </span>
      </div>

      {/* Classic 360 Library Split: List Left, Preview Right */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
          gap: 16,
          alignItems: "start",
        }}
      >
        {/* Selectable Library Rows */}
        <div className="panel-360" style={{ display: "grid", gap: 8 }}>
          <p className="section-label" style={{ margin: 0 }}>
            Installed Builds
          </p>
          {filtered.map((project) => {
            const isSelected = project.slug === activeProject.slug;
            return (
              <button
                key={project.slug}
                type="button"
                className="blade-row"
                data-active={isSelected}
                aria-selected={isSelected}
                data-testid={`project-row-${project.slug}`}
                onClick={() => {
                  consoleSound.play("focus");
                  onSelectSlug(project.slug);
                }}
                onDoubleClick={() => onOpenProject(project)}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "0.98rem" }}>
                      {project.title}
                    </span>
                    {project.hasLiveBmoStatus ? (
                      <span
                        className={`status-dot status-dot-${bmoStatus?.state ?? "offline"}`}
                        title={`BMO status: ${bmoStatus?.state ?? "offline"}`}
                      />
                    ) : null}
                  </div>
                  <div
                    style={{
                      fontSize: "0.78rem",
                      color: "var(--ink-muted)",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {project.categoryLabel} // {project.status}
                  </div>
                </div>
                <span className="tag-360" style={{ flexShrink: 0 }}>
                  {project.gamerscore}G
                </span>
              </button>
            );
          })}
        </div>

        {/* Rich Right Preview Pane */}
        <section className="panel-360" style={{ display: "grid", gap: 14 }} aria-live="polite">
          <ProjectCoverArt project={activeProject} />

          <div style={{ display: "grid", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
              <h3
                style={{
                  margin: 0,
                  fontFamily: "var(--font-display)",
                  fontSize: "1.3rem",
                  fontWeight: 800,
                }}
              >
                {activeProject.title}
              </h3>
              <span className="tag-360">{activeProject.status}</span>
            </div>

            <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.55 }}>
              {activeProject.summary}
            </p>

            {activeProject.hasLiveBmoStatus ? (
              <div className="well-360" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: "0.82rem", fontWeight: 600 }}>
                  <span className={`status-dot status-dot-${bmoStatus?.state ?? "offline"}`} />
                  Live Signal: {(bmoStatus?.state ?? "offline").toUpperCase()}
                </span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--ink-muted)" }}>
                  Lavalink: {bmoStatus?.lavalinkOnline ? "Ready" : "Offline"}
                </span>
              </div>
            ) : null}

            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, paddingTop: 2 }}>
              {activeProject.stack.map((tech) => (
                <span key={tech} className="tag-360">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn-360 btn-360-primary"
              data-testid="open-project-details"
              onClick={() => onOpenProject(activeProject)}
            >
              [A] Inspect Dossier
            </button>
            {activeProject.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="btn-360"
              >
                {link.label}
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
