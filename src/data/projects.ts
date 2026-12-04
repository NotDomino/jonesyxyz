import type { ProjectItem } from "../types";

export const PROJECTS: ProjectItem[] = [
  {
    slug: "the-cube",
    title: "The Cube",
    tagline: "Co-op 3D physics game-show prototype built in Godot 4.7",
    category: "game",
    categoryLabel: "Game Prototype",
    status: "In Active Dev",
    statusTone: "active",
    year: "2026",
    gamerscore: 30,
    artKey: "the-cube",
    summary:
      "A 1-to-6 player co-op physics game-show prototype where kidnapped contestants navigate a shifting steel cube of dark soundstage traps, wild themed rooms, limb loss, soul orbs, and a yapping Game Master backed by a live studio audience.",
    highlights: [
      "Built in Godot 4.7 with GDScript, Jolt 3D physics, and procedural room generation.",
      "Includes office intake lobby, bulkhead doors, crushing ceilings, zero-G chambers, lava living rooms, water tanks, and shotgun turrets.",
      "Custom Game Master and audience director system paired with procedural audio and a bean customiser.",
    ],
    stack: ["Godot 4.7", "GDScript", "Jolt 3D", "Procedural Gen", "Audio Director"],
    media: [
      {
        type: "art",
        artKey: "the-cube",
        alt: "The Cube cover art depicting a shifting steel cube chamber under studio spotlights",
        caption: "Working title prototype: dark industrial chambers meet chaotic game-show television.",
      },
    ],
    links: [],
  },
  {
    slug: "bmo",
    title: "BMO",
    tagline: "Personal Discord music bot and live web deck at bmo.jonesy.xyz",
    category: "bot",
    categoryLabel: "Discord Bot & Web Deck",
    status: "Live Service",
    statusTone: "live",
    year: "2026",
    gamerscore: 25,
    artKey: "bmo",
    hasLiveBmoStatus: true,
    summary:
      "A custom Discord music and utility bot with its own branded OAuth2 web deck. Sign in with Discord to control playback, search tracks, manage per-server queues, adjust volume and loop modes, and watch live progress in real time.",
    highlights: [
      "Independent per-server voice queues and slash commands powered by discord.py, Wavelink, and Lavalink v4.",
      "Branded BMO web deck at bmo.jonesy.xyz with Discord OAuth2 sign-in and live deck controls.",
      "Automated release pipeline with self-checks, rollback protection, and Cloudflare Tunnel ingress.",
    ],
    stack: ["Python", "discord.py", "Wavelink", "Lavalink v4", "aiohttp", "Cloudflare Tunnel"],
    media: [
      {
        type: "art",
        artKey: "bmo",
        alt: "BMO Discord bot and live audio deck artwork",
        caption: "BMO web deck and voice engine hosted at bmo.jonesy.xyz.",
      },
    ],
    links: [
      {
        label: "Open bmo.jonesy.xyz",
        href: "https://bmo.jonesy.xyz",
        primary: true,
      },
    ],
  },
  {
    slug: "wikiedge",
    title: "WikiEdge",
    tagline: "Private, 100% offline AI for Android with cited local encyclopedias",
    category: "app",
    categoryLabel: "Android App",
    status: "Open Source",
    statusTone: "shipped",
    year: "2026",
    gamerscore: 20,
    artKey: "wikiedge",
    coverImage: "/media/wikiedge/screen-chat-answer.png",
    summary:
      "An offline-by-default Android AI assistant that searches your own local wiki libraries in airplane mode, compares sources on-device, gives concise cited answers, and opens the original article in one tap with zero background network traffic.",
    highlights: [
      "Runs both local LLM inference and encyclopedia RAG search completely offline on Android.",
      "Tap any citation to inspect the original offline wiki article inside the built-in Article Reader.",
      "Features a custom interactive ASCII water canvas with finger-wake ripples across a 3-pane History, Chat, and Vault flow.",
    ],
    stack: ["Android", "Kotlin", "On-Device AI", "Offline RAG", "Local ZIM/Wiki"],
    media: [
      {
        type: "image",
        src: "/media/wikiedge/demo-chat-rag.gif",
        alt: "WikiEdge offline RAG chat and 1-tap article reader recorded in airplane mode",
        caption: "Recorded in Airplane Mode: local WikiMed search, cited answer, and built-in Article Reader.",
      },
      {
        type: "image",
        src: "/media/wikiedge/demo-water-navigation.gif",
        alt: "WikiEdge interactive ASCII water finger wakes and 3-pane navigation",
        caption: "Interactive ASCII water background with live finger-wake ripples across History, Chat, and Vault.",
      },
      {
        type: "image",
        src: "/media/wikiedge/screen-chat-answer.png",
        alt: "WikiEdge cited offline answer screen",
        caption: "Clean cited answer view with source pills and zero cloud dependencies.",
      },
      {
        type: "image",
        src: "/media/wikiedge/screen-article-reader.png",
        alt: "WikiEdge built-in offline article reader",
        caption: "Built-in offline Article Reader for verifying every citation directly.",
      },
    ],
    links: [
      {
        label: "View on GitHub",
        href: "https://github.com/NotDomino/wikiedge",
        primary: true,
      },
    ],
  },
  {
    slug: "puregym-omarchy",
    title: "PureGym Occupancy + Omarchy Widget",
    tagline: "Live gym occupancy poller paired with a native desktop bar plugin",
    category: "tool",
    categoryLabel: "Linux Desktop Tool",
    status: "Daily Driver",
    statusTone: "daily",
    year: "2026",
    gamerscore: 15,
    artKey: "puregym",
    summary:
      "A lightweight background poller that samples PureGym attendance every five minutes into a rolling JSONL history, paired with a custom QML/Quickshell plugin that puts live gym busyness and hourly trends straight onto the desktop top bar.",
    highlights: [
      "Systemd user timer polls live attendance every 5 minutes and appends clean historical snapshots.",
      "Custom Omarchy shell plugin written in QML showing live headcount, busyness curve, and quick dropdown panel.",
      "Zero cloud databases: synced directly across machines as plain files.",
    ],
    stack: ["Python", "QML", "Quickshell", "Omarchy", "systemd"],
    media: [
      {
        type: "art",
        artKey: "puregym",
        alt: "PureGym Occupancy bar widget and hourly graph cover artwork",
        caption: "Desktop top-bar occupancy indicator and expandable hourly trend panel.",
      },
    ],
    links: [],
  },
  {
    slug: "jones-digital-services",
    title: "Jones Digital Services",
    tagline: "Fast, conversion-focused websites and custom web builds for local businesses",
    category: "web",
    categoryLabel: "Web & Client Work",
    status: "Client Studio",
    statusTone: "shipped",
    year: "2026",
    gamerscore: 10,
    artKey: "jds",
    summary:
      "Web design and engineering work focused on local trades and service businesses: fast-loading modern React and Next.js sites, clean mobile-first pricing and booking flows, and tailored interactive demos.",
    highlights: [
      "Built modern service sites and interactive concept demos using Next.js, React, TypeScript, and Tailwind CSS.",
      "Focused on crisp mobile usability, fast Core Web Vitals, and straightforward quote journeys.",
      "Automated internal tooling for generating, auditing, and shipping clean site previews.",
    ],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Cloudflare"],
    media: [
      {
        type: "art",
        artKey: "jds",
        alt: "Jones Digital Services web engineering cover artwork",
        caption: "Modern web builds and conversion-focused client sites.",
      },
    ],
    links: [],
  },
];
