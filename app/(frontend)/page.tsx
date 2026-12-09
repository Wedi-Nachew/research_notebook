import Link from "next/link";
import { redirect } from "next/navigation";
import { AppNav } from "@/app/(frontend)/components/app-nav";
import { getCurrentUser } from "@/lib/payload";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <AppNav user={user} active="home" />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            MU FacilityCare · Phase I
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Requirements Gathering Workspace
          </h1>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-base font-semibold text-slate-900">
              1. Interviews &amp; Guides
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Run structured interviews against Guides A–E with consent gating
              and debounced autosave.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/interviews"
                className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
              >
                Open Interviews
              </Link>
              <Link
                href="/admin/collections/interview-guides"
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
              >
                Edit Guides
              </Link>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-base font-semibold text-slate-900">
              2. Student Questionnaire
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Publish anonymous surveys at /q/[slug], view campus-filtered
              results, and export CSV (admin).
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/questionnaires"
                className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
              >
                Questionnaires &amp; Results
              </Link>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:col-span-2">
            <h2 className="text-base font-semibold text-slate-900">
              3. Findings &amp; Requirements Traceability
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Record findings (F-01…), link them to requirements (FR-01 /
              NFR-01…), and audit coverage gaps in the traceability matrix.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/findings"
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
              >
                Findings
              </Link>
              <Link
                href="/requirements"
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
              >
                Requirements
              </Link>
              <Link
                href="/traceability"
                className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
              >
                Traceability Matrix
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
