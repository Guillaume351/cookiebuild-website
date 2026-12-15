import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchMobileServerStatus, withFreshModes } from "../server/services/mobile-status";
import { recentStatus, type ServerStatus } from "../utils/status-freshness";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.doUnmock("../db/client");
});

describe("public Minecraft status", () => {
  it("checks Java and Bedrock independently", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (url.includes("/java/")) {
        return {
          online: true,
          players: { online: 0, max: 100 },
          version: { name_clean: "1.21" },
          motd: { clean: "Cookie Build" },
        };
      }
      return {
        online: false,
        players: { online: 0, max: 100 },
      };
    });
    vi.stubGlobal("$fetch", fetchMock);

    const status = await fetchMobileServerStatus();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    for (const call of fetchMock.mock.calls) {
      expect(call).toEqual([expect.any(String), { timeout: 3_000, retry: 0 }]);
    }
    expect(status.online).toBe(true);
    expect(status.java).toMatchObject({ online: true, reachable: true, players: 0 });
    expect(status.bedrock).toMatchObject({ online: false, reachable: true, players: 0 });
  });

  it("does not describe a failed external check as a confirmed outage", async () => {
    vi.stubGlobal("$fetch", vi.fn().mockRejectedValue(new Error("probe unavailable")));

    const status = await fetchMobileServerStatus();

    expect(status.online).toBe(false);
    expect(status.java).toMatchObject({ online: false, reachable: false });
    expect(status.bedrock).toMatchObject({ online: false, reachable: false });
  });

  it.each([
    null, {}, { online: "false" }, { online: true }, { online: true, players: { online: null } },
    { online: true, players: { online: -1 } }, { online: true, players: { online: 3.2 } },
  ])("does not turn a malformed reading into an empty server (%j)", async (result) => {
    vi.stubGlobal("$fetch", vi.fn().mockResolvedValue(result));
    const status = await fetchMobileServerStatus();
    expect(status.java.reachable).toBe(false);
    expect(status.bedrock.reachable).toBe(false);
  });

  it("uses only the count of an online edition", async () => {
    vi.stubGlobal("$fetch", vi.fn(async (url: string) => url.includes("/java/")
      ? { online: false, players: { online: 20 } } : { online: true, players: { online: 2 } }));
    const status = await fetchMobileServerStatus();
    expect(status.java).toMatchObject({ online: false, reachable: true, players: 0 });
    expect(status.bedrock).toMatchObject({ online: true, reachable: true, players: 2 });
  });
});

describe("visible player counts", () => {
  const now = Date.parse("2026-12-15T12:52:00Z");
  const edition = { online: true, reachable: true, version: null, players: 3 };
  const snapshot: ServerStatus = {
    checkedAt: new Date(now).toISOString(), online: true, players: 3,
    java: edition, bedrock: { ...edition, players: 1 },
  };
  it("matches the mobile age limit and tolerates a small clock difference", () => {
    expect(recentStatus(snapshot, now - 30_001)).toBe(false);
    expect(recentStatus(snapshot, now - 30_000)).toBe(true);
    expect(recentStatus(snapshot, now + 89_999)).toBe(true);
    expect(recentStatus(snapshot, now + 90_000)).toBe(false);
    expect(recentStatus(snapshot, now + 27 * 60_000)).toBe(false);
  });
  it("rejects malformed or contradictory results", () => {
    expect(recentStatus(null, now)).toBe(false);
    for (const part of [
      { checkedAt: "invalid" }, { checkedAt: null }, { java: null }, { bedrock: undefined },
      { online: false }, { players: 4 }, { java: { ...edition, reachable: false } },
      { java: { ...edition, players: -1 } }, { java: { ...edition, players: 2.7 } },
    ]) expect(recentStatus({ ...snapshot, ...part } as ServerStatus, now)).toBe(false);
  });
  it("retains a real zero or a failed check with distinct reachability flags", () => {
    for (const reachable of [true, false]) {
      const empty = { ...edition, players: 0, online: reachable, reachable };
      expect(recentStatus({ ...snapshot, online: reachable, players: 0, java: empty, bedrock: empty }, now)).toBe(true);
    }
  });
});

