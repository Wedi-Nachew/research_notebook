import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/payload";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-8 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            MU FacilityCare · Phase I
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Research Notebook
          </h1>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="rounded-md bg-slate-200 px-2.5 py-1 font-medium text-slate-800">
            {user.name || user.email} ({user.role})
          </span>
          <Link
            href="/admin"
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-800 hover:bg-slate-100"
          >
            Payload Admin
          </Link>
        </div>
      </header>

      <main className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">
            1. Interviews &amp; Guides
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Manage interview guides A–E and capture structured field notes without storing real names.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/admin/collections/interviews"
              className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              Open Interviews
            </Link>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">
            2. Student Questionnaire
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Edit the anonymous student survey in Payload Admin and review aggregated results.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/admin/collections/questionnaires"
              className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              Manage Questionnaires
            </Link>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">
            3. Findings &amp; Requirements Traceability
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Link interview evidence (F-01…) to functional and non-functional requirements (FR-01 / NFR-01…).
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/admin"
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
            >
              Open Admin Console
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
