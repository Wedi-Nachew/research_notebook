import { chromium } from "@playwright/test";

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || "admin@mu-facilitycare.local";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!";

const browser = await chromium.launch();
const results = [];

async function login(page) {
  await page.goto("http://localhost:3000/login");
  await page.getByLabel("Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Password").fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("http://localhost:3000/");
}

const paths = [
  "/",
  "/interviews",
  "/questionnaires",
  "/findings",
  "/requirements",
  "/traceability",
];

// Mobile checks
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
const mpage = await mobile.newPage();
await login(mpage);

for (const p of paths) {
  await mpage.goto("http://localhost:3000" + p);
  await mpage.waitForLoadState("networkidle");
  const overflow = await mpage.evaluate(() =>
    document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  const headerH = await mpage.locator("header").boundingBox();
  const active = await mpage.locator('nav[aria-label="Mobile navigation"]').count();
  results.push([`mobile ${p} overflow=${overflow} hamburgerVisible=${await mpage.locator('button[aria-controls="mobile-nav"]').isVisible()} menuHidden=${active === 0 || !(await mpage.locator('nav[aria-label="Mobile navigation"]').isVisible())}`]);
}

await mobile.close();

// Desktop checks
const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const dpage = await desktop.newPage();
await login(dpage);

for (const p of paths) {
  await dpage.goto("http://localhost:3000" + p);
  await dpage.waitForLoadState("networkidle");
  const overflow = await dpage.evaluate(() =>
    document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  const active = await dpage.locator('nav[aria-label="Main navigation"] a[aria-current="page"]').textContent();
  const navVisible = await dpage.locator('nav[aria-label="Main navigation"]').isVisible();
  results.push([`desktop ${p} overflow=${overflow} navVisible=${navVisible} active=${active}`]);
}

await desktop.close();
await browser.close();
for (const row of results) console.log("RESULT:", JSON.stringify(row));
