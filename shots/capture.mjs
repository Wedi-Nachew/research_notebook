import { chromium } from "@playwright/test";

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || "admin@mu-facilitycare.local";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!";

const browser = await chromium.launch();

async function login(page) {
  await page.goto("http://localhost:3000/login");
  await page.getByLabel("Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Password").fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("http://localhost:3000/");
}

// Desktop screenshots
const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const dpage = await desktop.newPage();
await login(dpage);
await dpage.screenshot({ path: "shots/desktop-home.png", fullPage: true });

// Navigate to interviews (list)
await dpage.goto("http://localhost:3000/interviews");
await dpage.waitForLoadState("networkidle");
await dpage.screenshot({ path: "shots/desktop-interviews.png", fullPage: true });

// Check if there are recorded interviews; if so open the first session
const sessionLink = dpage.locator("a", { hasText: "Open session" }).first();
if ((await sessionLink.count()) > 0) {
  await sessionLink.click();
  await dpage.waitForLoadState("networkidle");
  await dpage.screenshot({ path: "shots/desktop-session.png", fullPage: true });
}
await desktop.close();

// Mobile screenshots
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
const mpage = await mobile.newPage();
await login(mpage);
await mpage.screenshot({ path: "shots/mobile-home.png", fullPage: true });

await mpage.goto("http://localhost:3000/interviews");
await mpage.waitForLoadState("networkidle");
await mpage.screenshot({ path: "shots/mobile-interviews.png", fullPage: true });

// Open the hamburger menu
await mpage.getByRole("button", { name: "Open navigation menu" }).click();
await mpage.screenshot({ path: "shots/mobile-menu-open.png", fullPage: true });

const mSessionLink = mpage.locator("a", { hasText: "Open session" }).first();
if ((await mSessionLink.count()) > 0) {
  await mSessionLink.click();
  await mpage.waitForLoadState("networkidle");
  await mpage.screenshot({ path: "shots/mobile-session.png", fullPage: true });
}
await mobile.close();

await browser.close();
console.log("Screenshots taken.");
