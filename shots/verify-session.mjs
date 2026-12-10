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

await mpage.goto("http://localhost:3000/interviews");
await mpage.waitForLoadState("networkidle");
const sessionLink = mpage.locator("a", { hasText: "Open session" }).first();
const count = await sessionLink.count();
console.log("Session link count:", count);

if (count > 0) {
  const href = await sessionLink.getAttribute("href");
  console.log("Session href:", href);
  await mpage.goto("http://localhost:3000" + href);
  await mpage.waitForLoadState("networkidle");
  console.log("URL:", mpage.url());

  // Find all buttons with aria and text
  const allBtns = await mpage.evaluate(() => {
    return Array.from(document.querySelectorAll("button")).map((b, i) => ({
      idx: i,
      text: (b.textContent || "").trim().slice(0, 40),
      aria: b.getAttribute("aria-label") || "",
      className: b.className.slice(0, 60),
    }));
  });
  console.log("ALL BUTTONS:", JSON.stringify(allBtns, null, 2));

  // question count
  const qs = await mpage.locator("section[aria-label^='Question ']").count();
  console.log("Question sections:", qs);

  // consent checkbox exists
  const consent = await mpage.locator("#consent-given").count();
  console.log("Consent checkbox:", consent);

  // progress indicator
  const progress = await mpage.getByRole("progressbar").count();
  console.log("Progress bars:", progress);
}

await browser.close();
console.log("done");
