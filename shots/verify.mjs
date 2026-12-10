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

// ---- DESKTOP ----
const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const dpage = await desktop.newPage();
await login(dpage);

// 1. Desktop nav links visible with active indicator
const homeNav = dpage.locator('nav[aria-label="Main navigation"] a', { hasText: "Home" });
results.push(["desktop nav Home visible", await homeNav.isVisible()]);

// active link has accent class
const activeHome = dpage.locator('nav[aria-label="Main navigation"] a[aria-current="page"]');
results.push(["desktop active link present", (await activeHome.count()) === 1]);
results.push(["desktop active text", await activeHome.textContent()]);

// user chip visible with email and role
const userChip = dpage.locator("header").getByText("admin@mu-facilitycare.local").first();
results.push(["desktop user email visible", await userChip.isVisible()]);
const roleBadge = dpage.locator("header").getByText("admin", { exact: true }).first();
results.push(["desktop role badge visible", await roleBadge.isVisible()]);

// hamburger hidden on desktop
results.push([
  "desktop hamburger hidden",
  !(await dpage.locator('button[aria-controls="mobile-nav"]').isVisible()),
]);

// admin link visible
results.push([
  "desktop admin link visible",
  await dpage.locator("header a", { hasText: "Admin" }).first().isVisible(),
]);

// Navigate to a nested route -> Interviews stays active via usePathname
await dpage.goto("http://localhost:3000/interviews");
await dpage.waitForLoadState("networkidle");
const activeNav = dpage.locator('nav[aria-label="Main navigation"] a[aria-current="page"]');
results.push(["desktop interviews active text", await activeNav.textContent()]);

// hover effect on a non-active nav link
const questionnairesNav = dpage.locator('nav[aria-label="Main navigation"] a', { hasText: "Questionnaires" });
const beforeBg = await questionnairesNav.evaluate((el) => getComputedStyle(el).backgroundColor);
await questionnairesNav.hover();
await dpage.waitForTimeout(200);
const afterBg = await questionnairesNav.evaluate((el) => getComputedStyle(el).backgroundColor);
results.push(["desktop nav hover changes bg", beforeBg !== afterBg, beforeBg, afterBg]);

await desktop.close();

// ---- MOBILE ----
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
const mpage = await mobile.newPage();
await login(mpage);

// hamburger visible on mobile
const hb = mpage.locator('button[aria-controls="mobile-nav"]');
results.push(["mobile hamburger visible", await hb.isVisible()]);

// desktop nav hidden on mobile
results.push([
  "mobile desktop nav hidden",
  !(await mpage.locator('nav[aria-label="Main navigation"]').isVisible()),
]);

// user chip visible on mobile header (compact avatar)
const mobileAvatar = mpage
  .locator('header div[class*="gap-2"] span[aria-label^="Signed in as"]')
  .first();
results.push(["mobile compact avatar visible", await mobileAvatar.isVisible()]);
results.push(["mobile compact avatar label", await mobileAvatar.getAttribute("aria-label")]);

// open menu
const mhb = mpage.locator('button[aria-controls="mobile-nav"]');
await mhb.click();
await mpage.waitForTimeout(200);
results.push(["mobile menu aria-expanded true", await mhb.getAttribute("aria-expanded")]);
results.push(["mobile hamburger now Close label", await mhb.getAttribute("aria-label")]);
const mobileNav = mpage.locator('nav[aria-label="Mobile navigation"]');
results.push(["mobile nav visible after open", await mobileNav.isVisible()]);

// active item highlighted in menu
const activeMobile = mobileNav.locator('a[aria-current="page"]');
results.push(["mobile menu active count", (await activeMobile.count())]);
results.push(["mobile menu active text", await activeMobile.first().textContent()]);

// body scroll locked while menu open
const overflow = await mpage.evaluate(() => document.body.style.overflow);
results.push(["mobile body overflow locked", overflow === "hidden"]);

// user summary card in menu
const menuUser = mpage.locator("#mobile-nav").getByText("admin@mu-facilitycare.local").first();
results.push(["mobile menu user visible", await menuUser.isVisible()]);

// admin link in menu
const menuAdmin = mpage.locator("#mobile-nav a", { hasText: "Admin" }).first();
results.push(["mobile menu admin visible", await menuAdmin.isVisible()]);

// escape closes menu
await mpage.keyboard.press("Escape");
await mpage.waitForTimeout(300);
results.push(["mobile menu closes on Escape", !(await mobileNav.isVisible())]);

await mpage.goto("http://localhost:3000/interviews");
await mpage.waitForLoadState("networkidle");
await mpage.locator('button[aria-controls="mobile-nav"]').click();
await mpage.waitForTimeout(200);
const mActive = mpage.locator('nav[aria-label="Mobile navigation"] a[aria-current="page"]');
results.push(["mobile interviews active count", await mActive.count()]);
results.push(["mobile interviews active text", await mActive.first().textContent()]);

await mobile.close();

await browser.close();
for (const row of results) console.log("RESULT:", JSON.stringify(row));
