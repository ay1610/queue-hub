// Journey: a movie id TMDB does not know. Counts the 404 calls and screenshots the page at 3s and 12s.
export default async function journey({ page, snap, user }) {
  const notFound = [];
  page.on("response", (r) => {
    if (r.url().includes("/api/tmdb/movie/999999999") && r.status() === 404) {
      notFound.push(new URL(r.url()).pathname + new URL(r.url()).search);
    }
  });
  await page.goto("/movie/999999999");
  await page.waitForTimeout(3000);
  await snap(`${user}-unknown-movie-3s`);
  await page.waitForTimeout(9000);
  await snap(`${user}-unknown-movie-12s`);
  console.log("404 responses for the unknown movie:", notFound.length);
  console.log("body text at 12s:", (await page.locator("body").innerText()).split("\n").slice(0, 8).join(" | "));
}
