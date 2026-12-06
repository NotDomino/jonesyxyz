import { useState } from "react";
import type { ProjectItem } from "../types";
import { DEVLOG_ENTRIES } from "../data/devlog";
import { PROJECTS } from "../data/projects";
import { consoleSound } from "../lib/sound";

interface LabPivotProps {
  onOpenProject: (project: ProjectItem) => void;
}

const CLIPS = [
  {
    id: "rag",
    label: "Offline RAG + Reader",
    gifSrc: "/media/wikiedge/demo-chat-rag.gif",
    stillSrc: "/media/wikiedge/screen-chat-answer.png",
    alt: "WikiEdge airplane-mode local RAG query and offline article reader",
    caption: "WikiEdge querying local WikiMed in Airplane Mode with 1-tap citations.",
  },
  {
    id: "water",
    label: "ASCII Water UI",
    gifSrc: "/media/wikiedge/demo-water-navigation.gif",
    stillSrc: "/media/wikiedge/screen-article-reader.png",
    alt: "WikiEdge interactive ASCII water canvas and 3-pane navigation",
    caption: "Live finger-wake ripples rendered in ASCII behind History, Chat, and Vault.",
  },
] as const;

export function LabPivot({ onOpenProject }: LabPivotProps) {
  const [selectedClip, setSelectedClip] = useState<(typeof CLIPS)[number]["id"]>("rag");
  const [paused, setPaused] = useState(false);

  const clip = CLIPS.find((c) => c.id === selectedClip) ?? CLIPS[0];

  return (
    <div className="metro-grid-lab" data-spatial-grid="true">
      {/* Left: Devlog Dispatches Grid */}
      <div style={{ display: "grid", gap: "var(--tile-gap)", alignContent: "start" }}>
        {DEVLOG_ENTRIES.map((entry) => {
          const linkedProject = PROJECTS.find((p) => p.slug === entry.projectSlug);
          return (
            <article
              key={entry.id}
              className="metro-tile metro-tile-slate metro-tile-static"
              style={{ padding: "14px 16px", justifyContent: "space-between", gap: 8 }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                  <span
                    className="metro-tag"
                    style={{ background: "var(--metro-green)", color: "var(--ink-on-tile)", border: 0, fontWeight: 600 }}
                  >
                    {entry.projectLabel}
                  </span>
                  <span className="metro-tag">{entry.tag}</span>
                </div>
                <time
                  dateTime={entry.date}
                  style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "var(--ink-on-tile-muted)" }}
                >
                  {entry.date}
                </time>
              </div>

              <h2 style={{ margin: "2px 0 0", fontSize: "1.06rem", fontWeight: 600, lineHeight: 1.25 }}>
                {entry.title}
              </h2>

              <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--ink-on-tile-muted)", lineHeight: 1.48 }}>
                {entry.body}
              </p>

              {linkedProject ? (
                <div style={{ paddingTop: 4 }}>
                  <button
                    type="button"
                    className="metro-btn"
                    data-metro-tile="true"
                    style={{ padding: "5px 12px", fontSize: "0.78rem" }}
                    onClick={() => onOpenProject(linkedProject)}
                  >
                    Inspect {linkedProject.title}
                  </button>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>

      {/* Right: Interactive Captures Bay + Next Up Tile */}
      <aside style={{ display: "grid", gap: "var(--tile-gap)", alignContent: "start" }}>
        <section
          className="metro-tile metro-tile-slate metro-tile-static"
          style={{ padding: "14px 16px", justifyContent: "flex-start", gap: 10 }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
            <p className="metro-section-kicker" style={{ margin: 0 }}>
              Real Captures · WikiEdge
            </p>
            <button
              type="button"
              className="metro-btn"
              data-metro-tile="true"
              style={{ padding: "4px 10px", fontSize: "0.75rem" }}
              onClick={() => {
                consoleSound.play("focus");
                setPaused((prev) => !prev);
              }}
            >
              {paused ? "Play Motion" : "Pause Motion"}
            </button>
          </div>

          <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
            {CLIPS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={selectedClip === item.id}
                className="metro-btn metro-btn-chip"
                data-metro-tile="true"
                onClick={() => {
                  consoleSound.play("focus");
                  setSelectedClip(item.id);
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div
            style={{
              background: "oklch(0.11 0.008 245)",
              display: "flex",
              justifyContent: "center",
              padding: 8,
              border: "1px solid var(--metro-hairline)",
            }}
          >
            <img
              src={paused ? clip.stillSrc : clip.gifSrc}
              alt={clip.alt}
              style={{
                maxWidth: "100%",
                maxHeight: 290,
                objectFit: "contain",
                display: "block",
              }}
            />
          </div>

          <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--ink-on-tile-muted)", lineHeight: 1.45 }}>
            {clip.caption}
          </p>
        </section>

        <section
          className="metro-tile metro-tile-slate-alt metro-tile-static"
          style={{ padding: "14px 16px", justifyContent: "flex-start", gap: 8 }}
        >
          <p className="metro-section-kicker" style={{ margin: 0 }}>
            Queued on the Workbench
          </p>
          <div style={{ display: "grid", gap: 8, fontSize: "0.84rem", color: "var(--ink-on-tile-muted)", lineHeight: 1.45 }}>
            <div>
              <strong style={{ color: "var(--ink-on-tile)" }}>The Cube Gameplay Clips:</strong> Co-op chamber runs and trap highlights once multiplayer sync lands.
            </div>
            <div>
              <strong style={{ color: "var(--ink-on-tile)" }}>Live Edge Feeds:</strong> Cloudflare Worker routes ready for recent GitHub activity and live workbench telemetry.
            </div>
          </div>
        </section>
      </aside>
    </div>
  );
}
