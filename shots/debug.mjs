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

const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
const mpage = await mobile.newPage();
await login(mpage);
await mpage.waitForLoadState("networkidle");

const headerHtml = await mpage.locator("header").innerHTML();
console.log("HEADER HTML:\n", headerHtml);

const buttons = await mpage.locator("header button").allTextContents();
console.log("BUTTONS:", JSON.stringify(buttons));

const btnCount = await mpage.locator("header button").count();
console.log("BUTTON COUNT:", btnCount);

await browser.close();
