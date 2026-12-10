import crypto from "node:crypto";
import {
  isInterviewQuestionLanguage,
  type InterviewQuestionLanguage,
} from "./interview-language";

export const SHARE_TOKEN_BYTES = 32;
export const SHARE_TOKEN_PATTERN = /^[a-f0-9]{64}$/;
export const MAX_SHARED_ANSWER_LENGTH = 10000;

export function createInterviewShareToken(): string {
  return crypto.randomBytes(SHARE_TOKEN_BYTES).toString("hex");
}

export function isValidShareToken(token: string): boolean {
  return SHARE_TOKEN_PATTERN.test(token);
}

export function getSharedInterviewPath(token: string): string {
  return `/i/${token}`;
}

export function getSharedInterviewThanksPath(token: string): string {
  return `/i/${token}/thanks`;
}

export interface SharedInterviewQuestionDefinition {
  order: number;
  text: string;
  textAm?: string | null;
}

export interface SharedInterviewAnswer {
  order: number;
  questionText: string;
  questionTextAm: string;
  notes: string;
}

export type ValidateSharedInterviewSubmissionResult =
  | {
      ok: true;
      language: InterviewQuestionLanguage;
      answers: SharedInterviewAnswer[];
    }
  | {
      ok: false;
      error: string;
      fieldErrors?: Record<string, string>;
    };

function readConsent(formData: FormData): boolean {
  const raw = formData.get("consent");
  return raw === "on" || raw === "true" || raw === "1";
}

/**
 * Validate a public (shared-link) interview submission. The interviewee may
 * skip individual questions, but must confirm consent and answer at least one
 * question. Answers are free text, so respondents can write in English,
 * Tigrinya, or Amharic regardless of the language used to show the questions.
 */
export function validateSharedInterviewSubmission(args: {
  formData: FormData;
  questions: SharedInterviewQuestionDefinition[];
}): ValidateSharedInterviewSubmissionResult {
  const { formData, questions } = args;

  if (!readConsent(formData)) {
    return {
      ok: false,
      error: "Please confirm your consent before submitting your answers.",
    };
  }

  const rawLanguage = formData.get("language");
  if (!isInterviewQuestionLanguage(rawLanguage)) {
    return {
      ok: false,
      error: "Please choose English or Amharic before answering.",
    };
  }

  const fieldErrors: Record<string, string> = {};
  const answers: SharedInterviewAnswer[] = [];
  let answeredCount = 0;

  for (const question of questions) {
    const fieldName = `answer_${question.order}`;
    const raw = formData.get(fieldName);
    const notes = typeof raw === "string" ? raw.trim() : "";

    if (notes.length > MAX_SHARED_ANSWER_LENGTH) {
      fieldErrors[fieldName] =
        `Answer must be at most ${MAX_SHARED_ANSWER_LENGTH.toLocaleString()} characters.`;
    } else if (notes.length > 0) {
      answeredCount += 1;
    }

    answers.push({
      order: question.order,
      questionText: question.text,
      questionTextAm: question.textAm?.trim() ?? "",
      notes,
    });
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Please shorten the highlighted answers before submitting.",
      fieldErrors,
    };
  }

  if (answeredCount === 0) {
    return {
      ok: false,
      error: "Please answer at least one question before submitting.",
    };
  }

  return {
    ok: true,
    language: rawLanguage,
    answers,
  };
}
