/* Screenshot harness for UTeM SunGrid liquid-glass verification.
 * Captures: main map, Tentang panel, Kuiz panel, FTKEK modal (4 images)
 * Themes:   light + dark
 * Sizes:    1180x820, 820x1180, 390x844, 1920x1080
 * Usage:    node shot.js [baseUrl]
 */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const BASE = process.argv[2] || "http://localhost:8080";
const OUT = path.join(__dirname, "shots");

const SIZES = [
  { name: "ipad-landscape", w: 1180, h: 820 },
  { name: "ipad-portrait", w: 820, h: 1180 },
  { name: "iphone", w: 390, h: 844 },
  { name: "desktop", w: 1920, h: 1080 },
];

async function newPage(browser, size, theme) {
  const ctx = await browser.newContext({
    viewport: { width: size.w, height: size.h },
    deviceScaleFactor: 2,
    reducedMotion: "no-preference",
    colorScheme: theme === "dark" ? "dark" : "light",
  });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: "networkidle", timeout: 60000 });
  // Wait for map to render
  await page.waitForTimeout(6000);
  return { ctx, page };
}

async function setTheme(page, theme) {
  if (theme === "dark") {
    const isDark = await page.evaluate(() => document.body.classList.contains("night"));
    if (!isDark) await page.click("#theme");
    await page.waitForTimeout(1500);
  }
}

async function openFaculty(page, short) {
  // Click the building dot/label via JS: find layer feature
  const clicked = await page.evaluate((short) => {
    return new Promise((resolve) => {
      const fs = map.queryRenderedFeatures(null, { layers: ["building-labels"] });
      for (const f of fs) {
        if (f.properties.short === short) {
          map.fire("click", { point: map.project(f.geometry.coordinates), lngLat: f.geometry.coordinates });
          resolve(true);
          return;
        }
      }
      resolve(false);
    });
  }, short);
  await page.waitForTimeout(2500);
  return clicked;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();

  for (const size of SIZES) {
    for (const theme of ["light", "dark"]) {
      const { ctx, page } = await newPage(browser, size, theme);
      const tag = `${size.name}-${theme}`;

      // 1. Main map
      await page.screenshot({ path: path.join(OUT, `map-${tag}.png`) });
      console.log(`map-${tag}.png`);

      // 2. Tentang panel
      await page.click("#sb-about-btn");
      await page.waitForTimeout(1200);
      await page.screenshot({ path: path.join(OUT, `tentang-${tag}.png`) });
      console.log(`tentang-${tag}.png`);

      // 3. Kuiz panel
      await page.click("#tab-quiz");
      await page.waitForTimeout(800);
      await page.screenshot({ path: path.join(OUT, `kuiz-${tag}.png`) });
      console.log(`kuiz-${tag}.png`);
      // close sidebar
      await page.click("#sb-close");
      await page.waitForTimeout(800);

      // 4. Faculty modal (FTKEK, 4 images)
      const ok = await openFaculty(page, "FTKEK");
      if (ok) {
        await page.waitForTimeout(3000); // let images load
        await page.screenshot({ path: path.join(OUT, `modal-${tag}.png`) });
        console.log(`modal-${tag}.png`);
        // carousel dots + arrow visible check
        const dots = await page.evaluate(() => document.querySelectorAll(".carousel-dot").length);
        console.log(`  FTKEK carousel dots: ${dots}`);
        // close modal
        await page.click(".bcard-x");
        await page.waitForTimeout(800);
      } else {
        console.log(`  !! could not open FTKEK modal at ${tag}`);
      }
      await ctx.close();
    }
  }
  await browser.close();
  console.log("DONE");
})().catch((e) => { console.error(e); process.exit(1); });
