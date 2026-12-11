import React from "react";
import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useIsInWatchLater, useToggleWatchLater } from "@/lib/watch-later-hooks";
import type { WatchLaterMediaType } from "@/lib/types/watch-later";

/**
 * A stand-in for /api/watch-later with the real route's contract: GET lists the rows, POST upserts,
 * DELETE answers 404 when it deleted nothing. Each request is a message the test delivers by hand,
 * so the test chooses the order in which the server handles it and the browser hears back.
 */
type Method = "GET" | "POST" | "DELETE";
interface Request {
  method: Method;
  title?: string;
  stage: "waiting" | "served";
  fail: boolean;
  status?: number;
  body?: unknown;
  respond: (r: Response) => void;
}

class FakeApi {
  rows = new Set<string>();
  log: string[] = [];
  pending: Request[] = [];
  failNext: Method | null = null;
  /** When false, requests are served and answered as soon as they arrive. */
  hold = false;

  fetch = (_url: string, init?: RequestInit): Promise<Response> => {
    const method = (init?.method ?? "GET") as Method;
    const title = init?.body
      ? (({ mediaId, mediaType }) => `${mediaId}-${mediaType}`)(JSON.parse(String(init.body)))
      : undefined;
    return new Promise((resolve) => {
      const request: Request = {
        method,
        title,
        stage: "waiting",
        fail: this.failNext === method,
        respond: resolve,
      };
      if (request.fail) this.failNext = null;
      this.pending.push(request);
      if (!this.hold) {
        queueMicrotask(() => {
          this.serve(request);
          this.deliver(request);
        });
      }
    });
  };

  /** The server handles the request: reads or writes the rows, and decides the answer. */
  serve(request: Request) {
    request.stage = "served";
    const { method, title } = request;
    if (request.fail) {
      request.status = 500;
      request.body = { error: "boom" };
    } else if (method === "GET") {
      request.status = 200;
      request.body = {
        success: true,
        data: [...this.rows].map((t) => {
          const [mediaId, mediaType] = t.split("-");
          return { mediaId: Number(mediaId), mediaType };
        }),
      };
    } else if (method === "POST") {
      this.rows.add(title!);
      request.status = 200;
      request.body = { success: true };
    } else if (this.rows.delete(title!)) {
      request.status = 200;
      request.body = { success: true };
    } else {
      request.status = 404;
      request.body = { error: "Item not found in watch-later list" };
    }
    this.log.push(`${method}${title ? ` ${title}` : ""} -> ${request.status}`);
  }

  /** The answer reaches the browser. */
  deliver(request: Request) {
    this.pending.splice(this.pending.indexOf(request), 1);
    request.respond(new Response(JSON.stringify(request.body), { status: request.status }));
  }

  /** Serve and deliver everything, oldest first, until the browser stops asking. */
  async drain() {
    for (let i = 0; i < 50; i += 1) {
      await flush();
      const next = this.pending[0];
      if (!next) {
        // An answer may still be on its way into the cache, and from there to the screen.
        await flush();
        if (!this.pending[0]) return;
        continue;
      }
      if (next.stage === "waiting") this.serve(next);
      this.deliver(next);
    }
    throw new Error("requests never stopped");
  }

  /** What the browser sent for writes, in order. */
  get writes() {
    return this.log.filter((l) => !l.startsWith("GET"));
  }
}

const flush = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

let api: FakeApi;

