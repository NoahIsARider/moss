import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { chromium } from "@playwright/test";

// Run against `node scripts/serve-demo.mjs` after `npm run build:demo`.
const origin = process.env.DEMO_ORIGIN || "http://127.0.0.1:3300";
const base = process.env.PAGES_BASE_PATH ?? "/moss";
const browser = await chromium.launch({ headless: true, channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400)
      errors.push(`${response.status()} ${response.url()}`);
  });
  const go = (route) =>
    page.goto(`${origin}${base}${route}`, { waitUntil: "networkidle" });
  const hero = () =>
    page
      .locator(".home-hero")
      .evaluate((el) => getComputedStyle(el).backgroundImage);
  await go("/");
  await page.getByRole("link", { name: "New York, after hours" }).click();
  await page.waitForURL(`**${base}/new-york/**`);
  assert.match(await hero(), /background-new-york-pub/);
  await page.getByRole("link", { name: "Change scenery", exact: true }).click();
  await page.waitForURL("**/new-york/appearance/**");
  assert.equal(await page.locator(".background-choice").count(), 3);
  for (const [name, file] of [
    ["Above the city", "rooftop"],
    ["One more coffee", "diner"],
    ["The usual booth", "pub"],
  ]) {
    await page.getByRole("button", { name: new RegExp(name) }).click();
    await page.getByRole("link", { name: "Back to the neighborhood" }).click();
    await page.waitForURL("**/new-york/");
    assert.match(await hero(), new RegExp(`background-new-york-${file}`));
    await page.reload({ waitUntil: "networkidle" });
    assert.match(await hero(), new RegExp(`background-new-york-${file}`));
    await page
      .getByRole("link", { name: "Change scenery", exact: true })
      .click();
  }
  await go("/new-york/avatars/");
  assert.equal(await page.locator('input[name="avatar"]').count(), 24);
  await page.locator('input[name="avatar"][value="23"]').check();
  await page.getByRole("button", { name: "Save demo avatar" }).click();
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(await page.locator('input[value="23"]').isChecked(), true);
  const sheets = await page
    .locator(".avatar-choice .avatar")
    .evaluateAll((els) =>
      els.map((el) => getComputedStyle(el).backgroundImage),
    );
  assert.equal(new Set(sheets).size, 3);
  assert(sheets.every((sheet) => sheet.includes("new-york-avatars")));
  for (const route of [
    "timeline",
    "chat",
    "code",
    "community",
    "docs",
    "explore",
  ]) {
    await go(`/new-york/${route}/`);
    assert.equal(await page.locator(".skin-new-york").count(), 1);
    const links = await page
      .locator(".skin-new-york a")
      .evaluateAll((els) =>
        els
          .map((el) => el.getAttribute("href"))
          .filter((href) => href?.startsWith("/") && !href.startsWith("//")),
      );
    assert(
      links.every(
        (href) => href.startsWith(`${base}/new-york`) || href === `${base}/`,
      ),
      `Escaping skin: ${links}`,
    );
  }
  await go("/new-york/code/");
  await page
    .getByRole("link", { name: "Open moss/shell", exact: true })
    .click();
  await page.waitForURL("**/new-york/repo/shell/**");
  await fs.mkdir(".shots", { recursive: true });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const route of ["", "appearance", "avatars", "timeline"]) {
      await go(`/new-york/${route ? route + "/" : ""}`);
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `Overflow: ${width} ${route}`,
      );
      if (route === "timeline") {
        assert.equal(
          await page
            .locator(".post-content p")
            .first()
            .evaluate((el) => getComputedStyle(el).color),
          "rgb(246, 235, 216)",
        );
      }
      if (width === 390 && route !== "") {
        const visibleLinks = await page
          .locator(".side-nav > a:visible")
          .count();
        assert(visibleLinks <= 5, `Crowded mobile navigation: ${visibleLinks}`);
      }
      await page.screenshot({
        path: `.shots/new-york-${route || "home"}-${width}.png`,
        fullPage: true,
      });
    }
  }
  await go("/pride/timeline/");
  assert.equal(await page.locator(".skin-pride").count(), 1);
  await page.getByRole("link", { name: "Back to the everyday shell" }).click();
  await page.waitForURL(`${origin}${base}/`);
  assert.equal(await page.locator(".skin-everyday").count(), 1);
  assert.match(await hero(), /background-rooftop/);
  assert.deepEqual(errors, []);
  console.log(
    "Skins verified: Pages entry, 3 scenes with persistence, 24 avatars across 3 sheets, navigation, Pride, everyday, desktop/mobile, no browser errors.",
  );
} finally {
  await browser.close();
}
