import test from "node:test";
import assert from "node:assert/strict";
import { fetchBmoStatus, normalizeBmoStatus } from "../functions/api/bmo-status.ts";

test("normalizeBmoStatus maps an online bot payload cleanly", () => {
  const result = normalizeBmoStatus(
    {
      bot_name: "BMO",
      bot_online: true,
      standby: false,
      lavalink_online: true,
      guild_count: 4,
      active_streams: 2,
      uptime: "3h 12m",
    },
    "2026-12-04T21:00:00.000Z",
  );

  assert.deepEqual(result, {
    state: "online",
    botName: "BMO",
    lavalinkOnline: true,
    guildCount: 4,
    activeStreams: 2,
    uptime: "3h 12m",
    checkedAt: "2026-12-04T21:00:00.000Z",
  });
});

test("normalizeBmoStatus maps standby payload when Discord token is not loaded", () => {
  const result = normalizeBmoStatus(
    {
      bot_name: "BMO",
      bot_online: false,
      standby: true,
      lavalink_online: true,
      guild_count: 0,
      active_streams: 0,
      uptime: "12m",
    },
    "2026-12-04T21:00:00.000Z",
  );

  assert.equal(result.state, "standby");
  assert.equal(result.lavalinkOnline, true);
  assert.equal(result.uptime, "12m");
});

test("fetchBmoStatus degrades gracefully to offline on non-200 HTTP response", async () => {
  const mockFetch = async () => new Response("Bad Gateway", { status: 502 });
  const result = await fetchBmoStatus(mockFetch, 1000);

  assert.equal(result.state, "offline");
  assert.equal(result.lavalinkOnline, false);
  assert.equal(result.guildCount, 0);
});

test("fetchBmoStatus degrades gracefully to offline on network failure or timeout", async () => {
  const mockFetch = async () => {
    throw new Error("ECONNREFUSED");
  };
  const result = await fetchBmoStatus(mockFetch, 500);

  assert.equal(result.state, "offline");
  assert.equal(result.botName, "BMO");
});
