"use client";

import { useActionState } from "react";
import type { FindingFormState } from "./actions";

interface InterviewOption {
  id: number;
  participantCode: string;
  campus: string;
}

const initialState: FindingFormState = { error: null };

export function FindingForm({
  action,
  interviews,
  initialValues,
  submitLabel,
}: {
  action: (
    prevState: FindingFormState,
    formData: FormData,
  ) => Promise<FindingFormState>;
  interviews: InterviewOption[];
  initialValues?: {
    code: string;
    title: string;
    description: string;
    notes: string;
    selectedInterviewIds: number[];
  };
  submitLabel: string;
}) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const selectedSet = new Set(initialValues?.selectedInterviewIds ?? []);

  return (
    <form
      action={formAction}
      className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_8px_30px_-24px_rgba(0,0,0,0.35)]"
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="finding-code" className="text-sm font-medium text-[var(--text)]">
            Code
          </label>
          <input
            id="finding-code"
            name="code"
            type="text"
            required
            defaultValue={initialValues?.code ?? ""}
            placeholder="F-01"
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-sm text-[var(--text)] focus:border-[var(--ring)]"
          />
        </div>

        <div className="flex flex-col gap-1 sm:col-span-2">
          <label htmlFor="finding-title" className="text-sm font-medium text-[var(--text)]">
            Title
          </label>
          <input
            id="finding-title"
            name="title"
            type="text"
            required
            defaultValue={initialValues?.title ?? ""}
            placeholder="e.g. Proctors lose faults at shift handover"
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--ring)]"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="finding-description" className="text-sm font-medium text-[var(--text)]">
          Description
        </label>
        <textarea
          id="finding-description"
          name="description"
          rows={3}
          required
          defaultValue={initialValues?.description ?? ""}
          placeholder="Evidence and summary of what interviews/observations showed..."
          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--ring)]"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="finding-notes" className="text-sm font-medium text-[var(--text)]">
          Notes (optional)
        </label>
        <textarea
          id="finding-notes"
          name="notes"
          rows={2}
          defaultValue={initialValues?.notes ?? ""}
          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--ring)]"
        />
      </div>

      {interviews.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-medium text-[var(--text)]">
            Supporting interviews
          </legend>
          <div className="flex flex-wrap gap-2">
            {interviews.map((iv) => (
              <label
                key={iv.id}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-medium text-[var(--text)]"
              >
                <input
                  type="checkbox"
                  name="interviews"
                  value={iv.id}
                  defaultChecked={selectedSet.has(iv.id)}
                />
                <span className="font-mono">{iv.participantCode}</span>
                <span className="text-[var(--muted)]">({iv.campus})</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {state.error && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {state.error}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-strong)] disabled:opacity-50"
        >
          {isPending ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
