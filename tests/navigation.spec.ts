import { expect, test } from "@playwright/test";

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`project navigation preserves the outgoing position and restores Back at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/#projects");
    const project = page.getByRole("link").filter({ has: page.getByRole("heading", { name: "Raspbot", exact: true }) });
    await project.scrollIntoViewIfNeeded();
    // Let the section reveal finish so the recorded position is the actual click position.
    await expect(project).toBeVisible();
    await page.waitForTimeout(800);
    const before = await page.evaluate(() => window.scrollY);
    expect(before).toBeGreaterThan(500);
    await page.evaluate(() => {
      const samples: { y: number; outgoing: boolean }[] = [];
      (window as typeof window & { navigationSamples: typeof samples }).navigationSamples = samples;
      const sample = () => {
        samples.push({ y: window.scrollY, outgoing: !!document.querySelector("#intro-title") });
        if (document.querySelector("#intro-title")) requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    await project.click();
    await expect(page.getByRole("heading", { name: "Raspbot", exact: true, level: 1 })).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    const outgoingPositions = await page.evaluate(() =>
      (window as typeof window & { navigationSamples: { y: number; outgoing: boolean }[] })
        .navigationSamples.filter(sample => sample.outgoing).map(sample => sample.y));
    expect(outgoingPositions.length).toBeGreaterThan(0);
    expect(outgoingPositions.every(y => Math.abs(y - before) <= 2)).toBe(true);

    await page.evaluate(() => {
      const frames: { y: number; homeVisible: boolean }[] = [];
      (window as typeof window & { backFrames: typeof frames }).backFrames = frames;
      const start = performance.now();
      let visibleFrames = 0;
      const visible = (element: Element | null): boolean => {
        if (!element || !element.getClientRects().length) return false;
        for (let ancestor: Element | null = element; ancestor; ancestor = ancestor.parentElement) {
          const style = getComputedStyle(ancestor);
          if (style.visibility === "hidden" || Number(style.opacity) === 0) return false;
        }
        return true;
      };
      const sample = () => {
        // Include the frame/rails, not only the central content: either can flash at the top.
        const homeVisible = visible(document.querySelector(".pcb-edges")) || visible(document.querySelector("#intro-title"));
        frames.push({ y: window.scrollY, homeVisible });
        if (homeVisible) visibleFrames++;
        // Model teardown can stall software-rendered CI. Observe actual visible frames,
        // rather than ending the capture before the incoming page gets a chance to paint.
        if (visibleFrames < 30 && performance.now() - start < 10000) requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    await page.goBack();
    await expect(page.locator("#intro-title")).toBeAttached();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(before, 0);
    await expect.poll(() => page.evaluate(() =>
      (window as typeof window & { backFrames: { homeVisible: boolean }[] })
        .backFrames.some(frame => frame.homeVisible))).toBe(true);
    // Wait beyond the entrance animation: it must not overwrite the restored history entry.
    await page.waitForTimeout(800);
    expect(await page.evaluate(() => window.scrollY)).toBeCloseTo(before, 0);
    const restoredFrames = await page.evaluate(() =>
      (window as typeof window & { backFrames: { y: number; homeVisible: boolean }[] })
        .backFrames.filter(frame => frame.homeVisible));
    expect(restoredFrames.length).toBeGreaterThan(0);
    expect(restoredFrames.every(frame => Math.abs(frame.y - before) <= 2)).toBe(true);
    await page.goForward();
    await expect(page.getByRole("heading", { name: "Raspbot", exact: true, level: 1 })).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });
}

test("desktop smoothing follows motion preference, not viewport width", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const lenisIsActive = () => page.evaluate(() => document.documentElement.classList.contains("lenis"));
  await expect.poll(lenisIsActive).toBe(true);

  await page.setViewportSize({ width: 1280, height: 900 });
  await expect.poll(lenisIsActive).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(lenisIsActive).toBe(false);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(lenisIsActive).toBe(true);
});

test("touch devices stay native at phone and tablet widths", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: "no-preference" });
  const page = await context.newPage();
  try {
    await page.goto("/");
    const lenisIsActive = () => page.evaluate(() => document.documentElement.classList.contains("lenis"));
    await expect.poll(lenisIsActive).toBe(false);
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect.poll(lenisIsActive).toBe(false);
    await page.getByRole("link", { name: "Projects", exact: true }).click();
    await expect.poll(() => page.locator("#projects").evaluate(el => Math.round(el.getBoundingClientRect().top))).toBe(32);
    await expect.poll(lenisIsActive).toBe(false);
  } finally {
    await context.close();
  }
});

test("hash links keep the page mounted and separate history entries restore independently", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const hero = await page.locator("#intro-title").elementHandle();
  await page.getByRole("link", { name: "Projects", exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
  expect(await hero!.evaluate(element => element.isConnected)).toBe(true);

  const project = page.getByRole("link").filter({ has: page.getByRole("heading", { name: "Raspbot", exact: true }) });
  await project.scrollIntoViewIfNeeded();
  const sourceY = await page.evaluate(() => window.scrollY);
  await project.click();
  await expect(page.getByRole("heading", { name: "Raspbot", exact: true, level: 1 })).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

  // A new cross-page anchor link targets the section, rather than a remembered scroll position.
  await page.getByRole("link", { name: "Projects", exact: true }).click();
  await expect(page.locator("#projects")).toBeAttached();
  await expect.poll(() => page.locator("#projects").evaluate(element => Math.round(element.getBoundingClientRect().top))).toBe(32);
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Raspbot", exact: true, level: 1 })).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.goBack();
  await expect(page.locator("#intro-title")).toBeAttached();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(sourceY, 0);
  // This is a different history entry for the same homepage, saved before clicking Projects.
  await page.goBack();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

for (const width of [1440, 390]) {
  for (const returnMethod of ["browser", "All projects"] as const) {
    test(`Connected cycling returns to its clicked row via ${returnMethod} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.goto("/#projects");
      const row = page.getByRole("link").filter({ has: page.getByRole("heading", { name: "Connected cycling", exact: true }) });
      await row.scrollIntoViewIfNeeded();
      await page.waitForTimeout(800);
      const clickedPosition = await page.evaluate(() => window.scrollY);
      const rowTop = await row.evaluate(element => element.getBoundingClientRect().top);
      await row.click();
      await expect(page.getByRole("heading", { name: "Connected cycling", exact: true, level: 1 })).toBeVisible();
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
      if (returnMethod === "browser") await page.goBack();
      else await page.getByRole("link", { name: "All projects" }).click();
      await expect(page.locator("#intro-title")).toBeAttached();
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(clickedPosition, 0);
      // Check the visible row after its reveal settles, not just the saved numeric offset.
      await page.waitForTimeout(800);
      expect(await row.evaluate(element => element.getBoundingClientRect().top)).toBeCloseTo(rowTop, 0);
      await page.goForward();
      await expect(page.getByRole("heading", { name: "Connected cycling", exact: true, level: 1 })).toBeVisible();
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    });
  }
}

test("All projects has a section fallback for directly opened project pages", async ({ page }) => {
  await page.goto("/projects/connected-cycling");
  await page.getByRole("link", { name: "All projects" }).click();
  await expect(page.locator("#projects")).toBeAttached();
  await expect.poll(() => page.locator("#projects").evaluate(element => Math.round(element.getBoundingClientRect().top))).toBe(32);
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Connected cycling", exact: true, level: 1 })).toBeVisible();
});
