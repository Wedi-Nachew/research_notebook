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
    <div className="min-h-screen bg-[var(--bg)]">
      <AppNav user={user} active="home" />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10">
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-6 shadow-[0_10px_40px_-30px_rgba(0,0,0,0.35)] sm:px-8 sm:py-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
            MU FacilityCare · Phase I
          </p>
          <h1 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
            Research workspace for practical facility insights.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)] sm:text-base">
            Collect interviews, run surveys, synthesize findings, and trace
            requirements in one consistent workflow.
          </p>
        </section>

        <div className="grid gap-5 sm:grid-cols-2">
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_8px_30px_-24px_rgba(0,0,0,0.35)]">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              Step 1
            </p>
            <h2 className="mt-2 text-lg font-semibold text-[var(--text)]">
              Interviews and guides
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Run guided interviews with consent checkpoints and autosave so
              field notes stay organized.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/interviews"
                className="rounded-md bg-[var(--accent)] px-3.5 py-2 text-sm font-medium text-white hover:bg-[var(--accent-strong)]"
              >
                Open interviews
              </Link>
              <Link
                href="/admin/collections/interview-guides"
                className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-2)]"
              >
                Edit guides
              </Link>
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_8px_30px_-24px_rgba(0,0,0,0.35)]">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              Step 2
            </p>
            <h2 className="mt-2 text-lg font-semibold text-[var(--text)]">
              Student questionnaires
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Publish anonymous surveys, review responses by campus, and export
              data when needed.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/questionnaires"
                className="rounded-md bg-[var(--accent)] px-3.5 py-2 text-sm font-medium text-white hover:bg-[var(--accent-strong)]"
              >
                Questionnaires and results
              </Link>
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_8px_30px_-24px_rgba(0,0,0,0.35)] sm:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              Step 3
            </p>
            <h2 className="mt-2 text-lg font-semibold text-[var(--text)]">
              Findings and traceability
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Turn evidence into findings, connect requirements, and monitor
              coverage gaps before prioritization.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/findings"
                className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-2)]"
              >
                Findings
              </Link>
              <Link
                href="/requirements"
                className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-2)]"
              >
                Requirements
              </Link>
              <Link
                href="/traceability"
                className="rounded-md bg-[var(--accent)] px-3.5 py-2 text-sm font-medium text-white hover:bg-[var(--accent-strong)]"
              >
                Traceability matrix
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
