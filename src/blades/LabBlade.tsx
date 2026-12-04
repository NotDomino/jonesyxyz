import { useState } from "react";
import type { ProjectItem } from "../types";
import { DEVLOG_ENTRIES } from "../data/devlog";
import { PROJECTS } from "../data/projects";
import { consoleSound } from "../lib/sound";

interface LabBladeProps {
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

export function LabBlade({ onOpenProject }: LabBladeProps) {
  const [selectedClip, setSelectedClip] = useState<(typeof CLIPS)[number]["id"]>("rag");
  const [paused, setPaused] = useState(false);

  const clip = CLIPS.find((c) => c.id === selectedClip) ?? CLIPS[0];

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
        gap: 16,
        alignItems: "start",
      }}
    >
      {/* Left: Devlog Feed */}
      <section style={{ display: "grid", gap: 12 }}>
        <p className="section-label" style={{ margin: 0 }}>
          Workbench Devlog
        </p>
        {DEVLOG_ENTRIES.map((entry) => {
          const linkedProject = PROJECTS.find((p) => p.slug === entry.projectSlug);
          return (
            <article key={entry.id} className="panel-360" style={{ display: "grid", gap: 8 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                  <span className="tag-360">{entry.projectLabel}</span>
                  <span className="tag-360">{entry.tag}</span>
                </div>
                <time
                  dateTime={entry.date}
                  style={{ fontFamily: "var(--font-mono)", fontSize: "0.74rem", color: "var(--ink-muted)" }}
                >
                  {entry.date}
                </time>
              </div>

              <h3
                style={{
                  margin: 0,
                  fontFamily: "var(--font-display)",
                  fontSize: "1.06rem",
                  fontWeight: 800,
                }}
              >
                {entry.title}
              </h3>

              <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--ink-secondary)", lineHeight: 1.55 }}>
                {entry.body}
              </p>

              <ul
                style={{
                  margin: 0,
                  paddingLeft: 18,
                  display: "grid",
                  gap: 4,
                  fontSize: "0.84rem",
                  color: "var(--ink-secondary)",
                  lineHeight: 1.45,
                }}
              >
                {entry.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>

              {linkedProject ? (
                <div style={{ paddingTop: 2 }}>
                  <button
                    type="button"
                    className="btn-360"
                    style={{ padding: "5px 12px", fontSize: "0.76rem" }}
                    onClick={() => onOpenProject(linkedProject)}
                  >
                    Open {linkedProject.title} Dossier
                  </button>
                </div>
              ) : null}
            </article>
          );
        })}
      </section>

      {/* Right: Media Bay & Next Up Queue */}
      <aside style={{ display: "grid", gap: 14 }}>
        <section className="panel-360" style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
            <p className="section-label" style={{ margin: 0 }}>
              Media Bay // Captures
            </p>
            <button
              type="button"
              className="btn-360"
              style={{ padding: "4px 10px", fontSize: "0.74rem" }}
              onClick={() => {
                consoleSound.play("focus");
                setPaused((prev) => !prev);
              }}
            >
              {paused ? "Play Motion" : "Pause Motion"}
            </button>
          </div>

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {CLIPS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  consoleSound.play("focus");
                  setSelectedClip(item.id);
                }}
                className={`btn-360 ${selectedClip === item.id ? "btn-360-primary" : ""}`}
                style={{ padding: "5px 11px", fontSize: "0.76rem" }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div
            className="well-360"
            style={{
              padding: 10,
              display: "flex",
              justifyContent: "center",
              background: "#12171d",
            }}
          >
            <img
              src={paused ? clip.stillSrc : clip.gifSrc}
              alt={clip.alt}
              style={{
                maxWidth: "100%",
                maxHeight: 360,
                borderRadius: 8,
                objectFit: "contain",
                display: "block",
              }}
            />
          </div>

          <p style={{ margin: 0, fontSize: "0.83rem", color: "var(--ink-secondary)", lineHeight: 1.45 }}>
            {clip.caption}
          </p>
        </section>

        <section className="panel-360" style={{ display: "grid", gap: 10 }}>
          <p className="section-label" style={{ margin: 0 }}>
            Queued on the Workbench
          </p>
          <div className="well-360" style={{ display: "grid", gap: 8, fontSize: "0.86rem" }}>
            <div>
              <strong>The Cube Gameplay Clips:</strong> Capturing clean co-op chamber runs and trap
              highlights once multiplayer sync lands.
            </div>
            <div>
              <strong>Phase 2 Live Tiles:</strong> Cloudflare Pages Functions ready for recent
              GitHub commits and an Xbox Live Messages guestbook.
            </div>
            <div>
              <strong>Browser Mini-Toys:</strong> Room in this blade for small playable WebGL /
              canvas experiments whenever the urge hits.
            </div>
          </div>
        </section>
      </aside>
    </div>
  );
}
