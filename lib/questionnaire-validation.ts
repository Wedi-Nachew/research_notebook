import crypto from "node:crypto";
import { z } from "zod";

export const MIN_FILL_TIME_MS = 2000;
export const FORM_TOKEN_MAX_AGE_MS = 24 * 60 * 60 * 1000;
export const MAX_ANSWERS_BYTES = 32 * 1024;
export const MAX_TEXT_ANSWER_LENGTH = 4000;

const FORM_NONCE_PATTERN = /^[a-f0-9]{32}$/;

export type SurveyQuestionType = "single" | "multi" | "scale" | "text";

export interface SurveyQuestionDef {
  id: string;
  type: SurveyQuestionType;
  text: string;
  required: boolean;
  options: Array<{ label: string }>;
  scaleMinLabel?: string | null;
  scaleMaxLabel?: string | null;
}

export interface SurveySectionDef {
  id: string;
  title: string;
  description?: string | null;
  questions: SurveyQuestionDef[];
}

export type SurveyAnswerValue = string | number | string[];
export type SurveyAnswersMap = Record<string, SurveyAnswerValue>;

export const answersRecordSchema = z.record(
  z.string().min(1).max(100),
  z.union([
    z.string().max(MAX_TEXT_ANSWER_LENGTH),
    z.number().int().min(1).max(5),
    z.array(z.string().max(500)).max(50),
  ]),
);

const publicSubmissionEnvelopeSchema = z.object({
  slug: z.string().trim().min(1).max(120),
  website: z.string().max(500).optional().default(""),
  formToken: z.string().trim().min(1).max(200),
});

export function createFormNonce(): string {
  return crypto.randomBytes(16).toString("hex");
}

/**
 * Signs a timestamp plus a random one-time nonce.
 *
 * The timestamp still enforces minimum fill time and expiry. The nonce makes
 * the token single-use: submissions persist it and a replay with the same
 * token is rejected, even within the 24-hour validity window.
 */
export function signFormTimestamp(
  timestampMs: number,
  secret: string,
  nonce = createFormNonce(),
): string {
  const payload = `${timestampMs}.${nonce}`;
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyFormTimestamp(
  token: string,
  secret: string,
  nowMs = Date.now(),
  minFillTimeMs = MIN_FILL_TIME_MS,
): { ok: true; issuedAt: number; nonce: string } | { ok: false; reason: string } {
  const parts = token.split(".");
  if (parts.length !== 3) {
    return {
      ok: false,
      reason: "This form session is no longer valid. Please reload and submit again.",
    };
  }

  const [rawTs, nonce, providedSig] = parts;
  const issuedAt = Number(rawTs);
  if (!Number.isFinite(issuedAt) || issuedAt <= 0) {
    return { ok: false, reason: "Invalid form timestamp." };
  }

  if (!FORM_NONCE_PATTERN.test(nonce)) {
    return { ok: false, reason: "Invalid form session token." };
  }

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(`${rawTs}.${nonce}`)
    .digest("hex");

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return { ok: false, reason: "Invalid form signature." };
  }

  const elapsed = nowMs - issuedAt;
  if (elapsed < minFillTimeMs) {
    return {
      ok: false,
      reason:
        "Please take a moment to review the questions before submitting.",
    };
  }

  // Reject stale tokens older than 24 hours
  if (elapsed > FORM_TOKEN_MAX_AGE_MS) {
    return {
      ok: false,
      reason: "This form session has expired. Please reload and submit again.",
    };
  }

  return { ok: true, issuedAt, nonce };
}

export interface ValidatePublicSubmissionResult {
  ok: boolean;
  answers?: SurveyAnswersMap;
  fieldErrors?: Record<string, string>;
  formError?: string;
  /** One-time token identifier persisted with the response to block replays. */
  submissionNonce?: string;
}

