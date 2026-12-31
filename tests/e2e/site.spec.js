import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = ["", "treatments/", "doctors/", "costs/", "visit/", "plain/", "desk/"].flatMap((p) => [p, `hi/${p}`]);
/** @param {import("@playwright/test").Page} page */
const watch = (page) => {
  /** @type {string[]} */
  const bad = [];
  page.on("pageerror", (e) => bad.push(String(e)));
  page.on("console", (m) => m.type() === "error" && bad.push(m.text()));
  page.on("response", (r) => r.status() >= 400 && bad.push(`${r.status()} ${r.url()}`));
  return bad;
};
/** @param {import("@playwright/test").Page} page @param {string} id */
const go = (page, id) => page.evaluate((s) => scrollTo(0, /** @type {Element} */ (document.querySelector(s)).getBoundingClientRect().top + scrollY - /** @type {HTMLElement} */ (document.querySelector(".top")).offsetHeight), id);
for (const p of PAGES)
  test(`/${p} loads clean, fits and is accessible`, async ({ page }) => {
    const bad = watch(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`./${p}`);
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator(".end")).toContainText(p.startsWith("hi/") ? "भारत में अपराध" : "is a crime in India");
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
    expect(bad).toEqual([]);
  });
test("the worry you pick is answered first, then the others", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./?probe");
  await page.locator('[data-q="know"]').click();
  await expect(page.locator(".answer").first()).toHaveId("know");
  await expect(page.locator("#h-know")).toBeFocused();
  await expect(page.locator("#h-know")).toBeInViewport();
  await expect(page.locator("#know [data-next]")).toHaveText("Next: Will it work?");
  await expect(page.locator("#days [data-next]")).toHaveText("Ask one question first");
});
test("the first screen shows the room, the headline and all six worries", async ({ page }) => {
  await page.goto("./?probe");
  for (const l of await page.locator("#worries a").all()) await expect(l).toBeInViewport({ ratio: 1 });
  await expect(page.locator("h1")).toBeInViewport({ ratio: 1 });
});
test("ages, costs, dates and privacy all answer", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./?probe");
  await go(page, "#chance");
  await page.locator('[data-age="a44"]').click();
  await expect(page.locator("#out")).toHaveText("8 of 100 led to a birth");
  await go(page, "#cost");
  await page.locator("#left").click();
  await expect(page.locator("#sum")).toHaveText("₹2,49,000 to ₹3,83,000");
  await go(page, "#days");
  await page.locator("#from").fill("2027-02-01");
  await expect(page.locator(".list li")).toHaveCount(8);
  await expect(page.locator(".list")).toContainText("Sunday, 14 February");
  await go(page, "#know");
  await page.locator('[data-shy="0"]').click();
  await expect(page.locator("#phone .open")).toBeVisible();
  await expect(page.locator("#phone .shut")).toBeHidden();
});
test("a mark goes through five places, and a wrong tube stops it", async ({ page }) => {
  await page.goto("./?probe");
  await go(page, "#mix");
  await page.locator('[data-mark="boat"]').click();
  await page.locator("#wrong").click();
  await expect(page.locator("#say h3")).toHaveText("Everything stops");
  await expect(page.locator("#on")).toBeHidden();
  await page.locator("#wrong").click();
  for (const h of ["The dish", "The incubator", "The freezer", "Back to you", "The tube"]) {
    await page.locator("#on").click();
    await expect(page.locator("#say h3")).toHaveText(h);
  }
  await expect(page.locator(".bench.signed")).toBeVisible({ timeout: 8000 });
});
test("a question reaches the desk without a name, and stays closed there", async ({ page }) => {
  await page.goto("./?probe");
  await go(page, "#ask");
  await page.locator("#form .go").click();
  await expect(page.locator("#q")).toBeFocused();
  await expect(page.locator("#e-num")).toContainText("10-digit");
  await page.locator("#q").fill("Can my sister come with me?");
  await page.locator(".how label", { hasText: "Phone call" }).click();
  await page.locator(".when label", { hasText: "Evening" }).click();
  await page.locator("#num").fill("98000 12345");
  await page.locator("#form .go").click();
  await expect(page.locator("#sent")).toContainText("nobody will contact you");
  await page.locator("#sent a").click();
  await expect(page.locator("#leads")).not.toContainText("sister");
  for (const n of [0, 1, 2, 3, 4]) await page.locator(".ticket .linky").nth(n).click();
  const mine = page.locator(".ticket", { hasText: "sister" });
  await expect(mine).toContainText("98000 12345");
  await mine.locator("select").selectOption("done");
  await expect(page.locator(".ticket", { hasText: "sister" }).locator("select")).toHaveValue("done");
  await page.locator("#clear").click();
  await expect(page.locator(".ticket", { hasText: "sister" })).toHaveCount(0);
});
test("leave this page is always in reach and takes the page out of the way", async ({ page }) => {
  await page.route("https://www.google.com/**", (r) => r.fulfill({ contentType: "text/html", body: "<title>Weather</title>" }));
  await page.goto("./visit/");
  await page.goto("./?probe");
  await go(page, "#cost");
  await page.locator(".leave").click();
  await expect(page).toHaveTitle("Weather");
  await page.goBack();
  await expect(page).toHaveURL(/visit/);
});
test("nothing covers a control", async ({ page }) => {
  await page.goto("./?probe");
  for (const [step, c] of [["#chance", "[data-age]"], ["#mix", "[data-mark],#on,#wrong"], ["#cost", "#left"], ["#know", "[data-shy]"]]) {
    await go(page, step);
    await page.waitForTimeout(400);
    expect(await page.evaluate((c) => [...document.querySelectorAll(c)].filter((b) => /** @type {HTMLElement} */ (b).offsetParent).filter((b) => { const r = b.getBoundingClientRect(); return r.bottom > innerHeight + 1 || !b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }).length, c), step).toBe(0);
  }
});
test("it still works as pictures and words when the browser cannot draw", async ({ page }) => {
  await page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = /** @type {any} */ (function (/** @type {string} */ k, /** @type {any[]} */ ...a) { return k === "webgl2" ? null : /** @type {any} */ (g).call(this, k, ...a); }); });
  await page.goto("./");
  await go(page, "#mix");
  await page.locator("#on").click();
  await expect(page.locator("#say h3")).toHaveText("The dish");
  await expect(page.locator(".places")).toBeVisible();
});
test("the menu on a phone opens, closes and gives focus back", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto("./");
  const b = page.locator(".open-menu");
  await b.click();
  await expect(page.locator("#menu a").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#menu a").first()).toBeHidden();
  await expect(b).toBeFocused();
});
