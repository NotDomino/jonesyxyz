export interface BmoStatusPayload {
  state: "online" | "standby" | "offline";
  botName: string;
  lavalinkOnline: boolean;
  guildCount: number;
  activeStreams: number;
  uptime: string | null;
  checkedAt: string;
}

const UPSTREAM_URL = "https://bmo.jonesy.xyz/api/status";
const TIMEOUT_MS = 3000;

export function normalizeBmoStatus(
  raw: Record<string, unknown> | null,
  checkedAt = new Date().toISOString(),
): BmoStatusPayload {
  if (!raw || typeof raw !== "object") {
    return {
      state: "offline",
      botName: "BMO",
      lavalinkOnline: false,
      guildCount: 0,
      activeStreams: 0,
      uptime: null,
      checkedAt,
    };
  }

  const botOnline = Boolean(raw.bot_online);
  const standby = Boolean(raw.standby);
  const state: BmoStatusPayload["state"] = botOnline
    ? "online"
    : standby
      ? "standby"
      : "offline";

  return {
    state,
    botName: typeof raw.bot_name === "string" && raw.bot_name.trim() ? raw.bot_name : "BMO",
    lavalinkOnline: Boolean(raw.lavalink_online),
    guildCount:
      typeof raw.guild_count === "number" && Number.isFinite(raw.guild_count)
        ? Math.max(0, Math.floor(raw.guild_count))
        : 0,
    activeStreams:
      typeof raw.active_streams === "number" && Number.isFinite(raw.active_streams)
        ? Math.max(0, Math.floor(raw.active_streams))
        : 0,
    uptime: typeof raw.uptime === "string" && raw.uptime.trim() ? raw.uptime : null,
    checkedAt,
  };
}

export async function fetchBmoStatus(
  fetchImpl: typeof fetch = fetch,
  timeoutMs = TIMEOUT_MS,
): Promise<BmoStatusPayload> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(UPSTREAM_URL, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "User-Agent": "jonesy.xyz-status-proxy/1.0",
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      return normalizeBmoStatus(null);
    }

    const json = (await response.json()) as Record<string, unknown>;
    return normalizeBmoStatus(json);
  } catch {
    return normalizeBmoStatus(null);
  } finally {
    clearTimeout(timer);
  }
}

export const onRequestGet: PagesFunction = async () => {
  const payload = await fetchBmoStatus();
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=30, s-maxage=30",
      "X-Content-Type-Options": "nosniff",
    },
  });
};
