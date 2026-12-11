import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { enrichTitles, limitByIp } = vi.hoisted(() => ({ enrichTitles: vi.fn(), limitByIp: vi.fn() }));

vi.mock("@/lib/title-enrichment/enrich", () => ({ enrichTitles }));
vi.mock("@/lib/api-rate-limit", () => ({ limitByIp }));

const post = async (body: unknown) => {
  const { POST } = await import("@/app/api/title-enrichment/route");
  return POST(
    new NextRequest("http://localhost/api/title-enrichment", {
      method: "POST",
      body: JSON.stringify(body),
    })
  );
};

// The route holds only public facts (IMDb runtime and rating), and a shared Title link must
// render for a visitor with no session, so it takes no session at all.
describe("POST /api/title-enrichment", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    limitByIp.mockResolvedValue(null);
    enrichTitles.mockResolvedValue({
      "movie:550": { imdbId: "tt0137523", runtimeMinutes: 139, rating: null },
    });
  });

  it("answers the limiter's 429 without enriching once the caller is over the limit", async () => {
    limitByIp.mockResolvedValue(new Response(null, { status: 429 }));
    const res = await post({ titles: [{ id: 550, mediaType: "movie" }] });
    expect(res.status).toBe(429);
    expect(limitByIp).toHaveBeenCalledWith(expect.anything(), "enrichment");
    expect(enrichTitles).not.toHaveBeenCalled();
  });

  it("enriches a Title for a signed-out request", async () => {
    const res = await post({ titles: [{ id: 550, mediaType: "movie" }] });
    expect(res.status).toBe(200);
    expect((await res.json()).data["movie:550"].runtimeMinutes).toBe(139);
  });

  it("rejects a malformed body with 400", async () => {
    const res = await post({ titles: [{ id: -1, mediaType: "movie" }] });
    expect(res.status).toBe(400);
    expect(enrichTitles).not.toHaveBeenCalled();
  });
});
