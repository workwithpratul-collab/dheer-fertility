import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** @param {import("@playwright/test").Page} page */
const watch = (page) => {
  /** @type {string[]} */
  const bad = [];
  page.on("pageerror", (e) => bad.push(String(e)));
  page.on("console", (m) => m.type() === "error" && bad.push(m.text()));
  page.on("response", (r) => r.status() >= 400 && bad.push(`${r.status()} ${r.url()}`));
  return bad;
};
const wide = (/** @type {import("@playwright/test").Page} */ page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const PARTS = ["clinic", "treatments", "journey", "chances", "costs", "doctors", "together", "questions", "book"];
for (const p of ["", "hi/"]) {
  test(`/${p} loads clean, fits and is accessible`, async ({ page }) => {
    const bad = watch(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`./${p}`);
    await page.waitForLoadState("networkidle");
    expect(await wide(page)).toBeLessThanOrEqual(0);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator(".end")).toContainText(p ? "भारत में अपराध" : "is a crime in India");
    await expect(page.locator(".end")).toContainText(p ? "नमूना साइट" : "This is a concept");
    // words on photographs are judged by eye: a checker cannot see what is behind them
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).exclude(".walk li:not(.now)").analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
    expect(bad).toEqual([]);
  });
  test(`everything in /${p} appears by scrolling alone`, async ({ page }) => {
    test.setTimeout(90000);
    const bad = watch(page);
    await page.goto(`./${p}?probe`);
    await expect(page.locator("#veil")).toHaveCount(0, { timeout: 15000 });
    await expect(page.locator("h1")).toHaveClass(/in/);
    for (const s of PARTS) {
      await page.locator(`#${s} h2`).evaluate((e) => window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.4, behavior: "instant" }));
      await expect(page.locator(`#${s} h2`)).toHaveClass(/in/);
    }
    for (const [w, h] of [[320, 640], [768, 1024], [1024, 640], [1920, 1080]]) {
      await page.setViewportSize({ width: w, height: h });
      await expect.poll(() => wide(page), { message: String(w) }).toBeLessThanOrEqual(0);
    }
    expect(bad).toEqual([]);
  });
}
test("the two circles show once, not on every page", async ({ page }) => {
  await page.goto("./?probe");
  await expect(page.locator("#veil")).toHaveCount(0, { timeout: 15000 });
  await page.goto("./hi/?probe");
  await expect(page.locator("html")).not.toHaveClass(/meet/);
});
test("the step in the middle leads the journey", async ({ page }) => {
  await page.goto("./?probe");
  for (const i of [0, 3, 6]) {
    await page.locator(`[data-step="${i}"] h3`).evaluate((e) => window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY - window.innerHeight * (window.innerWidth > 832 ? 0.5 : 0.6), behavior: "instant" }));
    await expect(page.locator(`[data-step="${i}"]`)).toHaveClass(/now/);
  }
});
test("ages and costs answer", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await page.locator('[data-age="a42"]').click();
  await expect(page.locator("#out")).toHaveText("10");
  await expect(page.locator('[data-age="a42"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator("#bill").scrollIntoViewIfNeeded();
  await expect(page.locator("#sum")).toHaveText("₹1,74,000 to ₹2,63,000");
  await page.locator('#bill [value="icsi"]').check();
  await expect(page.locator("#sum")).toHaveText("₹1,96,000 to ₹2,98,000");
});
test("two people get one page that never says who picked what", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const a = page.locator(".side").first(), b = page.locator(".side").last();
  await expect(page.locator("#joined .both")).toHaveCount(1);
  await b.locator('[data-w="us"]').click();
  await expect(page.locator("#joined .both")).toHaveCount(2);
  for (const s of [a, b]) for (const w of await s.locator('[aria-pressed="true"]').all().then((L) => L.length ? s.locator('[aria-pressed="true"]').evaluateAll((E) => E.map((e) => e.getAttribute("data-w"))) : [])) await s.locator(`[data-w="${w}"]`).click();
  await expect(page.locator(".sheet .none")).toBeVisible();
});
test("a visit can be asked for, and a wrong number is explained", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await page.locator(".hero [data-how]").click();
  await expect(page.locator('[name="how"][value="wa"]')).toBeChecked();
  await page.locator("#num").fill("123");
  await page.locator("#form button").click();
  await expect(page.locator("#e-num")).toContainText("10-digit");
  await expect(page.locator("#num")).toBeFocused();
  await page.locator("#num").fill("98000 00000");
  await page.locator("#form button").click();
  await expect(page.locator("#sent")).toContainText("nothing was sent");
});
test("the menu on a small screen opens, closes and gives focus back", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) > 1200, "the links are always there");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await page.locator("#burger").click();
  await expect(page.locator("#menu a").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#menu a").first()).toBeHidden();
  await expect(page.locator("#burger")).toBeFocused();
  await page.locator("#burger").click();
  await page.locator('#menu a[href="#costs"]').click();
  await expect(page.locator("#menu a").first()).toBeHidden();
  await expect(page.locator("#h-cost")).toBeInViewport();
});
