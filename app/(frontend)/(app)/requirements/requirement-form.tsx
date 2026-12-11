"use client";

import { useActionState } from "react";
import type { RequirementFormState } from "./actions";

interface FindingOption {
  id: number;
  code: string;
  title: string;
}

const initialState: RequirementFormState = { error: null };

export function RequirementForm({
  action,
  findings,
  initialValues,
  submitLabel,
}: {
  action: (
    prevState: RequirementFormState,
    formData: FormData,
  ) => Promise<RequirementFormState>;
  findings: FindingOption[];
  initialValues?: {
    code: string;
    statement: string;
    type: "functional" | "non-functional";
    priority: "must" | "should" | "could" | "wont";
    status: "draft" | "proposed" | "approved" | "deferred";
    selectedFindingIds: number[];
  };
  submitLabel: string;
}) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const selectedSet = new Set(initialValues?.selectedFindingIds ?? []);

  return (
    <form
      action={formAction}
      className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_8px_30px_-24px_rgba(0,0,0,0.35)]"
    >
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="req-code" className="text-sm font-medium text-[var(--text)]">
            Code
          </label>
          <input
            id="req-code"
            name="code"
            type="text"
            required
            defaultValue={initialValues?.code ?? ""}
            placeholder="FR-01"
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-sm text-[var(--text)] focus:border-[var(--ring)]"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="req-type" className="text-sm font-medium text-[var(--text)]">
            Type
          </label>
          <select
            id="req-type"
            name="type"
            defaultValue={initialValues?.type ?? "functional"}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--ring)]"
          >
            <option value="functional">Functional</option>
            <option value="non-functional">Non-Functional</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="req-priority" className="text-sm font-medium text-[var(--text)]">
            Priority (MoSCoW)
          </label>
          <select
            id="req-priority"
            name="priority"
            defaultValue={initialValues?.priority ?? "must"}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--ring)]"
          >
            <option value="must">Must have</option>
            <option value="should">Should have</option>
            <option value="could">Could have</option>
            <option value="wont">Won&apos;t have</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="req-status" className="text-sm font-medium text-[var(--text)]">
            Status
          </label>
          <select
            id="req-status"
            name="status"
            defaultValue={initialValues?.status ?? "draft"}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--ring)]"
          >
            <option value="draft">Draft</option>
            <option value="proposed">Proposed</option>
            <option value="approved">Approved</option>
            <option value="deferred">Deferred</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="req-statement" className="text-sm font-medium text-[var(--text)]">
          Requirement statement
        </label>
        <textarea
          id="req-statement"
          name="statement"
          rows={3}
          required
          defaultValue={initialValues?.statement ?? ""}
          placeholder="e.g. Open faults must remain visible to any coordinator and incoming shift proctor."
          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--ring)]"
        />
      </div>

      {findings.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-medium text-[var(--text)]">
            Linked findings
          </legend>
          <div className="flex flex-wrap gap-2">
            {findings.map((f) => (
              <label
                key={f.id}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-medium text-[var(--text)]"
              >
                <input
                  type="checkbox"
                  name="findings"
                  value={f.id}
                  defaultChecked={selectedSet.has(f.id)}
                />
                <span className="font-mono font-bold">{f.code}</span>
                <span>{f.title}</span>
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
