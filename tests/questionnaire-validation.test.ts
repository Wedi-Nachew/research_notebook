import { describe, expect, it } from "vitest";
import {
  MAX_ANSWERS_BYTES,
  signFormTimestamp,
  validatePublicSubmission,
  verifyFormTimestamp,
  type SurveySectionDef,
} from "../lib/questionnaire-validation";

const SECRET = "test-secret-for-unit-tests-12345";

const SAMPLE_SECTIONS: SurveySectionDef[] = [
  {
    id: "sec-1",
    title: "About",
    questions: [
      {
        id: "q-01",
        type: "single",
        text: "Campus",
        required: true,
        options: [{ label: "Endayesus" }, { label: "Ayder" }],
      },
      {
        id: "q-02",
        type: "multi",
        text: "Fault types",
        required: false,
        options: [{ label: "Water" }, { label: "Electricity" }],
      },
      {
        id: "q-03",
        type: "scale",
        text: "Severity",
        required: true,
        options: [],
      },
      {
        id: "q-04",
        type: "text",
        text: "Comments",
        required: false,
        options: [],
      },
    ],
  },
];

function makeBaseFormData(issuedAtMs: number): FormData {
  const fd = new FormData();
  fd.set("slug", "student-survey");
  fd.set("website", "");
  fd.set("formToken", signFormTimestamp(issuedAtMs, SECRET));
  return fd;
}

describe("validatePublicSubmission", () => {
  it("accepts a valid submission with all four question types", () => {
    const issued = 1_700_000_000_000;
    const fd = makeBaseFormData(issued);
    fd.set("q_q-01", "Endayesus");
    fd.append("q_q-02", "Water");
    fd.append("q_q-02", "Electricity");
    fd.set("q_q-03", "4");
    fd.set("q_q-04", "ብዙሕ ጽቡቕ");

    const res = validatePublicSubmission({
      formData: fd,
      sections: SAMPLE_SECTIONS,
      secret: SECRET,
      nowMs: issued + 5000,
    });

    expect(res.ok).toBe(true);
    expect(res.answers).toEqual({
      "q-01": "Endayesus",
      "q-02": ["Water", "Electricity"],
      "q-03": 4,
      "q-04": "ብዙሕ ጽቡቕ",
    });
  });

  it("rejects missing required fields with fieldErrors", () => {
    const issued = 1_700_000_000_000;
    const fd = makeBaseFormData(issued);
    const res = validatePublicSubmission({
      formData: fd,
      sections: SAMPLE_SECTIONS,
      secret: SECRET,
      nowMs: issued + 5000,
    });

    expect(res.ok).toBe(false);
    expect(res.fieldErrors?.["q-01"]).toBeTruthy();
    expect(res.fieldErrors?.["q-03"]).toBeTruthy();
  });

  it("rejects honeypot spam submissions", () => {
    const issued = 1_700_000_000_000;
    const fd = makeBaseFormData(issued);
    fd.set("website", "https://spam.example.com");
    fd.set("q_q-01", "Endayesus");
    fd.set("q_q-03", "3");

    const res = validatePublicSubmission({
      formData: fd,
      sections: SAMPLE_SECTIONS,
      secret: SECRET,
      nowMs: issued + 5000,
    });

    expect(res.ok).toBe(false);
    expect(res.formError).toBeTruthy();
  });

  it("rejects submissions faster than minimum fill time", () => {
    const issued = 1_700_000_000_000;
    const fd = makeBaseFormData(issued);
    fd.set("q_q-01", "Endayesus");
    fd.set("q_q-03", "3");

    const res = validatePublicSubmission({
      formData: fd,
      sections: SAMPLE_SECTIONS,
      secret: SECRET,
      nowMs: issued + 500,
    });

    expect(res.ok).toBe(false);
    expect(res.formError).toContain("moment");
  });

  it("rejects tampered form tokens", () => {
    const issued = 1_700_000_000_000;
    const fd = makeBaseFormData(issued);
    fd.set("formToken", `${issued}.deadbeef`);
    fd.set("q_q-01", "Endayesus");
    fd.set("q_q-03", "3");

    const res = validatePublicSubmission({
      formData: fd,
      sections: SAMPLE_SECTIONS,
      secret: SECRET,
      nowMs: issued + 5000,
    });

    expect(res.ok).toBe(false);
  });

  it("returns the one-time nonce used to sign the form token", () => {
    const issued = 1_700_000_000_000;
    const fd = makeBaseFormData(issued);
    fd.set("q_q-01", "Endayesus");
    fd.set("q_q-03", "3");

    const res = validatePublicSubmission({
      formData: fd,
      sections: SAMPLE_SECTIONS,
      secret: SECRET,
      nowMs: issued + 5000,
    });

    expect(res.ok).toBe(true);
    expect(res.submissionNonce).toMatch(/^[a-f0-9]{32}$/);
  });

  it("rejects legacy two-part tokens without a nonce", () => {
    const issued = 1_700_000_000_000;
    const fd = makeBaseFormData(issued);
    fd.set("formToken", `${issued}.deadbeef`);
    fd.set("q_q-01", "Endayesus");
    fd.set("q_q-03", "3");

    const res = validatePublicSubmission({
      formData: fd,
      sections: SAMPLE_SECTIONS,
      secret: SECRET,
      nowMs: issued + 5000,
    });

    expect(res.ok).toBe(false);
    expect(res.formError).toContain("reload");
  });

  it("rejects payloads exceeding MAX_ANSWERS_BYTES", () => {
    const manyTextSections: SurveySectionDef[] = [
      {
        id: "sec-big",
        title: "Big",
        questions: Array.from({ length: 12 }, (_, i) => ({
          id: `t-${i}`,
          type: "text" as const,
          text: `Q${i}`,
          required: false,
          options: [],
        })),
      },
    ];
    const issued = 1_700_000_000_000;
    const fd = makeBaseFormData(issued);
    for (let i = 0; i < 12; i++) {
      fd.set(`q_t-${i}`, "a".repeat(3500));
    }
    expect(MAX_ANSWERS_BYTES).toBe(32 * 1024);

    const res = validatePublicSubmission({
      formData: fd,
      sections: manyTextSections,
      secret: SECRET,
      nowMs: issued + 5000,
    });

    expect(res.ok).toBe(false);
    expect(res.formError).toContain("maximum allowed size");
  });
});

describe("form token nonces", () => {
  it("embeds a different nonce each time the same timestamp is signed", () => {
    const issued = 1_700_000_000_000;
    const first = signFormTimestamp(issued, SECRET);
    const second = signFormTimestamp(issued, SECRET);

    expect(first).not.toBe(second);

    const firstCheck = verifyFormTimestamp(first, SECRET, issued + 5000);
    const secondCheck = verifyFormTimestamp(second, SECRET, issued + 5000);

    expect(firstCheck.ok).toBe(true);
    expect(secondCheck.ok).toBe(true);
    if (!firstCheck.ok || !secondCheck.ok) return;

    expect(firstCheck.nonce).toMatch(/^[a-f0-9]{32}$/);
    expect(firstCheck.nonce).not.toBe(secondCheck.nonce);
  });
});
