export const MAX_QUESTIONNAIRE_SLUG_LENGTH = 120;

/** Lowercase letters/digits separated by single hyphens, e.g. `student-survey`. */
export const QUESTIONNAIRE_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validateQuestionnaireSlug(value: unknown): true | string {
  if (typeof value !== "string" || value.trim().length === 0) {
    return "Slug is required.";
  }

  const slug = value.trim();
  if (slug.length > MAX_QUESTIONNAIRE_SLUG_LENGTH) {
    return `Slug must be ${MAX_QUESTIONNAIRE_SLUG_LENGTH} characters or fewer.`;
  }

  if (!QUESTIONNAIRE_SLUG_PATTERN.test(slug)) {
    return "Use lowercase letters, numbers, and single hyphens (for example: student-survey).";
  }

  return true;
}

/**
 * Single/multi choice questions without options render an empty fieldset. If the
 * question is required, no respondent can ever submit the form.
 */
export function validateQuestionnaireOptions(
  value: unknown,
  questionType: unknown,
): true | string {
  if (questionType !== "single" && questionType !== "multi") {
    return true;
  }

  return Array.isArray(value) && value.length > 0
    ? true
    : "Add at least one option for single or multiple choice questions.";
}
