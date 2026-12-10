import { describe, expect, it } from "vitest";
import {
  validateQuestionnaireOptions,
  validateQuestionnaireSlug,
} from "../lib/questionnaire-schema";

describe("validateQuestionnaireSlug", () => {
  it("accepts lowercase hyphenated slugs", () => {
    expect(validateQuestionnaireSlug("student-survey")).toBe(true);
    expect(validateQuestionnaireSlug("tigrinya-sample-2")).toBe(true);
  });

  it("rejects empty, uppercase, spaced, and slash-containing slugs", () => {
    expect(validateQuestionnaireSlug("")).toBe("Slug is required.");
    expect(validateQuestionnaireSlug("Student-Survey")).toContain("lowercase");
    expect(validateQuestionnaireSlug("student survey")).toContain("lowercase");
    expect(validateQuestionnaireSlug("student/survey")).toContain("lowercase");
    expect(validateQuestionnaireSlug("student--survey")).toContain("lowercase");
  });

  it("rejects slugs longer than the public URL segment limit", () => {
    expect(validateQuestionnaireSlug("a".repeat(121))).toContain("120");
  });
});

describe("validateQuestionnaireOptions", () => {
  it("requires options for single and multiple choice questions", () => {
    expect(validateQuestionnaireOptions([], "single")).toContain(
      "at least one option",
    );
    expect(validateQuestionnaireOptions(undefined, "multi")).toContain(
      "at least one option",
    );
  });

  it("allows empty options for scale and text questions", () => {
    expect(validateQuestionnaireOptions([], "scale")).toBe(true);
    expect(validateQuestionnaireOptions(undefined, "text")).toBe(true);
  });

  it("accepts choice questions that have options", () => {
    expect(validateQuestionnaireOptions([{ label: "Yes" }], "single")).toBe(
      true,
    );
    expect(
      validateQuestionnaireOptions([{ label: "Water" }], "multi"),
    ).toBe(true);
  });
});
