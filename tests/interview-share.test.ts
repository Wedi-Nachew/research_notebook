import { describe, expect, it } from "vitest";
import {
  createInterviewShareToken,
  getSharedInterviewPath,
  getSharedInterviewThanksPath,
  isValidShareToken,
  validateSharedInterviewSubmission,
  type SharedInterviewQuestionDefinition,
} from "../lib/interview-share";

const SAMPLE_QUESTIONS: SharedInterviewQuestionDefinition[] = [
  {
    order: 1,
    text: "What are the main responsibilities of this office?",
    textAm: "የዚህ ክፍል ዋና ዋና ኃላፊነቶች ምንድን ናቸው?",
  },
  {
    order: 2,
    text: "How are faults grouped?",
    textAm: "",
  },
];

function makeFormData(overrides?: {
  language?: string;
  answers?: Record<number, string>;
  consent?: string;
}): FormData {
  const fd = new FormData();
  fd.set("token", "abc");
  fd.set("language", overrides?.language ?? "en");
  fd.set("consent", overrides?.consent ?? "on");
  for (const [order, text] of Object.entries(overrides?.answers ?? {})) {
    fd.set(`answer_${order}`, text);
  }
  return fd;
}

describe("createInterviewShareToken", () => {
  it("creates a 64-char hex token that passes isValidShareToken", () => {
    const token = createInterviewShareToken();
    expect(token).toMatch(/^[a-f0-9]{64}$/);
    expect(isValidShareToken(token)).toBe(true);
  });

  it("creates a unique token each time", () => {
    expect(createInterviewShareToken()).not.toBe(createInterviewShareToken());
  });
});

describe("isValidShareToken", () => {
  it("rejects malformed tokens", () => {
    expect(isValidShareToken("")).toBe(false);
    expect(isValidShareToken("short")).toBe(false);
    expect(isValidShareToken("Z".repeat(64))).toBe(false);
    expect(isValidShareToken("a".repeat(63))).toBe(false);
    expect(isValidShareToken("a".repeat(65))).toBe(false);
  });
});

describe("shared interview paths", () => {
  it("builds the public form and thanks paths from a token", () => {
    const token = createInterviewShareToken();
    expect(getSharedInterviewPath(token)).toBe(`/i/${token}`);
    expect(getSharedInterviewThanksPath(token)).toBe(`/i/${token}/thanks`);
  });
});

describe("validateSharedInterviewSubmission", () => {
  it("accepts a valid submission with answers in any language", () => {
    const fd = makeFormData({
      answers: { 1: "በስልክ ሪፖርት ይደርሳሉ", 2: "By category and priority" },
    });
    const res = validateSharedInterviewSubmission({
      formData: fd,
      questions: SAMPLE_QUESTIONS,
    });

    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.language).toBe("en");
    expect(res.answers).toHaveLength(2);
    expect(res.answers[0]).toEqual({
      order: 1,
      questionText: "What are the main responsibilities of this office?",
      questionTextAm: "የዚህ ክፍል ዋና ዋና ኃላፊነቶች ምንድን ናቸው?",
      notes: "በስልክ ሪፖርት ይደርሳሉ",
    });
  });

  it("accepts Amharic as the question language", () => {
    const fd = makeFormData({
      language: "am",
      answers: { 1: "አንድ መልስ" },
    });
    const res = validateSharedInterviewSubmission({
      formData: fd,
      questions: SAMPLE_QUESTIONS,
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.language).toBe("am");
  });

  it("rejects when consent is not confirmed", () => {
    const fd = makeFormData({ answers: { 1: "x" }, consent: "" });
    const res = validateSharedInterviewSubmission({
      formData: fd,
      questions: SAMPLE_QUESTIONS,
    });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toContain("consent");
  });

  it("rejects when no language is selected", () => {
    const fd = makeFormData({ answers: { 1: "x" }, language: "" });
    const res = validateSharedInterviewSubmission({
      formData: fd,
      questions: SAMPLE_QUESTIONS,
    });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toContain("choose English or Amharic");
  });

  it("rejects when no question is answered", () => {
    const fd = makeFormData({ answers: {} });
    const res = validateSharedInterviewSubmission({
      formData: fd,
      questions: SAMPLE_QUESTIONS,
    });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toContain("at least one question");
  });

  it("accepts a submission that skips individual questions", () => {
    const fd = makeFormData({ answers: { 1: "Only the first question" } });
    const res = validateSharedInterviewSubmission({
      formData: fd,
      questions: SAMPLE_QUESTIONS,
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.answers).toHaveLength(2);
    expect(res.answers[1].notes).toBe("");
  });

  it("flags answers that exceed the maximum length", () => {
    const fd = makeFormData({
      answers: { 1: "a".repeat(10_001) },
    });
    const res = validateSharedInterviewSubmission({
      formData: fd,
      questions: SAMPLE_QUESTIONS,
    });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.fieldErrors?.["answer_1"]).toBeTruthy();
  });
});
