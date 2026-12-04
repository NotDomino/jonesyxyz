import { useEffect, useRef, useState } from "react";
import type { BmoStatusResponse, ProjectItem } from "../types";
import { consoleSound } from "../lib/sound";
import { SvgCoverArt } from "./CoverArt";

interface ProjectDetailDialogProps {
  project: ProjectItem | null;
  bmoStatus: BmoStatusResponse | null;
  onClose: () => void;
  onRefreshBmo?: () => void;
}

export function ProjectDetailDialog({
  project,
  bmoStatus,
  onClose,
  onRefreshBmo,
}: ProjectDetailDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [mediaIndex, setMediaIndex] = useState(0);

  useEffect(() => {
    setMediaIndex(0);
  }, [project?.slug]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project && !dialog.open) {
      dialog.showModal();
    } else if (!project && dialog.open) {
      dialog.close();
    }
  }, [project]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose();
    };

    // Light dismiss fallback when closedby="any" is unsupported (e.g. Safari)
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

    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        consoleSound.play("back");
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [onClose]);

  const activeMedia = project ? project.media[mediaIndex] ?? project.media[0] : null;

  return (
    <dialog
      ref={dialogRef}
      className="dialog-360"
      aria-labelledby="project-detail-title"
      data-testid="project-detail-dialog"
      {...({ closedby: "any" } as Record<string, string>)}
    >
      {project ? (
        <>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              padding: "14px 20px",
              color: "var(--ink-on-accent)",
              background:
                "linear-gradient(180deg, color-mix(in oklch, var(--blade-projects) 78%, white) 0%, var(--blade-projects) 51%, var(--blade-projects-strong) 52%, color-mix(in oklch, var(--blade-projects-strong) 88%, black) 100%)",
              borderBottom: "1px solid oklch(0.2 0.02 240 / 0.35)",
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.72rem",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  opacity: 0.9,
                }}
              >
                {project.categoryLabel} // {project.year} // {project.gamerscore}G
              </div>
              <h1
                id="project-detail-title"
                style={{
                  margin: "2px 0 0",
                  fontFamily: "var(--font-display)",
                  fontSize: "1.4rem",
                  fontWeight: 800,
                }}
              >
                {project.title}
              </h1>
            </div>
            <button
              type="button"
              autoFocus
              className="btn-360"
              style={{ color: "var(--ink-primary)", padding: "6px 14px" }}
              onClick={() => {
                consoleSound.play("back");
                onClose();
              }}
            >
              [B] Close
            </button>
          </div>

          <div
            style={{
              overflowY: "auto",
              padding: "18px 20px 20px",
              display: "grid",
              gap: 18,
            }}
          >
            {/* Media Showcase */}
            {activeMedia ? (
              <div className="well-360" style={{ padding: 12 }}>
                {activeMedia.type === "image" && activeMedia.src ? (
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      background: "#11161c",
                      borderRadius: 10,
                      overflow: "hidden",
                      border: "1px solid var(--border-strong)",
                      maxHeight: 380,
                    }}
                  >
                    <img
                      src={activeMedia.src}
                      alt={activeMedia.alt}
                      style={{
                        maxWidth: "100%",
                        maxHeight: 380,
                        objectFit: "contain",
                        display: "block",
                      }}
                    />
                  </div>
                ) : activeMedia.artKey ? (
                  <SvgCoverArt artKey={activeMedia.artKey} title={project.title} />
                ) : null}

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    flexWrap: "wrap",
                    marginTop: 10,
                  }}
                >
                  <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--ink-secondary)" }}>
                    {activeMedia.caption}
                  </p>
                  {project.media.length > 1 ? (
                    <div style={{ display: "flex", gap: 6 }}>
                      {project.media.map((item, idx) => (
                        <button
                          key={item.caption}
                          type="button"
                          onClick={() => {
                            consoleSound.play("focus");
                            setMediaIndex(idx);
                          }}
                          className={`btn-360 ${idx === mediaIndex ? "btn-360-primary" : ""}`}
                          style={{ padding: "4px 10px", fontSize: "0.74rem" }}
                        >
                          Media {idx + 1}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* Live BMO Telemetry Panel */}
            {project.hasLiveBmoStatus ? (
              <div className="panel-360" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className={`status-dot status-dot-${bmoStatus?.state ?? "offline"}`} />
                    <strong style={{ fontFamily: "var(--font-display)", fontSize: "0.95rem" }}>
                      Live BMO Signal: {(bmoStatus?.state ?? "offline").toUpperCase()}
                    </strong>
                  </div>
                  {onRefreshBmo ? (
                    <button
                      type="button"
                      className="btn-360"
                      style={{ padding: "5px 11px", fontSize: "0.75rem" }}
                      onClick={() => {
                        consoleSound.play("focus");
                        onRefreshBmo();
                      }}
                    >
                      Ping Now
                    </button>
                  ) : null}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  <span className="tag-360">
                    Audio Engine: {bmoStatus?.lavalinkOnline ? "Lavalink Connected" : "Offline"}
                  </span>
                  <span className="tag-360">Servers: {bmoStatus?.guildCount ?? 0}</span>
                  <span className="tag-360">Active Streams: {bmoStatus?.activeStreams ?? 0}</span>
                  {bmoStatus?.uptime ? (
                    <span className="tag-360">Uptime: {bmoStatus.uptime}</span>
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* Summary & Highlights */}
            <div style={{ display: "grid", gap: 12 }}>
              <p style={{ margin: 0, lineHeight: 1.6, fontSize: "0.95rem", maxWidth: "68ch" }}>
                {project.summary}
              </p>
              <div>
                <p className="section-label">Key Notes</p>
                <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 6, lineHeight: 1.5, fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
                  {project.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="section-label">Stack</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {project.stack.map((tech) => (
                    <span key={tech} className="tag-360">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Links */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, paddingTop: 4 }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {project.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className={`btn-360 ${link.primary ? "btn-360-primary" : ""}`}
                  >
                    {link.label}
                  </a>
                ))}
                {project.links.length === 0 ? (
                  <span className="tag-360">Private repo / local build</span>
                ) : null}
              </div>
              <button
                type="button"
                className="btn-360"
                onClick={() => {
                  consoleSound.play("back");
                  onClose();
                }}
              >
                Back to Projects
              </button>
            </div>
          </div>
        </>
      ) : null}
    </dialog>
  );
}
