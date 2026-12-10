"use client";

import { useActionState, useState } from "react";
import { resolveQuestionText } from "@/lib/interview-language";
import { submitSharedInterviewAction } from "./actions";

export interface SharedInterviewQuestion {
  order: number;
  text: string;
  textAm: string;
}

const initialState: SubmitSharedInterviewState = {
  formError: null,
  fieldErrors: {},
};

export interface SubmitSharedInterviewState {
  formError: string | null;
  fieldErrors: Record<string, string>;
}

export function SharedInterviewForm({
  token,
  questions,
}: {
  token: string;
  questions: SharedInterviewQuestion[];
}) {
  const [language, setLanguage] = useState<"en" | "am">("en");
  const [state, formAction, isPending] = useActionState(
    submitSharedInterviewAction,
    initialState,
  );

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="token" value={token} />

      {/* Language selection */}
      <section
        aria-label="Language"
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
      >
        <label
          htmlFor="shared-language"
          className="text-sm font-semibold text-slate-900"
        >
          Choose your language / የእርስዎን ቋንቋ ይምረጡ
        </label>
        <select
          id="shared-language"
          name="language"
          value={language}
          onChange={(e) => setLanguage(e.target.value === "am" ? "am" : "en")}
          className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        >
          <option value="en">English</option>
          <option value="am">አማርኛ (Amharic)</option>
        </select>
        <p className="mt-2 text-xs text-slate-600">
          Questions below will be shown in the language you choose. You may
          answer any question in English, Tigrinya, or Amharic.
        </p>
      </section>

      {state.formError && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {state.formError}
        </div>
      )}

      {/* Questions */}
      <div className="flex flex-col gap-4">
        {questions.map((question) => {
          const text = resolveQuestionText(
            { text: question.text, textAm: question.textAm },
            language,
          );
          const fieldName = `answer_${question.order}`;
          return (
            <section
              key={question.order}
              aria-label={`Question ${question.order}`}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
            >
              <div className="flex items-start gap-2">
                <span className="mt-0.5 shrink-0 rounded-md bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                  {question.order}
                </span>
                <h2 className="text-sm font-semibold leading-snug text-slate-900 sm:text-base">
                  {text}
                </h2>
              </div>
              <div className="mt-3 flex flex-col gap-1.5">
                <label
                  htmlFor={fieldName}
                  className="text-xs font-medium text-slate-600"
                >
                  Your answer (optional)
                </label>
                <textarea
                  id={fieldName}
                  name={fieldName}
                  rows={4}
                  maxLength={10000}
                  placeholder="Type your answer here..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm leading-relaxed text-slate-900"
                />
                {state.fieldErrors[fieldName] && (
                  <p className="text-xs font-medium text-red-700">
                    {state.fieldErrors[fieldName]}
                  </p>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* Consent */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="consent"
            required
            className="mt-1 h-5 w-5 shrink-0 rounded border-slate-400"
          />
          <span className="text-sm text-slate-900">
            I confirm my participation is voluntary, I may skip any question or
            stop at any time, and I understand my answers will be reported
            anonymously without my name.
          </span>
        </label>
      </section>

      <button
        type="submit"
        disabled={isPending}
        className="min-h-12 w-full rounded-xl bg-slate-900 px-6 py-3 text-base font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {isPending ? "Submitting..." : "Submit answers"}
      </button>
    </form>
  );
}