describe("public status endpoints", () => {
  it("expires mode counts separately even during a network cache hit", () => {
    const checkedAt = "2026-12-15T12:52:00.000Z";
    const now = Date.parse(checkedAt);
    const edition = { online: true, reachable: true, players: 2, maximumPlayers: 40, version: null, motd: null };
    const network = { checkedAt, online: true, java: edition, bedrock: edition };
    const sample = { ...network, modes: [{ id: "pitchout", playing: 2 }], updatedAt: new Date(now - 89_000).toISOString() };
    expect(withFreshModes(sample, now + 999)).toEqual(sample);
    expect(withFreshModes(sample, now + 1000)).toEqual(network);
    expect(withFreshModes(sample, now + 20_000)).toEqual(network);
    expect(withFreshModes({ ...sample, updatedAt: "invalid" }, now)).toEqual(network);
    expect(withFreshModes({ ...sample, updatedAt: new Date(now + 1).toISOString() }, now)).toEqual(network);
    expect(sample.modes).toHaveLength(1);
  });

  it("does not hold the edition probes open or queue more queries when the pool stalls", async () => {
    vi.useFakeTimers();
    const now = Date.now();
    let resume!: () => void;
    const blocked = new Promise<never[]>((resolve) => { resume = () => resolve([]); });
    const transaction = vi.fn().mockReturnValueOnce(blocked).mockResolvedValue([
      { observed_ms: now - 2_000, games: [{ name: "Pitchout", players: 1 }] },
      { observed_ms: now - 5_000, games: [{ name: "Pitchout", players: 2 }] },
    ]);
    vi.doMock("../db/client", () => ({ default: { transaction } }));
    vi.stubGlobal("$fetch", vi.fn().mockResolvedValue({ online: true, players: { online: 2 } }));
    const pending = fetchMobileServerStatus();
    await vi.dynamicImportSettled();
    expect(transaction).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(1_200);
    const status = await pending;
    expect(status.java.players).toBe(2);
    expect(status.bedrock.reachable).toBe(true);
    expect(status).not.toHaveProperty("modes");
    expect(await fetchMobileServerStatus()).not.toHaveProperty("updatedAt");
    expect(transaction).toHaveBeenCalledOnce();
    resume();
    await vi.advanceTimersByTimeAsync(1);
    const recovered = await fetchMobileServerStatus();
    expect(recovered.modes).toEqual([{ id: "pitchout", playing: 3 }]);
    expect(recovered.updatedAt).toBe(new Date(now - 5_000).toISOString());
    expect(transaction).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("uses one server cache with blocking renewal and keeps both formats compatible", async () => {
    const stamp = new Date().toISOString();
    const snapshot = {
      checkedAt: stamp, updatedAt: stamp, online: true,
      java: { online: true, reachable: true, players: 2 },
      bedrock: { online: true, reachable: true, players: 3 },
      modes: [{ id: "pitchout", playing: 2 }],
    };
    const cached = vi.fn(async () => snapshot);
    const defineCache = vi.fn(() => cached);
    const header = vi.fn();
    vi.stubGlobal("defineCachedFunction", defineCache);
    vi.stubGlobal("defineEventHandler", (handler: unknown) => handler);
    vi.stubGlobal("setHeader", header);
    const mobile = (await import("../server/api/mobile/v1/status.get")).default;
    const web = (await import("../server/api/server-status.get")).default;
    const event = {} as Parameters<typeof mobile>[0];
    expect(await mobile(event)).toEqual({ data: snapshot });
    expect(await web(event)).toEqual({ ...snapshot, players: 3 });
    expect(defineCache).toHaveBeenCalledOnce();
    expect(defineCache).toHaveBeenCalledWith(fetchMobileServerStatus, expect.objectContaining({ swr: false, maxAge: 30 }));
    expect(cached.mock.calls).toEqual([[], []]);
    expect(header.mock.calls).toEqual([[event, "Cache-Control", "no-store"], [event, "Cache-Control", "no-store"]]);
  });
});
