#!/usr/bin/env node
/**
 * Capture product screenshots for the project report.
 *
 * Usage:
 *   npm run dev            # in one terminal
 *   node scripts/capture-screenshots.mjs
 *
 * Optional:
 *   BASE_URL=http://localhost:3000
 *   PLAYWRIGHT_PATH=/path/to/playwright/index.mjs
 *   PLAYWRIGHT_BROWSERS_PATH=/path/to/browsers
 *
 * Playwright is intentionally NOT a project dependency. Install it anywhere
 * (for example `npm i playwright` in /tmp) and point PLAYWRIGHT_PATH at it.
 * Without Playwright the report generator still runs, just without screenshots.
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = path.resolve("docs/screenshots");
const VIEWPORT = { width: 1440, height: 1000 };

async function loadPlaywright() {
  const target = process.env.PLAYWRIGHT_PATH || "playwright";
  try {
    return await import(target);
  } catch (error) {
    console.error(
      `Could not load Playwright from "${target}".\n` +
        "Install it (npm i playwright && npx playwright install chromium) and set PLAYWRIGHT_PATH.\n" +
        String(error)
    );
    process.exit(1);
  }
}

const { chromium } = await loadPlaywright();
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const context = await browser.newContext({
  viewport: VIEWPORT,
  deviceScaleFactor: 1.5,
  colorScheme: "light",
  reducedMotion: "reduce",
});
const page = await context.newPage();

async function shot(name, fullPage = false) {
  await page.waitForTimeout(650);
  const file = path.join(OUT, `${name}.png`);
  await page.screenshot({ path: file, fullPage });
  console.log(`captured ${name}`);
}

async function goto(pathname, wait = 900) {
  await page.goto(`${BASE_URL}${pathname}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(wait);
}

try {
  // Landing page in a clean state.
  await goto("/", 1200);
  await shot("landing");

  // Onboarding opens prefilled with the demo learner (Alex).
  await goto("/onboarding?demo=1", 1200);
  await shot("onboarding");

  // Build the demo journey, then wait for the dashboard redirect.
  const analyze = page.getByRole("button", { name: /analyze my skills/i });
  if (await analyze.count()) {
    await analyze.first().click();
    await page.waitForURL(/\/dashboard/, { timeout: 60_000 }).catch(() => {});
    await page.waitForTimeout(1200);
  }

  await goto("/dashboard");
  await shot("dashboard");

  await goto("/gaps");
  await shot("gaps");

  await goto("/roadmap");
  await shot("roadmap");

  await goto("/assessment");
  await shot("assessment");

  // Answer the Statistics Checkpoint with the demo answer key so the
  // Evaluation Agent produces the real 48% / weak-concepts scenario.
  const answerOrder = [1, 3, 2, 0, 1, 0, 0, 3, 1, 1, 1, 2, 1];
  const totalQuestions = answerOrder.length;
  for (let i = 0; i < totalQuestions; i += 1) {
    const card = page
      .locator(".card-surface")
      .filter({ hasText: `Question ${i + 1} of ${totalQuestions}` })
      .last();
    await card.waitFor({ state: "visible", timeout: 15_000 });
    const options = card.getByRole("button");
    const optionIndex = answerOrder[i];
    if ((await options.count()) > optionIndex) {
      await options.nth(optionIndex).click();
      await page.waitForTimeout(380);
    }
  }
  const submit = page.getByRole("button", { name: /submit assessment/i });
  if (await submit.count()) {
    await page.waitForTimeout(500);
    await submit.first().click({ timeout: 15_000 });
    await page.waitForTimeout(2800);
    await shot("assessment-result");
  }

  await goto("/roadmap");
  const change = page.locator("#change");
  if (await change.count()) {
    await change.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await change.screenshot({ path: path.join(OUT, "adaptive-change.png") });
    console.log("captured adaptive-change");
  }

  await goto("/progress");
  await shot("progress");

  await goto("/resources");
  await shot("resources");

  await goto("/feedback");
  await shot("feedback");

  await goto("/ask");
  const input = page.locator("form input");
  if (await input.count()) {
    await input.first().fill("Why did my roadmap change?");
    await page.locator("form button[type=submit]").first().click();
    await page.waitForTimeout(1600);
  }
  await shot("ask");

  await goto("/profile");
  await shot("profile");
} finally {
  await browser.close();
}

console.log(`\nScreenshots written to ${OUT}`);
