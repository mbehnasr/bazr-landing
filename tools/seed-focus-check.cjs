// Run against a local static server or pass the deployed page URL as argv[2].
const path = require("node:path");
const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_CORE || path.resolve(__dirname, "../../bazr-app/node_modules/playwright-core"));
const url = process.argv[2] || "http://127.0.0.1:39863/";

async function check(browser, width, height, reduced = false) {
  const mobile = width < 1024;
  const page = await browser.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile,
    reducedMotion: reduced ? "reduce" : "no-preference" });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const tag = width + (reduced ? "-reduced" : "");
  const shot = async name => {
    if (process.env.SHOTS) await page.screenshot({path: path.join(process.env.SHOTS, tag + "-" + name + ".png")});
  };
  const seek = async top => {
    await page.evaluate(top => scrollTo({top, behavior:"instant"}), top);
    await page.waitForTimeout(500);
  };
  try {
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const pos = await page.evaluate(() => {
      const box = s => document.querySelector(s).getBoundingClientRect();
      return { section: box("#together").top, text: box("#together .st-text").bottom,
        figure: box("#together .fz").top, header: box("#top-bar").height,
        run: box(".seedrun").height || innerHeight * .7, story: box("#inside").top };
    });
    const start = mobile ? pos.figure - pos.header + 20 : pos.section;
    if (mobile) {
      assert(pos.text <= pos.figure + 1, tag + " text must precede the figure");
      await seek(pos.section);
      assert.equal(await page.locator(".plant-ask.on").count(), 0, tag + " early button");
      await shot("copy");
    }
    await seek(start);
    const button = page.locator(".plant-ask.on button");
    await button.waitFor({timeout:3000});
    const box = await button.boundingBox();
    assert(box.x >= 0 && box.x + box.width <= width + 1 && box.y + box.height <= height, tag + " button");
    await shot("button");
    if (!reduced) {
      const visibleSeed = () => page.evaluate(() => {
        const el = document.querySelector(".seed-focus");
        if (!el || Number(el.style.opacity) < .9) return null;
        const r = el.getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height / 2, r.width];
      });
      await seek(start + pos.run * .62);
      const hand = await visibleSeed();
      await shot("hand");
      await seek(start + pos.run * .96);
      const soil = await visibleSeed();
      assert(hand && soil && soil[2] > hand[2], tag + " push in");
      assert(Math.abs(soil[0] - width / 2) < 2 && Math.abs(soil[1] - height * .435) < 4, tag + " focus");
      await shot("soil");
      await seek(pos.story + 12);
      assert.equal(await page.locator(".tl.on").getAttribute("data-i"), "0", tag + " scroll into story");
      await seek(start);
      await button.click();
      await page.waitForTimeout(800);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(150);
      const stopped = await page.evaluate(() => scrollY);
      await page.waitForTimeout(300);
      assert.equal(await page.evaluate(() => scrollY), stopped, tag + " interrupt");
      await seek(start);
    }
    if (mobile) await button.tap();
    else await button.click();
    await page.waitForFunction(top => scrollY >= top - 1, pos.story, {timeout: 20000});
    await page.waitForTimeout(1300);
    const first = page.locator("#inside .tl[data-i='0'] img");
    if (!reduced) assert.equal(await page.locator(".tl.on").getAttribute("data-i"), "0");
    assert(await first.evaluate(el => el.naturalWidth && el.getBoundingClientRect().top < innerHeight && el.getBoundingClientRect().bottom > 0));
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && !Number(document.querySelector(".seed-focus")?.style.opacity)));
    await shot("story");
    await seek(pos.section);
    assert(await page.evaluate(() => !document.documentElement.classList.contains("in-dive") && getComputedStyle(document.querySelector("#together .st-text")).opacity === "1"));
    assert.deepEqual(errors, []);
    console.log("PASS", tag);
  } catch (e) {
    await shot("error");
    console.error("FAIL", tag, errors, e.message);
    process.exitCode = 1;
  } finally { await page.close(); }
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME || "/usr/bin/google-chrome", chromiumSandbox:true, args:[]});
  try {
    for (const pair of [[[390,844],[1366,800]], [[320,640],[844,390]], [[390,844,true],[1366,800,true]]])
      await Promise.all(pair.map(args => check(browser, ...args)));
  } finally { await browser.close(); }
})();
