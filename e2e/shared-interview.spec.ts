import nextEnv from "@next/env";
import { expect, test } from "@playwright/test";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const ADMIN_EMAIL =
  process.env.SEED_ADMIN_EMAIL || "admin@mu-facilitycare.local";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!";

test("shared interview: create with link, interviewee answers in Amharic, review in session", async ({
  page,
}) => {
  const uniqueSuffix = Date.now();
  const participantCode = `P-SHARE-${uniqueSuffix}`;
  const amharicAnswer = `መልስ በአማርኛ ${uniqueSuffix}`;

  // 1. Sign in as admin
  await page.goto("/login");
  await page.getByLabel("Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Password").fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/$/);

  // 2. Create a shared-mode interview
  await page.goto("/interviews");
  await page.getByLabel("Participant code").fill(participantCode);
  await page.getByLabel("Campus").fill("Endayesus");
  await page.getByLabel("Participant role").fill("Facility Head");
  await page.locator('input[name="collectionMode"][value="shared"]').check();
  await page.getByRole("button", { name: "Create & open session" }).click();
  await expect(page).toHaveURL(/\/interviews\/\d+\/session/);

  // 3. Read the share link shown in the remote panel
  const shareLink = await page
    .locator("section[aria-label='Share interview link'] code")
    .textContent();
  expect(shareLink).toContain("/i/");
  const sessionUrl = page.url();

  // 4. Open the shared link in a fresh unauthenticated context
  const publicContext = await page.context().browser()!.newContext();
  const publicPage = await publicContext.newPage();
  await publicPage.goto(shareLink!);
  await expect(
    publicPage.getByRole("heading", {
      name: /Interview A/,
    }),
  ).toBeVisible();

  // 5. Choose Amharic and answer a question in Amharic
  await publicPage.getByLabel(/Choose your language/).selectOption("am");
  // After switching, question 1 is rendered in Amharic (Ge'ez script).
  await expect(publicPage.locator('section[aria-label="Question 1"]')).toContainText(
    "ኃላፊነቶች",
  );
  await publicPage
    .locator('textarea[name="answer_1"]')
    .fill(amharicAnswer);
  await publicPage
    .getByRole("checkbox", {
      name: /I confirm my participation is voluntary/,
    })
    .check();
  await publicPage.getByRole("button", { name: "Submit answers" }).click();

  await expect(publicPage).toHaveURL(/\/i\/[a-f0-9]+\/thanks/);
  await expect(
    publicPage.getByRole("heading", { name: "Thank you for your answers" }),
  ).toBeVisible();
  await publicContext.close();

  // 6. Back in the session, the remote answer is visible and the panel notes submission
  await page.goto(sessionUrl);
  await expect(
    page.locator("section[aria-label='Share interview link']"),
  ).toContainText("Response submitted on");
  await expect(page.locator("#session-notes")).toHaveValue(amharicAnswer);

  // 7. Clean up the smoke-test interview
  const interviewId = sessionUrl.match(/\/interviews\/(\d+)\/session/)?.[1];
  if (interviewId) {
    await page.request.delete(`/api/interviews/${interviewId}`);
  }
});
