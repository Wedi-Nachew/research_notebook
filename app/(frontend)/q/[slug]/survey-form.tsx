"use client";

import { createContext, useActionState, useContext } from "react";
import {
  submitQuestionnaireAction,
  type SubmitQuestionnaireState,
} from "./actions";

const initialState: SubmitQuestionnaireState = {
  formError: null,
  fieldErrors: {},
};

const FieldErrorsContext = createContext<Record<string, string>>({});

export function QuestionFieldError({ questionId }: { questionId: string }) {
  const fieldErrors = useContext(FieldErrorsContext);
  const message = fieldErrors[questionId];
  if (!message) return null;
  return (
    <p id={`err-${questionId}`} className="text-xs font-medium text-red-700">
      {message}
    </p>
  );
}

export function PublicSurveyForm({
  slug,
  formToken,
  children,
}: {
  slug: string;
  formToken: string;
  children: React.ReactNode;
}) {
  const [state, formAction, isPending] = useActionState(
    submitQuestionnaireAction,
    initialState,
  );

  return (
    <FieldErrorsContext.Provider value={state.fieldErrors}>
      <form action={formAction} noValidate className="flex flex-col gap-6">
        <input type="hidden" name="slug" value={slug} />
        <input type="hidden" name="formToken" value={formToken} />

        {/* Honeypot field for spam bots */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden"
        >
          <label htmlFor="website-hp">Leave this field empty</label>
          <input
            id="website-hp"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        {state.formError && (
          <div
            role="alert"
            className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          >
            {state.formError}
          </div>
        )}

        {children}

        <div className="flex flex-col gap-2">
          <button
            type="submit"
            disabled={isPending}
            className="min-h-12 w-full rounded-xl bg-slate-900 px-6 py-3 text-base font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {isPending ? "Submitting..." : "Submit anonymous response"}
          </button>
          <p className="text-center text-xs text-slate-500">
            Questions marked{" "}
            <span className="font-semibold text-red-700">*</span> are required.
          </p>
        </div>
      </form>
    </FieldErrorsContext.Provider>
  );
}
