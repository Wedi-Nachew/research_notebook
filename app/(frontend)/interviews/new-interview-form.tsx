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
      className="grid gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_8px_30px_-24px_rgba(0,0,0,0.35)] sm:grid-cols-2"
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

      <div className="flex flex-col gap-1">
        <label
          htmlFor="participantCode"
          className="text-sm font-medium text-slate-800"
        >
          Participant code
        </label>
        <input
          id="participantCode"
          name="participantCode"
          type="text"
          required
          placeholder="P-A-01"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        />
        <span className="text-xs text-slate-500">
          Format: P-[Group]-[Number], never a real name.
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="guideId" className="text-sm font-medium text-slate-800">
          Interview guide
        </label>
        <select
          id="guideId"
          name="guideId"
          required
          defaultValue={guides[0]?.id ?? ""}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        >
          {guides.map((g) => (
            <option key={g.id} value={g.id}>
              {g.title}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="campus" className="text-sm font-medium text-slate-800">
          Campus
        </label>
        <input
          id="campus"
          name="campus"
          type="text"
          required
          placeholder="Endayesus / Adi Haki / Ayder / Kalamino"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="participantRole"
          className="text-sm font-medium text-slate-800"
        >
          Participant role
        </label>
        <input
          id="participantRole"
          name="participantRole"
          type="text"
          required
          placeholder="e.g. Dormitory Proctor"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="date" className="text-sm font-medium text-slate-800">
          Date
        </label>
        <input
          id="date"
          name="date"
          type="date"
          required
          defaultValue={defaultDate}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="interviewers"
          className="text-sm font-medium text-slate-800"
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
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        />
      </div>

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
          className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {isPending ? "Creating..." : "Create & open session"}
        </button>
      </div>
    </form>
  );
}
