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

// interviews list
await mpage.goto("http://localhost:3000/interviews");
await mpage.waitForLoadState("networkidle");

// check no horizontal overflow
const overflow = await mpage.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
console.log("INTERVIEWS MOBILE horizontal overflow:", overflow);

// form layout: check the new-interview-form grid on mobile (single column)
const formCols = await mpage.evaluate(() => {
  const form = document.querySelector("form[class*='grid gap-4']");
  if (!form) return null;
  return getComputedStyle(form).gridTemplateColumns;
});
console.log("INTERVIEWS FORM columns:", formCols);

// list items stack vertically on mobile
const firstItem = mpage.locator("ul li").first();
if (await firstItem.count() > 0) {
  const flexDir = await firstItem.evaluate((el) => getComputedStyle(el).flexDirection);
  console.log("INTERVIEWS first list item flex-direction:", flexDir);
  // Open session button full width on mobile?
  const btn = firstItem.locator("a", { hasText: "Open session" }).first();
  const btnStyle = await btn.evaluate((el) => {
    const s = getComputedStyle(el);
    return { display: s.display, width: s.width };
  });
  console.log("INTERVIEWS Open session button:", JSON.stringify(btnStyle));
}

// Form fields on mobile - check input widths
const input = mpage.locator("#participantCode");
if (await input.count() > 0) {
  const w = await input.evaluate((el) => el.getBoundingClientRect().width);
  console.log("INTERVIEWS participant input width:", w, "(viewport 390)");
}

// Now check the session page on mobile
const sessionLink = mpage.locator("a", { hasText: "Open session" }).first();
if (await sessionLink.count() > 0) {
  await sessionLink.click();
  await mpage.waitForLoadState("networkidle");
  const soverflow = await mpage.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  console.log("SESSION MOBILE horizontal overflow:", soverflow);
  const prevNext = await mpage.evaluate(() => {
    const btns = Array.from(document.querySelectorAll("button"));
    const pn = btns.filter((b) => /Previous|Next/.test(b.textContent || ""));
    return pn.map((b) => {
      const r = b.getBoundingClientRect();
      return { text: b.textContent?.trim(), width: r.width, display: getComputedStyle(b).display };
    });
  });
  console.log("SESSION prev/next buttons:", JSON.stringify(prevNext));
  const navCols = await mpage.evaluate(() => {
    const grid = Array.from(document.querySelectorAll("div")).find((d) => d.className.includes("grid-cols-2"));
    return grid ? getComputedStyle(grid).gridTemplateColumns : null;
  });
  console.log("SESSION nav grid cols:", navCols);
}

await browser.close();
console.log("done");
