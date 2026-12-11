import { beforeEach, describe, expect, it, vi } from "vitest";

const { queryRaw } = vi.hoisted(() => ({ queryRaw: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ default: { $queryRaw: queryRaw } }));

import { API_LIMITS, clientIp, limitByIp } from "@/lib/api-rate-limit";

const request = (headers: Record<string, string> = {}) =>
  new Request("http://localhost/api/tmdb/movie/550", { headers });

// The SQL window itself is proven against a real Postgres in the verify journey; these cover
// what the routes see: pass, 429 with Retry-After, and fail-open.
describe("limitByIp", () => {
  beforeEach(() => {
    queryRaw.mockReset();
  });

  it("lets a request through while the window count is within the limit", async () => {
    queryRaw.mockResolvedValue([{ count: API_LIMITS.tmdb.max, lastRequest: BigInt(Date.now()) }]);
    expect(await limitByIp(request(), "tmdb")).toBeNull();
  });

  it("answers 429 with the seconds left in the window once over the limit", async () => {
    const windowStart = Date.now() - 45_000;
    queryRaw.mockResolvedValue([{ count: API_LIMITS.tmdb.max + 1, lastRequest: BigInt(windowStart) }]);
    const res = await limitByIp(request(), "tmdb");
    expect(res?.status).toBe(429);
    expect(Number(res?.headers.get("Retry-After"))).toBeGreaterThanOrEqual(14);
    expect(Number(res?.headers.get("Retry-After"))).toBeLessThanOrEqual(16);
    expect(await res?.json()).toMatchObject({ code: "RATE_LIMITED" });
  });

  it("keys the window by bucket and client IP", async () => {
    queryRaw.mockResolvedValue([{ count: 1, lastRequest: BigInt(Date.now()) }]);
    await limitByIp(request({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }), "enrichment");
    const values = queryRaw.mock.calls[0].slice(1);
    expect(values).toContain("api:enrichment:203.0.113.7");
  });

  it("lets the request through when the database check fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    queryRaw.mockImplementation(() => Promise.reject(new Error("db down")));
    expect(await limitByIp(request(), "tmdb")).toBeNull();
  });
});

describe("clientIp", () => {
  it("takes the first x-forwarded-for entry, then x-real-ip, then 'unknown'", () => {
    expect(clientIp(request({ "x-forwarded-for": " 198.51.100.2 , 10.0.0.1" }))).toBe("198.51.100.2");
    expect(clientIp(request({ "x-real-ip": "198.51.100.3" }))).toBe("198.51.100.3");
    expect(clientIp(request())).toBe("unknown");
  });
});
