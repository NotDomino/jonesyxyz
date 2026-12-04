import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function devBmoStatusPlugin(): Plugin {
  return {
    name: "dev-bmo-status",
    configureServer(server) {
      server.middlewares.use("/api/bmo-status", async (_req, res) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 2500);
        try {
          const upstream = await fetch("https://bmo.jonesy.xyz/api/status", {
            signal: controller.signal,
            headers: { Accept: "application/json" },
          });
          if (!upstream.ok) {
            throw new Error(`HTTP ${upstream.status}`);
          }
          const data = (await upstream.json()) as Record<string, unknown>;
          const botOnline = Boolean(data.bot_online);
          const standby = Boolean(data.standby);
          const state = botOnline ? "online" : standby ? "standby" : "offline";
          res.setHeader("Content-Type", "application/json");
          res.setHeader("Cache-Control", "no-store");
          res.end(
            JSON.stringify({
              state,
              botName: typeof data.bot_name === "string" ? data.bot_name : "BMO",
              lavalinkOnline: Boolean(data.lavalink_online),
              guildCount: typeof data.guild_count === "number" ? data.guild_count : 0,
              activeStreams: typeof data.active_streams === "number" ? data.active_streams : 0,
              uptime: typeof data.uptime === "string" ? data.uptime : null,
              checkedAt: new Date().toISOString(),
            }),
          );
        } catch {
          res.setHeader("Content-Type", "application/json");
          res.setHeader("Cache-Control", "no-store");
          res.end(
            JSON.stringify({
              state: "offline",
              botName: "BMO",
              lavalinkOnline: false,
              guildCount: 0,
              activeStreams: 0,
              uptime: null,
              checkedAt: new Date().toISOString(),
            }),
          );
        } finally {
          clearTimeout(timer);
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devBmoStatusPlugin()],
  build: {
    target: "esnext",
  },
});
