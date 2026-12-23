// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "@/proxy";

const call = (origin: string, method = "GET") =>
  proxy(
    new NextRequest("https://queue-hub-tau.vercel.app/api/watch-later", {
      method,
      headers: { origin },
    })
  );

describe("proxy CORS", () => {
  it.each(["GET", "OPTIONS"])("allows the live app's own origin on %s", (method) => {
    const origin = "https://queue-hub-tau.vercel.app";
    const { headers } = call(origin, method);
    expect(headers.get("Access-Control-Allow-Origin")).toBe(origin);
    expect(headers.get("Access-Control-Allow-Credentials")).toBe("true");
  });

  // Anyone can deploy to *.vercel.app, so the suffix says nothing about who owns the site.
  it.each(["GET", "OPTIONS"])("gives another vercel.app site no access on %s", (method) => {
    const { headers } = call("https://someone-else.vercel.app", method);
    expect(headers.get("Access-Control-Allow-Origin")).toBeNull();
    expect(headers.get("Access-Control-Allow-Credentials")).toBeNull();
  });
});
