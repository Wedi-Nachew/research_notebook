export type InterviewQuestionLanguage = "en" | "am";

export const INTERVIEW_QUESTION_LANGUAGES: ReadonlyArray<{
  value: InterviewQuestionLanguage;
  label: string;
  nativeLabel: string;
}> = [
  { value: "en", label: "English", nativeLabel: "English" },
  { value: "am", label: "Amharic", nativeLabel: "አማርኛ" },
];

export function isInterviewQuestionLanguage(
  value: unknown,
): value is InterviewQuestionLanguage {
  return value === "en" || value === "am";
}

/**
 * Resolve the text to show for a question in the chosen language. Amharic
 * translations are optional (guide E is English-only today), so the English
 * text is a safe fallback.
 */
export function resolveQuestionText(
  question: { text: string; textAm?: string | null },
  language: InterviewQuestionLanguage,
): string {
  if (language === "am" && question.textAm?.trim()) {
    return question.textAm;
  }
  return question.text;
}

/** True when the chosen language has a translation for a given question. */
export function hasTranslationForLanguage(
  question: { textAm?: string | null },
  language: InterviewQuestionLanguage,
): boolean {
  return language !== "am" || Boolean(question.textAm?.trim());
}
