import nextEnv from "@next/env";
import { expect, test } from "@playwright/test";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const ADMIN_EMAIL =
  process.env.SEED_ADMIN_EMAIL || "admin@mu-facilitycare.local";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!";

test("smoke: login, interview capture, public questionnaire submit, and results", async ({
  page,
}) => {
  const uniqueSuffix = Date.now();
  const participantCode = `P-SMOKE-${uniqueSuffix}`;
  const uniqueOpenText = `Smoke test bottleneck ${uniqueSuffix}`;

  // 1. Private route redirects to /login when logged out
  await page.goto("/interviews");
  await expect(page).toHaveURL(/\/login/);

  // 2. Sign in as seeded admin
  await page.getByLabel("Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Password").fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(
    page.getByRole("heading", {
      name: "Research workspace for practical facility insights.",
    }),
  ).toBeVisible();

  // 3. Create a new interview and capture a question answer with consent gating
  await page.goto("/interviews");
  await page.getByLabel("Participant code").fill(participantCode);
  await page.getByLabel("Campus").fill("Endayesus");
  await page.getByLabel("Participant role").fill("Dormitory Proctor");
  await page.getByRole("button", { name: "Create & open session" }).click();

  await expect(page).toHaveURL(/\/interviews\/\d+\/session/);
  const sessionUrl = page.url();
  const interviewId = sessionUrl.match(/\/interviews\/(\d+)\/session/)?.[1];
  expect(interviewId).toBeTruthy();

  // `exact` avoids matching "Post-interview summary & closing notes" too.
  const notesBox = page.getByLabel("Notes", { exact: true });
  await expect(notesBox).toBeDisabled();

  await page.locator("#consent-given").check();
  await expect(notesBox).toBeEnabled();

  await notesBox.fill("Logbook entries are sometimes missed between shifts.");
  await page.getByLabel("Key quote (optional)").fill("Shift change is hectic.");
  await expect(page.getByRole("status")).toContainText("Saved", {
    timeout: 30_000,
  });

  // 4. Open public questionnaire in a fresh unauthenticated context and submit
  const publicContext = await page.context().browser()!.newContext();
  const publicPage = await publicContext.newPage();

  await publicPage.goto("/q/student-survey");
  await expect(
    publicPage.getByRole("heading", {
      name: "MU FacilityCare — Student Questionnaire",
    }),
  ).toBeVisible();

  // Wait >= 2.1s to satisfy minimum fill time spam protection
  await publicPage.waitForTimeout(2200);

  // Answer required questions (Q1, Q2, Q3, Q4, Q8, Q27) + open text Q33
  await publicPage.locator('input[name="q_q-01"][value="Endayesus"]').check();
  await publicPage
    .locator('input[name="q_q-02"][value="University dormitory"]')
    .check();
  await publicPage.locator('input[name="q_q-03"][value="4th"]').check();
  await publicPage.locator('input[name="q_q-04"][value="Yes"]').check();
  await publicPage
    .locator('input[name="q_q-08"][value="Yes (I reported it)"]')
    .check();
  await publicPage
    .locator('input[name="q_q-27"][value="Android smartphone"]')
    .check();
  await publicPage.locator('textarea[name="q_q-33"]').fill(uniqueOpenText);

  await publicPage
    .getByRole("button", { name: "Submit anonymous response" })
    .click();

  await expect(publicPage).toHaveURL(/\/q\/student-survey\/thanks/);
  await expect(
    publicPage.getByRole("heading", { name: "Thank you for participating" }),
  ).toBeVisible();
  await publicContext.close();

  // 5. Verify Tigrinya sample renders Ge'ez script publicly
  await page.goto("/q/tigrinya-sample");
  await expect(page.locator("body")).toContainText("ካምፓስ");

  // 6. Verify the submitted answer appears in logged-in Results
  await page.goto("/questionnaires");
  const studentRow = page.locator("li", {
    hasText: "MU FacilityCare — Student Questionnaire",
  });
  await studentRow.getByRole("link", { name: "View results" }).click();
  await expect(page).toHaveURL(/\/questionnaires\/\d+\/results/);
  await expect(page.locator("main")).toContainText(uniqueOpenText);

  // Clean up smoke-test interview & smoke-test response so DB stays clean
  const responsesRes = await page.request.get("/api/responses?limit=20&sort=-createdAt");
  if (responsesRes.ok()) {
    const json = (await responsesRes.json()) as {
      docs?: Array<{ id: number; answers?: Record<string, unknown> }>;
    };
    const match = json.docs?.find(
      (d) => d.answers?.["q-33"] === uniqueOpenText,
    );
    if (match) {
      await page.request.delete(`/api/responses/${match.id}`);
    }
  }
  if (interviewId) {
    await page.request.delete(`/api/interviews/${interviewId}`);
  }
});
