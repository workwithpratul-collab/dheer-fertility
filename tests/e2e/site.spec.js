import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = ["", "treatments/", "doctors/", "costs/", "visit/", "plain/", "desk/"].flatMap((p) => [p, `hi/${p}`]);
const VIEWS = ["chance", "cost", "mix", "us", "days", "know", "sheet", "book"];
/** @param {import("@playwright/test").Page} page */
const watch = (page) => {
  /** @type {string[]} */
  const bad = [];
  page.on("pageerror", (e) => bad.push(String(e)));
  page.on("console", (m) => m.type() === "error" && bad.push(m.text()));
  page.on("response", (r) => r.status() >= 400 && bad.push(`${r.status()} ${r.url()}`));
  return bad;
};
const axe = async (/** @type {import("@playwright/test").Page} */ page) => (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`);
const wide = (/** @type {import("@playwright/test").Page} */ page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
/** @param {import("@playwright/test").Page} page @param {string} q */
const tag = (page, q) => page.locator(`#tags [data-q="${q}"]`);
for (const p of PAGES)
  test(`/${p} loads clean, fits and is accessible`, async ({ page }) => {
    const bad = watch(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`./${p}`);
    await page.waitForLoadState("networkidle");
    expect(await wide(page)).toBeLessThanOrEqual(0);
    await expect(page.locator("h1:visible")).toHaveCount(1);
    await expect(page.locator(".end")).toContainText(p.startsWith("hi/") ? "भारत में अपराध" : "is a crime in India");
    await expect(page.locator(".end")).toContainText(p.startsWith("hi/") ? "नमूना साइट" : "This is a concept");
    expect(await axe(page)).toEqual([]);
    expect(bad).toEqual([]);
  });
for (const l of ["", "hi/"])
  test(`every answer opens alone, fits and is accessible in /${l}`, async ({ page }) => {
    test.setTimeout(90000);
    const bad = watch(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const v of VIEWS) {
      await page.goto(`./${l}#${v}`);
      await expect(page.locator(".view:visible")).toHaveCount(1);
      await expect(page.locator(`#${v}`)).toBeVisible();
      expect(await wide(page), v).toBeLessThanOrEqual(0);
      expect(await axe(page), v).toEqual([]);
    }
    expect(bad).toEqual([]);
  });
test("one person can go straight to the answers they picked", async ({ page }) => {
  await page.goto("./");
  await page.locator("#see").click();
  await expect(page.locator("#e-pick")).toContainText("at least one");
  await tag(page, "know").click();
  await tag(page, "us").click();
  await page.locator("#see").click();
  await expect(page.locator("#h-know")).toBeFocused();
  await expect(page.locator("#know .next")).toHaveText("Next: Which of us has the problem?");
  await page.locator("#know .next").click();
  await expect(page.locator("#us")).toBeVisible();
  await expect(page.locator("#know")).toBeHidden();
  await page.goBack();
  await expect(page.locator("#know")).toBeVisible();
});
test("two people make one page, and it never says who picked what", async ({ page, browser }) => {
  await page.goto("./");
  await tag(page, "cost").click();
  await tag(page, "us").click();
  await page.locator("#share").click();
  const url = await page.locator("#send-copy").getAttribute("data-url");
  expect(await page.locator("#send-wa").getAttribute("href")).toContain(encodeURIComponent(url ?? "none"));
  // the other person, on another phone
  const other = await (await browser.newContext()).newPage();
  await other.goto(url ?? "");
  await expect(other.locator("#ask-p")).toContainText("already answered");
  await expect(other.locator('#tags [aria-pressed="true"]')).toHaveCount(0);
  await expect(other).toHaveURL(/#pick$/);
  await tag(other, "cost").click();
  await tag(other, "know").click();
  await other.locator("#see").click();
  await expect(other.locator("#h-both")).toHaveText("You both worry about the cost.");
  await expect(other.locator("#both-one")).toHaveText("One of you also worries about which of you has the problem and who will find out.");
  await other.locator("#back").click();
  const back = await other.locator("#send-copy").getAttribute("data-url");
  await page.goto("./treatments/");
  await page.goto(back ?? "");
  await expect(page.locator("#h-both")).toHaveText("You both worry about the cost.");
  await expect(page.locator(".top")).toBeInViewport();
  await page.locator("#begin").click();
  await expect(page.locator("#cost")).toBeVisible();
  await expect(page.locator('#strip [data-q="cost"]')).toHaveClass(/two/);
  await expect(page.locator('#strip [data-q="know"]')).toHaveClass(/one/);
});
test("a link sent in a chat does not say what it is about", async ({ page }) => {
  await page.goto("./");
  for (const p of ["og:title", "og:description"]) expect(await page.locator(`meta[property="${p}"]`).getAttribute("content")).not.toMatch(/ivf|fertil|dheer|baby|clinic/i);
});
test("ages, costs, dates and privacy all answer", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#chance");
  await expect(page.locator("#out")).toHaveText("35 of 100 led to a birth");
  await page.locator('[data-age="a42"]').click();
  await expect(page.locator("#out")).toHaveText("10 of 100 led to a birth");
  // the picture agrees: marigold orange is really there, and there is more of it for the younger age
  const orange = () => page.evaluate(() => { const c = /** @type {HTMLCanvasElement} */ (document.querySelector("#flowers")); if (!c.width) return 0; const D = /** @type {CanvasRenderingContext2D} */ (c.getContext("2d")).getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < D.length; i += 16) n += +(D[i] > 150 && D[i + 2] < 60); return n; });
  await expect.poll(orange).toBeGreaterThan(200);
  const few = await orange();
  await page.locator('[data-age="a34"]').click();
  await expect.poll(orange).toBeGreaterThan(few * 2.5);
  await page.locator('#strip [data-q="cost"]').click();
  await expect(page.locator("#sum")).toHaveText("₹1,74,000 to ₹2,63,000");
  await page.locator('#bill [value="icsi"]').check();
  await expect(page.locator("#sum")).toHaveText("₹1,96,000 to ₹2,98,000");
  await page.locator('#strip [data-q="days"]').click();
  await page.locator("#from").fill("2027-02-01");
  await expect(page.locator("#cal button")).toHaveCount(8);
  await page.locator("#cal .egg").click();
  await expect(page.locator("#told")).toContainText("Sunday, 14 February. Egg collection");
  await page.locator('#strip [data-q="know"]').click();
  await page.locator('[data-shy="0"]').click();
  await expect(page.locator("#phone .open")).toBeVisible();
  await expect(page.locator("#phone .shut")).toBeHidden();
});
test("a mark goes through five places, and a wrong tube stops it", async ({ page }) => {
  await page.goto("./?probe#mix");
  await page.locator('[data-mark="boat"]').click();
  await page.locator("#wrong").click();
  await expect(page.locator("#say h3")).toHaveText("Everything stops");
  await expect(page.locator("#on")).toBeHidden();
  await page.locator("#wrong").click();
  for (const h of ["The dish", "The incubator", "The freezer", "Back to you", "The tube"]) {
    await page.locator("#on").click();
    await expect(page.locator("#say h3")).toHaveText(h);
  }
  await expect(page.locator("#mix.signed")).toBeVisible({ timeout: 8000 });
});
test("a visit is asked for without a name, and the question stays closed at the desk", async ({ page }) => {
  await page.goto("./#book");
  await page.locator("#form .go").click();
  await expect(page.locator("#num")).toBeFocused();
  await expect(page.locator("#e-num")).toContainText("10-digit");
  await page.locator("#dayrow label").nth(2).click();
  await page.locator('[name="slot"][value="pm"]').check();
  await expect(page.locator("#when")).toBeHidden();
  await page.locator('[name="how"][value="call"]').check();
  await page.locator('[name="when"][value="eve"]').check();
  await page.locator("#num").fill("98000 12345");
  await page.locator("#q").fill("Can my sister come with me?");
  await page.locator("#form .go").click();
  await expect(page.locator("#sent")).toContainText("nobody will contact you");
  await page.locator("#sent a").click();
  await expect(page.locator("#leads")).not.toContainText("sister");
  for (const n of [0, 1, 2, 3, 4]) await page.locator(".ticket .linky").nth(n).click();
  const mine = page.locator(".ticket", { hasText: "sister" });
  await expect(mine).toContainText("98000 12345");
  await expect(mine).toContainText("Afternoon, 12 to 4");
  await mine.locator("select").selectOption("done");
  await expect(page.locator(".ticket", { hasText: "sister" }).locator("select")).toHaveValue("done");
  await page.locator("#clear").click();
  await expect(page.locator(".ticket", { hasText: "sister" })).toHaveCount(0);
});
test("leave this page is always in reach and takes the page out of the way", async ({ page }) => {
  await page.route("https://www.google.com/**", (r) => r.fulfill({ contentType: "text/html", body: "<title>Weather</title>" }));
  await page.goto("./visit/");
  await page.goto("./");
  await expect(page.locator(".leave")).toBeInViewport({ ratio: 1 });
  await page.locator(".leave").click();
  await expect(page).toHaveTitle("Weather");
  await page.goBack();
  await expect(page).toHaveURL(/visit/);
});
test("nothing covers a control, on any screen", async ({ page, isMobile }) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [w, h] of isMobile ? [[360, 640], [390, 750], [430, 932], [844, 390]] : [[1366, 640], [1440, 900], [1920, 1000], [768, 1024], [1024, 768]]) {
    await page.setViewportSize({ width: w, height: h });
    for (const v of ["pick", ...VIEWS]) {
      await page.goto(`./#${v}`);
      await expect(page.locator(`#${v}`)).toBeVisible();
      await expect.poll(() => page.evaluate(async (v) => {
        const L = [...document.querySelectorAll(`.top :is(a, button), #strip a, #${v} :is(button, input, a, textarea)`)].filter((b) => b.checkVisibility({ visibilityProperty: true }) && !b.matches("[target]"));
        const bad = [];
        for (const b of L) {
          b.scrollIntoView({ block: "center" });
          const r = b.getClientRects()[0], e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          if (!e || !(b.contains(e) || b.closest("label")?.contains(e))) bad.push(b.textContent?.trim() || b.id);
          if (r.right > innerWidth + 1 || r.left < -1) bad.push(`wide: ${b.textContent}`);
        }
        scrollTo(0, 0);
        return bad;
      }, v), `${v} at ${w}x${h}`).toEqual([]);
    }
  }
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
