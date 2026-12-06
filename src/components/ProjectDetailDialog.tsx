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

    // Light dismiss fallback when closedby="any" is unsupported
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
      className="metro-dialog"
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
              padding: "16px 20px",
              color: "var(--ink-on-tile)",
              background: "var(--metro-green)",
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.72rem",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  opacity: 0.92,
                }}
              >
                {project.categoryLabel} · {project.year} · {project.gamerscore}G
              </div>
              <h1
                id="project-detail-title"
                style={{
                  margin: "2px 0 0",
                  fontSize: "1.55rem",
                  fontWeight: 300,
                  lineHeight: 1.15,
                }}
              >
                {project.title}
              </h1>
            </div>
            <button
              type="button"
              autoFocus
              className="metro-btn"
              style={{ padding: "6px 14px", fontSize: "0.82rem" }}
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
              gap: 16,
            }}
          >
            {/* Media Showcase */}
            {activeMedia ? (
              <div style={{ background: "var(--sheet-panel-alt)", padding: 12, border: "1px solid var(--metro-hairline)" }}>
                {activeMedia.type === "image" && activeMedia.src ? (
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      background: "oklch(0.1 0.008 245)",
                      maxHeight: 370,
                      overflow: "hidden",
                    }}
                  >
                    <img
                      src={activeMedia.src}
                      alt={activeMedia.alt}
                      style={{
                        maxWidth: "100%",
                        maxHeight: 370,
                        objectFit: "contain",
                        display: "block",
                      }}
                    />
                  </div>
                ) : activeMedia.artKey ? (
                  <SvgCoverArt artKey={activeMedia.artKey} title={project.title} variant="dialog" />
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
                  <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--ink-on-tile-muted)" }}>
                    {activeMedia.caption}
                  </p>
                  {project.media.length > 1 ? (
                    <div style={{ display: "flex", gap: 4 }}>
                      {project.media.map((item, idx) => (
                        <button
                          key={item.caption}
                          type="button"
                          onClick={() => {
                            consoleSound.play("focus");
                            setMediaIndex(idx);
                          }}
                          className={`metro-btn ${idx === mediaIndex ? "metro-btn-green" : ""}`}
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
              <div style={{ background: "var(--sheet-panel)", padding: "12px 14px", display: "grid", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className={`status-dot status-dot-${bmoStatus?.state ?? "offline"}`} />
                    <strong style={{ fontSize: "0.95rem", fontWeight: 600 }}>
                      Live BMO Signal: {(bmoStatus?.state ?? "offline").toUpperCase()}
                    </strong>
                  </div>
                  {onRefreshBmo ? (
                    <button
                      type="button"
                      className="metro-btn"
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
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  <span className="metro-tag">
                    Audio Engine: {bmoStatus?.lavalinkOnline ? "Lavalink Connected" : "Offline"}
                  </span>
                  <span className="metro-tag">Servers: {bmoStatus?.guildCount ?? 0}</span>
                  <span className="metro-tag">Active Streams: {bmoStatus?.activeStreams ?? 0}</span>
                  {bmoStatus?.uptime ? <span className="metro-tag">Uptime: {bmoStatus.uptime}</span> : null}
                </div>
              </div>
            ) : null}

            {/* Summary & Highlights */}
            <div style={{ display: "grid", gap: 12 }}>
              <p style={{ margin: 0, lineHeight: 1.58, fontSize: "0.95rem", maxWidth: "68ch", color: "var(--ink-on-tile)" }}>
                {project.summary}
              </p>
              <div>
                <p className="metro-section-kicker">Key Notes</p>
                <ul
                  style={{
                    margin: 0,
                    paddingLeft: 18,
                    display: "grid",
                    gap: 6,
                    lineHeight: 1.5,
                    fontSize: "0.88rem",
                    color: "var(--ink-on-tile-muted)",
                  }}
                >
                  {project.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="metro-section-kicker">Stack</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {project.stack.map((tech) => (
                    <span key={tech} className="metro-tag">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Links */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 10,
                paddingTop: 6,
                borderTop: "1px solid var(--metro-hairline)",
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {project.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className={`metro-btn ${link.primary ? "metro-btn-green" : ""}`}
                  >
                    {link.label}
                  </a>
                ))}
                {project.links.length === 0 ? (
                  <span className="metro-tag">Private repo / local build</span>
                ) : null}
              </div>
              <button
                type="button"
                className="metro-btn"
                onClick={() => {
                  consoleSound.play("back");
                  onClose();
                }}
              >
                Back
              </button>
            </div>
          </div>
        </>
      ) : null}
    </dialog>
  );
}
