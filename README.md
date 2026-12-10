# Research Notebook — MU FacilityCare

Internal requirements-gathering web application for the 3-person **MU FacilityCare** final-year project team at Mekelle University.

It provides one private workspace to:
1. Capture semi-structured interview notes against fixed interview guides (**Groups A–E**), with questions shown in **English or Amharic** for the interviewer, and free-text answers in any language. Interviews can also be collected **remotely via a shared link** (`/i/[token]`) when travel is impractical: the interviewee picks English or Amharic and answers the questions themselves.
2. Build and publish an anonymous, low-bandwidth, mobile-first student questionnaire (`/q/[slug]`) with English and Ge'ez (Tigrinya/Amharic) UTF-8 support and view aggregated results.
3. Synthesize **Findings** (`F-01…`), define **Requirements** (`FR-01` / `NFR-01…`), and audit coverage in a **Traceability Matrix** (`/traceability`).

---

## Stack (Pinned Versions)

- **Framework:** Next.js `16.5.1` (App Router) + React `19.3.1` + TypeScript `5.x` + Tailwind CSS `4.3.3`
- **CMS / Auth / API:** Payload CMS `3.95.0` (`@payloadcms/next`, `@payloadcms/db-postgres`, `@payloadcms/richtext-lexical`)
- **Database:** PostgreSQL on Neon (free tier)
- **Validation:** Zod `4.6.7`
- **Testing:** Vitest `5.1.2` (unit tests) + Playwright `1.65.2` (end-to-end smoke test)
- **Hosting target:** Vercel (Hobby)

No paid services, third-party trackers, email providers, file uploads, payments, or AI APIs are used.

---

## Environment Variables

Copy `.env.example` to `.env.local` and fill in values:

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Neon PostgreSQL **pooled** connection string (`-pooler...sslmode=require`), used at runtime by Payload and Next.js. |
| `DATABASE_URL_UNPOOLED` | Recommended | Neon PostgreSQL **direct/unpooled** connection string, used for migrations and `pg_dump` backups. |
| `PAYLOAD_SECRET` | Yes | Random 32+ byte secret used by Payload for session JWT signing and public form timestamp HMACs. Generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. |
| `SEED_ADMIN_EMAIL` | Optional | Email for `npm run seed:admin` (defaults to `admin@mu-facilitycare.local`). |
| `SEED_ADMIN_PASSWORD` | Optional | Password for `npm run seed:admin` (defaults to `ChangeMe123!` — change immediately after first login). |
| `SEED_ADMIN_NAME` | Optional | Display name for `npm run seed:admin` (defaults to `Team Admin`). |

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure `.env.local`** using `.env.example`.
3. **Seed the initial admin account** (pushes the Payload schema to Neon in dev and creates the first `admin` user idempotently):
   ```bash
   npm run seed:admin
   ```
4. **Seed interview guides (A–E) and questionnaires** (parsed from `seed/instruments.md` into `seed/instruments.json`, plus a Tigrinya sample questionnaire at `/q/tigrinya-sample`):
   ```bash
   npm run seed
   ```
   *(If you edit `seed/instruments.md`, regenerate `seed/instruments.json` first with `npx tsx seed/parse-instruments.ts`.)*
5. **Run locally:**
   ```bash
   npm run dev
   ```
   - Team workspace: `http://localhost:3000/`
   - Payload Admin: `http://localhost:3000/admin`
   - Public student questionnaire: `http://localhost:3000/q/student-survey`
   - Public Tigrinya sample: `http://localhost:3000/q/tigrinya-sample`
   - Remote shared interview: generated per interview as `http://localhost:3000/i/<token>` (choose **Shared link** under Collection mode when creating an interview)
6. **Create team member accounts:**
   Sign in to `/admin` as the seeded `admin`, open **Users**, and create accounts for the other 2–4 teammates with role `member` (or `admin`). Public sign-up is disabled.

---

## Verification Commands

```bash
npm test          # Vitest unit tests (parser, validation/spam, aggregation/CSV, traceability)
npm run typecheck # TypeScript strict check
npm run lint      # ESLint
npm run build     # Production build (uses webpack; see Assumptions)
npm run test:e2e  # Playwright smoke test against built production server
```

---

## Neon & Vercel Deployment Steps

