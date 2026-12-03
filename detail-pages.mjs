// Journey: demo sign-in, then open 4 detail pages, count requests, screenshot. PHASE=before|after
const phase = process.env.PHASE ?? "before";
const pages = [
  ["movie-550", "/movie/550", "h1"],
  ["tv-1396", "/tv/1396", "h1"],
  ["movie-unknown", "/movie/999999999", null],
  ["tv-unknown", "/tv/999999999", null],
];
export default async function journey({ page, snap }) {
  await page.goto("/home");
  await page.waitForLoadState("networkidle").catch(() => {});
  const demo = page.getByRole("button", { name: "Try the demo" });
  if (page.url().includes("/sign-in")) {
    await page.waitForFunction(() => {
      const b = [...document.querySelectorAll("button")].find((x) => x.textContent?.includes("Try the demo"));
      return b && !b.disabled;
    }, null, { timeout: 60_000 });
    await demo.click();
    await page.waitForURL("**/home", { timeout: 90_000 });
  }
  const summary = {};
  for (const [name, path, ready] of pages) {
    const reqs = [];
    const onReq = (r) => {
      const u = new URL(r.url());
      if (u.pathname.startsWith("/api/") && !u.pathname.startsWith("/api/auth"))
        reqs.push(`${r.method()} ${u.pathname}${u.search}`);
    };
    page.on("request", onReq);
    const t0 = Date.now();
    await page.goto(path);
    if (ready) await page.locator(ready).first().waitFor({ timeout: 60_000 });
    else await page.getByText(/error|not found/i).first().waitFor({ timeout: 40_000 });
    const settledMs = Date.now() - t0;
    await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
    await page.waitForTimeout(1500);
    page.off("request", onReq);
    await snap(`${phase}-${name}`);
    summary[name] = {
      settledMs,
      count: reqs.length,
      reqs,
      text: (await page.locator("body").innerText()).slice(0, 700),
    };
  }
  console.log("SUMMARY " + JSON.stringify(summary, null, 2));
}