export function validatePublicSubmission(args: {
  formData: FormData;
  sections: SurveySectionDef[];
  secret: string;
  nowMs?: number;
  minFillTimeMs?: number;
}): ValidatePublicSubmissionResult {
  const { formData, sections, secret, nowMs, minFillTimeMs } = args;

  const envelope = publicSubmissionEnvelopeSchema.safeParse({
    slug: formData.get("slug"),
    website: formData.get("website") ?? "",
    formToken: formData.get("formToken"),
  });

  if (!envelope.success) {
    return { ok: false, formError: "Invalid submission payload." };
  }

  // Honeypot check
  if (envelope.data.website.trim().length > 0) {
    return { ok: false, formError: "Submission could not be accepted." };
  }

  // Minimum fill time check (HMAC-signed timestamp)
  const tsCheck = verifyFormTimestamp(
    envelope.data.formToken,
    secret,
    nowMs,
    minFillTimeMs,
  );
  if (!tsCheck.ok) {
    return { ok: false, formError: tsCheck.reason };
  }

  const answers: SurveyAnswersMap = {};
  const fieldErrors: Record<string, string> = {};

  for (const section of sections) {
    for (const q of section.questions) {
      const fieldName = `q_${q.id}`;
      const allowedOptions = new Set(q.options.map((o) => o.label));

      if (q.type === "single") {
        const raw = formData.get(fieldName);
        const value = typeof raw === "string" ? raw.trim() : "";
        if (!value) {
          if (q.required) {
            fieldErrors[q.id] = "Please select one option.";
          }
          continue;
        }
        if (allowedOptions.size > 0 && !allowedOptions.has(value)) {
          fieldErrors[q.id] = "Selected option is not valid.";
          continue;
        }
        answers[q.id] = value;
      } else if (q.type === "multi") {
        const rawValues = formData
          .getAll(fieldName)
          .filter((v): v is string => typeof v === "string")
          .map((v) => v.trim())
          .filter(Boolean);

        const unique = [...new Set(rawValues)];
        if (unique.length === 0) {
          if (q.required) {
            fieldErrors[q.id] = "Please select at least one option.";
          }
          continue;
        }
        if (
          allowedOptions.size > 0 &&
          unique.some((val) => !allowedOptions.has(val))
        ) {
          fieldErrors[q.id] = "One or more selected options are invalid.";
          continue;
        }
        answers[q.id] = unique;
      } else if (q.type === "scale") {
        const raw = formData.get(fieldName);
        const str = typeof raw === "string" ? raw.trim() : "";
        if (!str) {
          if (q.required) {
            fieldErrors[q.id] = "Please choose a rating from 1 to 5.";
          }
          continue;
        }
        const num = Number(str);
        if (!Number.isInteger(num) || num < 1 || num > 5) {
          fieldErrors[q.id] = "Rating must be an integer between 1 and 5.";
          continue;
        }
        answers[q.id] = num;
      } else {
        const raw = formData.get(fieldName);
        const value = typeof raw === "string" ? raw.trim() : "";
        if (!value) {
          if (q.required) {
            fieldErrors[q.id] = "Please enter an answer.";
          }
          continue;
        }
        if (value.length > MAX_TEXT_ANSWER_LENGTH) {
          fieldErrors[q.id] =
            `Answer must be at most ${MAX_TEXT_ANSWER_LENGTH} characters.`;
          continue;
        }
        answers[q.id] = value;
      }
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      fieldErrors,
      formError: "Please check the highlighted required questions below.",
    };
  }

  const recordCheck = answersRecordSchema.safeParse(answers);
  if (!recordCheck.success) {
    return { ok: false, formError: "Submitted answers failed validation." };
  }

  const serializedBytes = Buffer.byteLength(
    JSON.stringify(recordCheck.data),
    "utf8",
  );
  if (serializedBytes > MAX_ANSWERS_BYTES) {
    return {
      ok: false,
      formError: "Your response exceeds the maximum allowed size.",
    };
  }

  return {
    ok: true,
    answers: recordCheck.data,
    submissionNonce: tsCheck.nonce,
  };
}