### 1. Neon PostgreSQL Setup
1. Create a free project on [Neon](https://neon.tech) and copy both the **Pooled** connection string (`DATABASE_URL`) and **Direct** connection string (`DATABASE_URL_UNPOOLED`).
2. Run the seed commands locally against your Neon database (or with production env vars):
   ```bash
   npm run seed:admin
   npm run seed
   ```
   *(For production schema migrations without relying on dev `push`, run `npx payload migrate:create` and `npx payload migrate` against `DATABASE_URL_UNPOOLED`.)*

### 2. Vercel (Hobby) Deployment
1. Import the GitHub repository into Vercel (or link with `npx vercel link` after `npx vercel login`).
2. Set the environment variables in Vercel (**Project Settings -> Environment Variables**):
   - `DATABASE_URL`
   - `DATABASE_URL_UNPOOLED`
   - `PAYLOAD_SECRET` (use a fresh production secret, different from local dev)
3. Deploy:
   ```bash
   npx vercel --prod
   ```
4. Verify `/api/health` returns `{"ok":true,...}` and `/q/student-survey` loads cleanly on mobile.

---

## Weekly Backup & Export Instructions

Perform a weekly backup every Friday (or after each field-data batch):

1. **Questionnaire CSV Export (Admin only):**
   - Sign in as an `admin`, open **Questionnaires -> View results -> Export CSV (Admin)** (or `GET /api/questionnaires/<id>/export`).
   - Save the UTF-8 CSV file into your private shared team folder.
2. **Full PostgreSQL Database Backup (`pg_dump`):**
   - Using `DATABASE_URL_UNPOOLED` from Neon:
     ```bash
     pg_dump "$DATABASE_URL_UNPOOLED" --format=custom --no-owner --no-acl -f "backup-$(date +%Y-%m-%d).dump"
     ```
   - Store encrypted/private backups in the team's private folder (never commit `.dump` or `.csv` files containing interview notes to Git).
3. **Neon Branch Snapshot (Optional):**
   - Neon free tier supports creating a point-in-time branch (`neon branches create --name backup-YYYY-MM-DD`) before major edits.

---

## Assumptions Made

1. **Webpack production build (`next build --webpack`):** Next.js `16.5.1` Turbopack production builds on Windows hit symlink/junction permission errors (`os error 5` / `os error 80`) in `.next/node_modules/*` for externalized Payload Postgres dependencies; `"build"` uses `next build --webpack` so local Windows and CI/Vercel builds behave consistently.
2. **Interview `themes` relation:** The data model specifies `themes (relation)` on `Interview` without a separate `Theme` collection, so `Interview.themes` relates directly to `Findings` (`hasMany: true`).
3. **Questionnaire Q8 & Q26 mapping:** In `seed/instruments.md`, Question 8 combines Yes/No with "If no, why not? (Select all)", so it is modeled as a `multi` choice question (`Yes (I reported it)` plus the six `No — ...` reasons) to keep all 33 questions 1:1. Question 26 ("Rank these features...") is modeled as `text` within the 4 supported question types (`single | multi | scale | text`).
4. **Tigrinya sample questionnaire:** Because `seed/instruments.md` is in English, `npm run seed` also seeds an open sample questionnaire at `/q/tigrinya-sample` containing Ge'ez (Tigrinya) questions to verify UTF-8 storage and Ethiopic font fallback rendering.
5. **Campus filter detection:** The results page automatically selects the first `single` question whose text mentions `"campus"` (or `"ካምፓስ"`), falling back to the first `single` question if none matches.
6. **Public spam/replay protection without cookies/IP logging:** `/q/[slug]` uses a hidden honeypot input (`website`), a 32 KB serialized answers payload limit, and an HMAC-signed server render token containing a timestamp plus a one-time nonce. The timestamp requires at least `2000 ms` before submission and expires after 24 hours; the nonce is stored under a unique index on `Responses.submissionNonce`, so replaying a signed token is rejected even inside that window. No IP logging, CAPTCHAs, cookies, or third-party scripts are involved.
7. **Admin-managed accounts:** Public sign-up is disabled; `npm run seed:admin` creates the initial `admin` via Payload Local API, and teammates are created inside `/admin/collections/users`.
8. **Payload `build` vs `dev` schema sync:** Local dev/seed uses Payload's Drizzle schema push; for a brand-new production database, run `npm run seed:admin` / `npm run seed` (or Drizzle migrations) before opening traffic.
9. **Interview question languages:** Interview guides A–D carry optional Amharic translations (`titleAm`, `goalAm`, and per-question `textAm`) loaded from `seed/interview-translations.json` by `npm run seed`. Guide E is English-only and falls back to English. Interviewers toggle English/Amharic in the session; shared-link interviewees pick a language before answering. Answers are always free text and may be written in English, Tigrinya, or Amharic regardless of the question language.
10. **Remote (shared) interviews:** When an interview is created with **Collection mode = Shared link**, a random 64-hex `shareToken` is generated and the interviewer copies the `/i/<token>` link from the session screen. The public page requires consent, at least one answer, and accepts up to 10,000 characters per answer; individual questions are skippable. Submissions mark the interview `complete`, record `submittedAt` and `responseLanguage`, and the interviewer can still review/edit the answers in the session afterwards. The link can be closed from the session with the "Accepting responses (open)" toggle.
