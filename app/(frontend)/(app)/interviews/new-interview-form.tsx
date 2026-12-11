"use client";

import { useActionState } from "react";
import { createInterviewAction, type CreateInterviewState } from "./actions";

interface GuideOption {
  id: number;
  title: string;
  group: string;
}

const initialState: CreateInterviewState = { error: null };

export function NewInterviewForm({
  guides,
  defaultDate,
  defaultInterviewers,
}: {
  guides: GuideOption[];
  defaultDate: string;
  defaultInterviewers: string;
}) {
  const [state, formAction, isPending] = useActionState(
    createInterviewAction,
    initialState,
  );

  return (
    <form
      action={formAction}
      className="grid min-w-0 gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_8px_30px_-24px_rgba(0,0,0,0.35)] sm:grid-cols-2"
    >
      <div className="sm:col-span-2">
        <h2 className="text-base font-semibold text-[var(--text)]">
          Start a new interview session
        </h2>
        <p className="mt-0.5 text-xs text-[var(--muted)]">
          Use an anonymized participant code (e.g. P-A-01). Never enter real
          names.
        </p>
      </div>

      <div className="flex min-w-0 flex-col gap-1">
        <label
          htmlFor="participantCode"
          className="text-sm font-medium text-[var(--text)]"
        >
          Participant code
        </label>
        <input
          id="participantCode"
          name="participantCode"
          type="text"
          required
          placeholder="P-A-01"
          className="w-full min-w-0 max-w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:border-[var(--ring)]"
        />
        <span className="text-xs text-[var(--muted)]">
          Format: P-[Group]-[Number], never a real name.
        </span>
      </div>

      <div className="flex min-w-0 flex-col gap-1">
        <label htmlFor="guideId" className="text-sm font-medium text-[var(--text)]">
          Interview guide
        </label>
        <select
          id="guideId"
          name="guideId"
          required
          defaultValue={guides[0]?.id ?? ""}
          className="w-full min-w-0 max-w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--ring)]"
        >
          {guides.map((g) => (
            <option key={g.id} value={g.id}>
              {g.title}
            </option>
          ))}
        </select>
      </div>

      <div className="flex min-w-0 flex-col gap-1">
        <label htmlFor="campus" className="text-sm font-medium text-[var(--text)]">
          Campus
        </label>
        <input
          id="campus"
          name="campus"
          type="text"
          required
          placeholder="Endayesus / Adi Haki / Ayder / Kalamino"
          className="w-full min-w-0 max-w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:border-[var(--ring)]"
        />
      </div>

      <div className="flex min-w-0 flex-col gap-1">
        <label
          htmlFor="participantRole"
          className="text-sm font-medium text-[var(--text)]"
        >
          Participant role
        </label>
        <input
          id="participantRole"
          name="participantRole"
          type="text"
          required
          placeholder="e.g. Dormitory Proctor"
          className="w-full min-w-0 max-w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:border-[var(--ring)]"
        />
      </div>

      <div className="flex min-w-0 flex-col gap-1">
        <label htmlFor="date" className="text-sm font-medium text-[var(--text)]">
          Date
        </label>
        <input
          id="date"
          name="date"
          type="date"
          required
          defaultValue={defaultDate}
          className="w-full min-w-0 max-w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--ring)]"
        />
      </div>

      <div className="flex min-w-0 flex-col gap-1">
        <label
          htmlFor="interviewers"
          className="text-sm font-medium text-[var(--text)]"
        >
          Interviewers
        </label>
        <input
          id="interviewers"
          name="interviewers"
          type="text"
          required
          defaultValue={defaultInterviewers}
          placeholder="e.g. Team Member A, B"
          className="w-full min-w-0 max-w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:border-[var(--ring)]"
        />
      </div>

      <fieldset className="flex flex-col gap-2 sm:col-span-2">
        <legend className="text-sm font-medium text-[var(--text)]">
          Collection mode
        </legend>
        <p className="text-xs text-[var(--muted)]">
          Choose how answers are collected. For interviews that are hard to
          reach in person, create a shared link and let the interviewee answer
          the questions remotely.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="flex min-w-0 cursor-pointer items-start gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[var(--text)] has-checked:border-[var(--accent)] has-checked:bg-[var(--surface-2)]">
            <input
              type="radio"
              name="collectionMode"
              value="in-person"
              defaultChecked
              className="mt-0.5 h-4 w-4 shrink-0 border-[var(--border)]"
            />
            <span className="min-w-0 break-words">
              <span className="block font-medium">In person</span>
              <span className="block text-xs text-[var(--muted)]">
                Interviewer records notes in the session screen.
              </span>
            </span>
          </label>
          <label className="flex min-w-0 cursor-pointer items-start gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[var(--text)] has-checked:border-[var(--accent)] has-checked:bg-[var(--surface-2)]">
            <input
              type="radio"
              name="collectionMode"
              value="shared"
              className="mt-0.5 h-4 w-4 shrink-0 border-[var(--border)]"
            />
            <span className="min-w-0 break-words">
              <span className="block font-medium">Shared link</span>
              <span className="block text-xs text-[var(--muted)]">
                Interviewee opens a public link, picks a language, and answers
                the questions themselves.
              </span>
            </span>
          </label>
        </div>
      </fieldset>

      {state.error && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2"
        >
          {state.error}
        </p>
      )}

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={isPending || guides.length === 0}
          className="rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-strong)] disabled:opacity-50"
        >
          {isPending ? "Creating..." : "Create & open session"}
        </button>
      </div>
    </form>
  );
}
