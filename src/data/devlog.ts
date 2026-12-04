import type { DevlogEntry } from "../types";

export const DEVLOG_ENTRIES: DevlogEntry[] = [
  {
    id: "the-cube-01",
    date: "2026-12-04",
    projectSlug: "the-cube",
    projectLabel: "The Cube",
    tag: "Prototype Log",
    title: "Randomised cube layouts, office intake lobby, and physics chaos",
    body: "The prototype now generates randomised multi-room Cube layouts alongside a Dev Map preview. Contestants start in a sketchy corporate intake office with waivers and a weapons cart before dropping into bulkhead-locked trap chambers.",
    bullets: [
      "Added bulkhead wheel doors, crushing ceilings, zero-G rooms, lava living room, and abyssal water tank.",
      "Wired up limb loss, regeneration syringes, soul orbs, and the Game Master + live audience audio director.",
      "Next up: tightening multiplayer networking, checkpoint events, and capturing gameplay clips for this blade.",
    ],
  },
  {
    id: "bmo-01",
    date: "2026-12-04",
    projectSlug: "bmo",
    projectLabel: "BMO",
    tag: "Release",
    title: "BMO web deck and live status endpoint online",
    body: "Shipped the aiohttp web UI for bmo.jonesy.xyz with Discord OAuth2 sign-in, per-server live player controls, YouTube Music search, and a public /api/status feed that this dashboard queries via Cloudflare Pages Functions.",
    bullets: [
      "Lavalink v4 audio backend running alongside automated git-triggered deployments with rollback checks.",
      "Global slash commands stay cleanly separated from personal utility commands.",
      "Presence pill in the top bar and Projects blade now tracks Online, Standby, and Offline states automatically.",
    ],
  },
  {
    id: "wikiedge-01",
    date: "2026-12-01",
    projectSlug: "wikiedge",
    projectLabel: "WikiEdge",
    tag: "Open Source",
    title: "Airplane-mode RAG with 1-tap citations and ASCII water UI",
    body: "Published WikiEdge on GitHub: a completely offline Android AI that queries local encyclopedias like WikiMed on-device, cites every answer, and lets you swipe between History, Chat, and Vault over an interactive ASCII water surface.",
    bullets: [
      "Zero background network traffic; inference and full-text/semantic retrieval stay strictly on your phone.",
      "Recorded live airplane-mode walkthrough GIFs now viewable inside the Projects blade.",
    ],
  },
  {
    id: "jonesyxyz-01",
    date: "2026-12-04",
    projectSlug: "puregym-omarchy",
    projectLabel: "jonesy.xyz",
    tag: "Workbench",
    title: "Launching jonesy.xyz as a 2006 Xbox 360 Blades hub",
    body: "Rather than another sterile minimal portfolio, jonesy.xyz pays tribute to the iconic 2006 Xbox 360 Blades dashboard. Built as a fast static React app on Cloudflare Pages with synthesized Web Audio UI cues, real Gamepad API support, and a Carbon Dark theme switch.",
    bullets: [
      "Try plugging in an Xbox controller (LB/RB, D-Pad, A/B) or using Arrow keys + G for the Guide.",
      "Explore all four blades and settings to unlock all 100G of dashboard achievements.",
    ],
  },
];
