import { test, expect } from "@playwright/test";

for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
  test(`Raspbot assembly controls at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    let modelRequests = 0;
    page.on("request", request => { if (request.url().endsWith("raspbot-wheels.glb")) modelRequests++; });
    await page.goto("/projects/raspbot");
    await page.getByText("Camera controls", { exact: true }).click();
    await expect(page.getByRole("button", { name: "Reset view" })).toBeEnabled({ timeout: 60000 });
    // React StrictMode can start and abort a development-only first request.
    expect(modelRequests).toBeGreaterThan(0);
    const canvas = page.locator("canvas");
    await canvas.scrollIntoViewIfNeeded();
    await canvas.screenshot({ path: `test-results/assembled-${viewport.width}.png` });
    const slider = page.getByRole("slider");
    await expect(slider).toHaveValue("0");
    await slider.fill("100");
    await expect(page.locator("output")).toHaveText("100%");
    await canvas.screenshot({ path: `test-results/exploded-${viewport.width}.png` });
    await page.getByRole("button", { name: "Zoom in" }).click();
    await page.getByRole("button", { name: "Zoom out" }).click();
    await page.getByRole("button", { name: "Rotate left" }).click();
    await page.getByRole("button", { name: "Rotate right" }).click();
    await page.getByRole("button", { name: "Reset view" }).click();
    await expect(slider).toHaveValue("0");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test("failed model request leaves the project readable", async ({ page }) => {
  await page.route("**/models/raspbot-wheels.glb", route => route.fulfill({ status: 503 }));
  await page.goto("/projects/raspbot");
  await expect(page.getByRole("alert")).toContainText("could not be loaded", { timeout: 30000 });
  await expect(page.getByRole("heading", { name: "The robot", exact: true })).toBeVisible();
  await expect(page.getByRole("slider")).toBeDisabled();
});

test("explosion spacing is consistent on direct and in-app entry", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects/raspbot");

  const slider = page.getByRole("slider");
  await expect(slider).toBeEnabled({ timeout: 60000 });
  await slider.fill("100");
  await page.waitForTimeout(100);
  const directEntry = await page.locator("canvas").screenshot();

  await page.getByRole("link", { name: "Ivan Capobianco — home" }).click();
  const projectLink = page
    .getByRole("link")
    .filter({ has: page.getByRole("heading", { name: "Raspbot", exact: true }) });
  await projectLink.click();
  await expect(slider).toBeEnabled({ timeout: 60000 });
  await slider.fill("100");
  await page.waitForTimeout(100);

  expect(await page.locator("canvas").screenshot()).toEqual(directEntry);
});

test("automatically reveals once and manual interaction stops replay", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/projects/raspbot");
  const replay = page.getByRole("button", { name: "Replay reveal" });
  await expect(replay).toBeEnabled({ timeout: 60000 });
  const slider = page.getByRole("slider");
  await expect(slider).toHaveValue("0");
  await expect(slider).toHaveValue("100", { timeout: 15000 });
  await expect(page.getByRole("button", { name: "Stop animation" })).toHaveCount(0);
  await page.screenshot({ path: "test-results/cinematic-desktop.png", fullPage: true });
  await replay.click();
  await expect(slider).toHaveValue("0");
  await slider.fill("35");
  await expect(page.getByRole("button", { name: "Stop animation" })).toHaveCount(0);
  await page.waitForTimeout(1200);
  await expect(slider).toHaveValue("35");
  await replay.click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(slider).toHaveValue("0");
  await expect(page.getByRole("button", { name: "Stop animation" })).toHaveCount(0);
});

test("wheel scrolling over the model canvas continues smoothly to the top", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/projects/raspbot");
  await expect(page.getByRole("button", { name: "Replay reveal" })).toBeEnabled({
    timeout: 60000,
  });

  await page.locator("footer").scrollIntoViewIfNeeded();
  const bottom = await page.evaluate(() => window.scrollY);
  const canvas = await page.locator("canvas").boundingBox();
  expect(canvas).not.toBeNull();
  const viewportHeight = await page.evaluate(() => window.innerHeight);
  const visibleTop = Math.max(0, canvas!.y);
  const visibleBottom = Math.min(viewportHeight, canvas!.y + canvas!.height);
  expect(visibleBottom).toBeGreaterThan(visibleTop);

  await page.mouse.move(canvas!.x + canvas!.width / 2, (visibleTop + visibleBottom) / 2);
  await page.mouse.wheel(0, -1800);
  await page.waitForTimeout(100);
  const afterInitialWheel = await page.evaluate(() => window.scrollY);
  expect(afterInitialWheel).toBeLessThan(bottom);
  expect(afterInitialWheel).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBeLessThan(2);
});
