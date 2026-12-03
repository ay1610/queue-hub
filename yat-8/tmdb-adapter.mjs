// Journey: pages that read TMDB through the adapter render with real data.
export default async function journey({ page, snap, user }) {
  const direct = [];
  const proxied = [];
  const failed = [];
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(String(e)));
  page.on("request", (r) => {
    const u = r.url();
    if (u.includes("api.themoviedb.org")) direct.push(u);
    if (u.includes("/api/tmdb/")) proxied.push(new URL(u).pathname);
  });
  page.on("response", (r) => {
    if (r.url().includes("/api/tmdb/") && r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
  });
  const settle = async () => {
    await page.waitForLoadState("networkidle").catch(() => {});
    await page.waitForTimeout(1500);
  };

  await page.goto("/home");
  await settle();
  await page.getByRole("heading", { name: "Trending Movies" }).first().waitFor();
  await snap(`${user}-home`);

  await page.goto("/trending/movies");
  await settle();
  await page.locator("img").nth(3).waitFor();
  await snap(`${user}-trending-movies`);

  await page.goto("/trending/tv-server");
  await settle();
  await page.locator("img").nth(3).waitFor();
  await snap(`${user}-trending-tv`);

  await page.goto("/movie/550");
  await settle();
  await page.getByRole("heading", { name: /Fight Club/ }).first().waitFor();
  await snap(`${user}-movie-550`);

  await page.goto("/tv/1399");
  await settle();
  await page.getByRole("heading", { name: /Game of Thrones/ }).first().waitFor();
  await snap(`${user}-tv-1399`);

  await page.goto("/search?query=fight%20club");
  await settle();
  await page.getByText(/Found \d+ results/).waitFor();
  await snap(`${user}-search`);

  await page.goto("/movie/999999999");
  await settle();
  await snap(`${user}-movie-unknown`);

  console.log("direct api.themoviedb.org calls from browser:", direct.length);
  console.log("proxied calls:", proxied.length, [...new Set(proxied)].slice(0, 30));
  console.log("proxied 4xx/5xx:", failed);
  console.log("page errors:", pageErrors);
  if (direct.length) throw new Error("browser called TMDB directly");
  if (pageErrors.length) throw new Error("page errors");
}
