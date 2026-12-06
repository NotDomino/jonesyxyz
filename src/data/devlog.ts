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
      "Next up: tightening multiplayer networking, checkpoint events, and capturing gameplay clips for this tab.",
    ],
  },
  {
    id: "bmo-01",
    date: "2026-12-04",
    projectSlug: "bmo",
    projectLabel: "BMO",
    tag: "Release",
    title: "BMO web deck and live status endpoint online",
    body: "Shipped the aiohttp web UI for bmo.jonesy.xyz with Discord OAuth2 sign-in, per-server live player controls, YouTube Music search, and a public /api/status feed that this dashboard queries via Cloudflare Workers.",
    bullets: [
      "Lavalink v4 audio backend running alongside automated git-triggered deployments with rollback checks.",
      "Global slash commands stay cleanly separated from personal utility commands.",
      "Presence indicators across Home, Projects, and Social now track Online, Standby, and Offline states automatically.",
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
      "Recorded live airplane-mode walkthrough GIFs now viewable inside the Lab and Projects tabs.",
    ],
  },
  {
    id: "jonesyxyz-01",
    date: "2026-12-06",
    projectSlug: "puregym-omarchy",
    projectLabel: "jonesy.xyz",
    tag: "Redesign",
    title: "Rebuilding jonesy.xyz as the 2012 Xbox 360 Metro Dashboard",
    body: "Swapped the old curved layout for the iconic 2012 Xbox 360 Metro Dashboard: smooth silver-grey studio gradient, lowercase thin panoramic tabs, sharp Xbox green and full-bleed cover tiles, and peeking adjacent tabs.",
    bullets: [
      "Try plugging in an Xbox controller (LB/RB, D-Pad, A/B/X/Y) or using Arrow keys, Q/E, and G for the Guide.",
      "Explore all five tabs and settings to unlock all 100G of dashboard achievements.",
    ],
  },
];