beforeEach(() => {
  api = new FakeApi();
  vi.stubGlobal("fetch", api.fetch);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function mount(titles: Array<[number, WatchLaterMediaType]> = [[603, "movie"]]) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const view = renderHook(
    () => ({
      saved: titles.map(([id, type]) => useIsInWatchLater(id, type)),
      toggle: useToggleWatchLater(),
    }),
    { wrapper }
  );
  return {
    queryClient,
    unmount: view.unmount,
    /** What the buttons on screen show, one entry per title. */
    get shown() {
      return view.result.current.saved;
    },
    /** One click on the button for the title at `index`. Not awaited, like a user clicking. */
    click(index = 0): Promise<boolean> {
      const [id, type] = titles[index];
      let outcome!: Promise<boolean>;
      act(() => {
        outcome = view.result.current.toggle(id, type);
      });
      return outcome;
    },
  };
}

describe("watch-list membership and toggle", () => {
  it("shows a title saved by the server and flips at once when toggled", async () => {
    api.rows.add("603-movie");
    api.hold = true;
    const app = mount();
    // Unknown until the list loads, so no button guesses "not saved" (YAT-58).
    expect(app.shown).toEqual([undefined]);
    await api.drain();
    expect(app.shown).toEqual([true]);

    const click = app.click();
    await flush();
    await flush();
    // The request is still waiting at the server, yet the button already shows the click.
    expect(api.writes).toEqual([]);
    expect(app.shown).toEqual([false]);
    await api.drain();
    await expect(click).resolves.toBe(false);
    expect(api.writes).toEqual(["DELETE 603-movie -> 200"]);
    expect(app.shown).toEqual([false]);
    expect(api.rows.size).toBe(0);
  });

  it("a rapid double click on a saved title removes then re-adds, never DELETEing twice", async () => {
    api.rows.add("603-movie");
    const app = mount();
    await api.drain();

    api.hold = true;
    const first = app.click();
    const second = app.click();
    await flush();
    await flush();
    expect(app.shown).toEqual([true]); // two clicks: back where it started
    await api.drain();

    await expect(first).resolves.toBe(false);
    await expect(second).resolves.toBe(true);
    expect(api.writes).toEqual(["DELETE 603-movie -> 200", "POST 603-movie -> 200"]);
    expect(app.shown).toEqual([true]);
    expect([...api.rows]).toEqual(["603-movie"]);
  });

  it("a rapid double click on an unsaved title adds then removes, in click order", async () => {
    const app = mount();
    await api.drain();

    api.hold = true;
    const first = app.click();
    const second = app.click();
    await api.drain();

    await expect(first).resolves.toBe(true);
    await expect(second).resolves.toBe(false);
    expect(api.writes).toEqual(["POST 603-movie -> 200", "DELETE 603-movie -> 200"]);
    expect(app.shown).toEqual([false]);
    expect(api.rows.size).toBe(0);
  });

  it("holds the second request back until the first has been answered", async () => {
    const app = mount();
    await api.drain();

    api.hold = true;
    void app.click();
    void app.click();
    await flush();
    await flush();
    expect(api.pending.filter((r) => r.method !== "GET")).toHaveLength(1);
    await api.drain();
  });

  it("a click during the refetch keeps the click, and ends matching the database", async () => {
    const app = mount();
    await api.drain();

    api.hold = true;
    const add = app.click();
    await flush();
    // Serve the POST and let the browser hear back: the refetch it starts is now waiting.
    api.serve(api.pending[0]);
    api.deliver(api.pending[0]);
    await flush();
    await flush();
    await add;
    const refetch = api.pending.find((r) => r.method === "GET")!;
    expect(refetch).toBeDefined();
    // The server reads the list now, while the title is saved...
    api.serve(refetch);

    // ...the user removes the title before that answer arrives...
    const remove = app.click();
    await flush();
    await flush();
    expect(app.shown).toEqual([false]);
    // ...and the older answer lands: it must not put the title back on screen.
    if (api.pending.includes(refetch)) api.deliver(refetch);
    await flush();
    expect(app.shown).toEqual([false]);

    await api.drain();
    await remove;
    expect(api.rows.size).toBe(0);
    expect(app.shown).toEqual([false]);
    expect(api.writes).toEqual(["POST 603-movie -> 200", "DELETE 603-movie -> 200"]);
  });

  it("a refetch that starts while a click is in flight cannot wipe the click, even if it reads older rows", async () => {
    const app = mount();
    await api.drain();

    api.hold = true;
    const add = app.click();
    await flush();
    await flush();
    // The window regains focus: a refetch starts, and the server reads the list before the POST lands.
    void app.queryClient.refetchQueries({ queryKey: ["watch-later", "list"] });
    await flush();
    const refetch = api.pending.find((r) => r.method === "GET")!;
    api.serve(refetch);
    api.deliver(refetch);
    await flush();
    await flush();
    expect(api.rows.size).toBe(0);
    expect(app.shown).toEqual([true]);

    await api.drain();
    await add;
    expect(app.shown).toEqual([true]);
    expect([...api.rows]).toEqual(["603-movie"]);
  });

  it("puts a title back when adding it fails, before any refetch, and matches the database after", async () => {
    const app = mount();
    await api.drain();

    api.hold = true;
    api.failNext = "POST";
    const add = app.click();
    await flush();
    await flush();
    expect(app.shown).toEqual([true]);
    api.serve(api.pending[0]);
    api.deliver(api.pending[0]);
    await expect(add).rejects.toThrow();
    await flush();
    // The refetch is still waiting at the server, and the screen is already right.
    expect(api.pending.map((r) => r.method)).toEqual(["GET"]);
    expect(app.shown).toEqual([false]);
    await api.drain();
    expect(app.shown).toEqual([false]);
    expect(api.rows.size).toBe(0);
  });

  it("puts a title back when removing it fails, before any refetch", async () => {
    api.rows.add("603-movie");
    const app = mount();
    await api.drain();

    api.hold = true;
    api.failNext = "DELETE";
    const remove = app.click();
    await flush();
    await flush();
    expect(app.shown).toEqual([false]);
    api.serve(api.pending[0]);
    api.deliver(api.pending[0]);
    await expect(remove).rejects.toThrow();
    await flush();
    expect(api.pending.map((r) => r.method)).toEqual(["GET"]);
    expect(app.shown).toEqual([true]);
    await api.drain();
    expect(app.shown).toEqual([true]);
    expect([...api.rows]).toEqual(["603-movie"]);
  });

  it("a failed add followed by a queued remove still ends unsaved, with no error for the remove", async () => {
    const app = mount();
    await api.drain();

    api.failNext = "POST";
    api.hold = true;
    const add = app.click();
    const remove = app.click();
    const addOutcome = add.then(
      () => "ok",
      () => "failed"
    );
    await api.drain();

    expect(await addOutcome).toBe("failed");
    await expect(remove).resolves.toBe(false); // DELETE got 404: the row is gone, as asked
    expect(app.shown).toEqual([false]);
    expect(api.rows.size).toBe(0);
  });

  it("removing a title that another device already removed is not an error", async () => {
    api.rows.add("603-movie");
    const app = mount();
    await api.drain();

    api.rows.delete("603-movie"); // the cache is now stale
    await expect(app.click()).resolves.toBe(false);
    await api.drain();
    expect(app.shown).toEqual([false]);
  });

  it("toggling one title does not move another", async () => {
    api.rows.add("1396-tv");
    const app = mount([
      [603, "movie"],
      [1396, "tv"],
    ]);
    await api.drain();
    expect(app.shown).toEqual([false, true]);

    await app.click(0);
    await api.drain();
    expect(app.shown).toEqual([true, true]);
    expect([...api.rows].sort()).toEqual(["1396-tv", "603-movie"]);

    await app.click(1);
    await api.drain();
    expect(app.shown).toEqual([true, false]);
  });

  it("every order of clicks, server steps and refetch answers ends with the screen matching the database", async () => {
    // The same space the TLA+ model walks, sampled: each step is a click, the server handling a
    // request, or an answer reaching the browser. Seeded, so a failure replays.
    for (let seed = 1; seed <= 100; seed += 1) {
      let state = seed;
      const random = () => {
        state = (state * 1664525 + 1013904223) % 4294967296;
        return state / 4294967296;
      };
      const rows = random() < 0.5 ? ["603-movie"] : [];
      const run = new FakeApi();
      rows.forEach((r) => run.rows.add(r));
      run.hold = true;
      vi.stubGlobal("fetch", run.fetch);
      const app = mount();
      const trace: string[] = [];
      let clicks = 0;
      let injectedFailure = false;
      const outcomes: Promise<unknown>[] = [];

      for (let step = 0; step < 40; step += 1) {
        const choices: Array<() => void> = [];
        if (clicks < 5 && run.log.some((l) => l.startsWith("GET"))) {
          choices.push(() => {
            clicks += 1;
            trace.push("click");
            outcomes.push(app.click().catch(() => "failed"));
          });
        }
        for (const request of run.pending) {
          choices.push(() => {
            if (request.stage === "waiting") {
              if (random() < 0.15 && request.method !== "GET") {
                request.fail = true;
                injectedFailure = true;
              }
              trace.push(`serve ${request.method}`);
              run.serve(request);
            } else {
              trace.push(`answer ${request.method}`);
              run.deliver(request);
            }
          });
        }
        if (choices.length === 0) {
          if (clicks >= 5) break;
          await flush();
          continue;
        }
        choices[Math.floor(random() * choices.length)]();
        await flush();
      }
      await run.drain();
      await Promise.all(outcomes);
      await run.drain();

      expect(app.shown, `seed ${seed}: ${trace.join(", ")}`).toEqual([run.rows.has("603-movie")]);
      if (!injectedFailure) {
        // Every DELETE the browser sends finds its row: no click asks for a change that already happened.
        expect(
          run.log.filter((l) => l.startsWith("DELETE") && l.endsWith("404")),
          `seed ${seed}: ${trace.join(", ")}`
        ).toEqual([]);
      }
      app.unmount();
    }
  }, 60_000);
});
