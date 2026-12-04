import { useCallback, useEffect, useState } from "react";
import type { BmoStatusResponse } from "../types";

const REFRESH_MS = 60_000;

export function useBmoStatus() {
  const [status, setStatus] = useState<BmoStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/bmo-status", {
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as BmoStatusResponse;
      setStatus(data);
    } catch {
      setStatus({
        state: "offline",
        botName: "BMO",
        lavalinkOnline: false,
        guildCount: 0,
        activeStreams: 0,
        uptime: null,
        checkedAt: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refresh();
      }
    }, REFRESH_MS);
    return () => window.clearInterval(interval);
  }, [refresh]);

  return { status, loading, refresh };
}
