#!/usr/bin/env node
// Drives the running app in Chromium: drive.sh <journey>. Exits non-zero when a journey fails.
const { chromium } = require("playwright");
const { execFileSync } = require("node:child_process");
const { mkdirSync } = require("node:fs");
const assert = require("node:assert/strict");

const url = process.env.VERIFY_URL;
const sql = (query) =>
  execFileSync(process.env.PSQL, [process.env.DATABASE_URL, "-Atc", query], {
    encoding: "utf8",
  }).trim();
const savedTitles = (userId) =>
  sql(
    `select "mediaType" || '/' || "mediaId" from "WatchLater" where "userId" = '${userId}' order by 1`
  )
    .split("\n")
    .filter(Boolean);
const sessionUser = (page) =>
  page.evaluate(async () => (await (await fetch("/api/auth/get-session")).json())?.user);

async function tryDemo(page) {
  await page.goto(url);
  await page.getByRole("button", { name: "Try the demo" }).click();
  await page.waitForURL("**/home");
  const user = await sessionUser(page);
  assert.equal(user.isAnonymous, true);
  return user;
}

const journeys = {
  // A visitor becomes a Guest with a seeded watch list and House account Recommendations.
  async "try-demo"(page, shot) {
    await page.goto(url);
    await shot("front-door");
    const guest = await tryDemo(page);
    assert.equal(savedTitles(guest.id).length, 5);
    assert.equal(
      sql(`select count(*) from "Recommendation" where "toUserId" = '${guest.id}'`),
      "3"
    );
    await page.goto(`${url}/watch-list`);
    await page.getByText("5 Titles", { exact: true }).waitFor();
    await page.getByText("3 received", { exact: true }).waitFor();
    await shot("watch-list");
  },

  // A Guest signs up, and their lists move to the new Member.
  async "sign-up"(page, shot) {
    const guest = await tryDemo(page);
    const before = savedTitles(guest.id);
    await page.goto(`${url}/sign-up`);
    await page.getByLabel("Name", { exact: true }).fill("Verify Member");
    await page.getByLabel("Email").fill(`verify-${Date.now()}@example.com`);
    await page.getByLabel("Password", { exact: true }).fill("verify-pass-1");
    await page.getByLabel("Confirm password").fill("verify-pass-1");
    await shot("form");
    await page.getByRole("button", { name: "Create account" }).click();
    await page.waitForURL("**/home");
    const member = await sessionUser(page);
    assert.equal(member.name, "Verify Member");
    assert.deepEqual(savedTitles(member.id), before);
    assert.equal(sql(`select count(*) from "user" where id = '${guest.id}'`), "0");
    await page.goto(`${url}/watch-list`);
    await page.getByText("5 Titles", { exact: true }).waitFor();
    await shot("watch-list");
  },

  // Removes a saved Title from the watch list, then adds it back from its own page. Needs TMDB.
  async "watch-list"(page, shot) {
    const guest = await tryDemo(page);
    await page.goto(`${url}/movie/27205`);
    await page.getByRole("button", { name: "In Watch List" }).first().click();
    await page.getByText(/removed from watch list/).waitFor();
    assert.ok(!savedTitles(guest.id).includes("movie/27205"));
    await shot("removed");
    await page.getByRole("button", { name: "Watch Later" }).first().click();
    await page.getByText(/added to watch list/).waitFor();
    assert.ok(savedTitles(guest.id).includes("movie/27205"));
    await shot("added");
  },
};

(async () => {
  const name = process.argv[2];
  if (!Object.hasOwn(journeys, name ?? "")) {
    console.error(`usage: drive.sh <${Object.keys(journeys).join("|")}>`);
    process.exit(2);
  }
  const dir = `${process.env.EVIDENCE}/${name}`;
  mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 2,
  });
  const shot = (step) => page.screenshot({ path: `${dir}/${step}.png` });
  try {
    await journeys[name](page, shot);
    console.log(`PASS ${name}, screenshots in ${dir}`);
  } catch (error) {
    await shot("failure");
    console.error(
      `FAIL ${name} at ${page.url()}, screenshot in ${dir}/failure.png\n${error.message}`
    );
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
