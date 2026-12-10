import Link from "next/link";
import { redirect } from "next/navigation";
import { AppNav } from "@/app/(frontend)/components/app-nav";
import { Pagination } from "@/app/(frontend)/components/pagination";
import { parsePageParam } from "@/lib/pagination";
import { getCurrentUser, getPayloadClient } from "@/lib/payload";
import { collectAllPages } from "@/lib/payload-pagination";
import { buildTraceabilityMatrix } from "@/lib/traceability";

export const dynamic = "force-dynamic";

const MATRIX_PAGE_SIZE = 50;

export default async function TraceabilityPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { page: rawPage } = await searchParams;
  const requestedPage = parsePageParam(rawPage);

  const payload = await getPayloadClient();
  const [findingDocs, requirementDocs] = await Promise.all([
    collectAllPages((page) =>
      payload.find({
        collection: "findings",
        sort: "code",
        depth: 1,
        limit: 200,
        page,
        overrideAccess: true,
      }),
    ),
    collectAllPages((page) =>
      payload.find({
        collection: "requirements",
        sort: "code",
        depth: 0,
        limit: 200,
        page,
        overrideAccess: true,
      }),
    ),
  ]);

  const matrix = buildTraceabilityMatrix(
    findingDocs.map((f) => ({
      id: f.id,
      code: f.code,
      title: f.title,
      description: f.description,
      interviewCodes: (f.interviews ?? [])
        .map((iv) =>
          typeof iv === "object" && iv !== null
            ? iv.participantCode
            : `#${iv}`,
        )
        .filter(Boolean),
    })),
    requirementDocs.map((r) => ({
      id: r.id,
      code: r.code,
      statement: r.statement,
      type: r.type,
      priority: r.priority,
      status: r.status,
      findingIds: (r.findings ?? [])
        .map((f) => (typeof f === "object" && f !== null ? f.id : Number(f)))
        .filter((n) => Number.isInteger(n) && n > 0),
    })),
  );

  const totalPages = Math.max(
    1,
    Math.ceil(matrix.rows.length / MATRIX_PAGE_SIZE),
  );
  const page = Math.min(requestedPage, totalPages);
  const visibleRows = matrix.rows.slice(
    (page - 1) * MATRIX_PAGE_SIZE,
    page * MATRIX_PAGE_SIZE,
  );

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <AppNav user={user} active="traceability" />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text)]">
              Traceability Matrix
            </h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Maps research findings to requirements and highlights coverage gaps.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/findings"
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-2)]"
            >
              Manage Findings
            </Link>
            <Link
              href="/requirements"
              className="rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-strong)]"
            >
              Manage Requirements
            </Link>
          </div>
        </div>

        {/* Summary KPIs */}
        <section aria-label="Coverage summary" className="grid gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-xs font-medium text-[var(--muted)]">Total Findings</p>
            <p className="mt-1 text-2xl font-bold text-[var(--text)]">
              {matrix.summary.totalFindings}
            </p>
          </div>
          <div
            className={
              matrix.summary.findingsWithoutRequirement > 0
                ? "rounded-xl border border-amber-300 bg-amber-50 p-4"
                : "rounded-xl border border-emerald-200 bg-emerald-50 p-4"
            }
          >
            <p className="text-xs font-medium text-slate-700">
              Findings with no requirement
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {matrix.summary.findingsWithoutRequirement}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-xs font-medium text-[var(--muted)]">
              Total Requirements
            </p>
            <p className="mt-1 text-2xl font-bold text-[var(--text)]">
              {matrix.summary.totalRequirements}
            </p>
          </div>
          <div
            className={
              matrix.summary.requirementsWithoutFinding > 0
                ? "rounded-xl border border-amber-300 bg-amber-50 p-4"
                : "rounded-xl border border-emerald-200 bg-emerald-50 p-4"
            }
          >
            <p className="text-xs font-medium text-slate-700">
              Requirements with no finding
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {matrix.summary.requirementsWithoutFinding}
            </p>
          </div>
        </section>

        {/* Findings -> Requirements Matrix */}
        <section
          aria-labelledby="matrix-table-heading"
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_8px_30px_-24px_rgba(0,0,0,0.35)]"
        >
          <div className="border-b border-[var(--border)] px-5 py-4">
            <h2
              id="matrix-table-heading"
              className="text-base font-semibold text-[var(--text)]"
            >
              Findings &rarr; Requirements
            </h2>
          </div>

          {matrix.rows.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-600">
              No findings recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
                    <th className="px-4 py-3 font-semibold">Finding</th>
                    <th className="px-4 py-3 font-semibold">Evidence</th>
                    <th className="px-4 py-3 font-semibold">
                      Requirements answering it
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {visibleRows.map((row) => (
                    <tr key={row.finding.id} className="align-top">
                      <td className="px-4 py-3">
                        <Link
                          href={`/findings/${row.finding.id}`}
                          className="font-mono text-xs font-bold text-blue-700 hover:underline"
                        >
                          {row.finding.code}
                        </Link>
                        <p className="mt-0.5 font-medium text-slate-900">
                          {row.finding.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {row.finding.description}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {row.finding.interviewCodes.length > 0
                          ? row.finding.interviewCodes.join(", ")
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        {row.hasNoRequirement ? (
                          <span className="inline-block rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">
                            Flag: No requirement linked
                          </span>
                        ) : (
                          <ul className="flex flex-col gap-2">
                            {row.requirements.map((req) => (
                              <li key={req.id} className="text-xs">
                                <Link
                                  href={`/requirements/${req.id}`}
                                  className="font-mono font-bold text-blue-700 hover:underline"
                                >
                                  {req.code}
                                </Link>{" "}
                                <span className="rounded bg-slate-100 px-1.5 py-0.5 uppercase text-slate-700">
                                  {req.priority}
                                </span>
                                <p className="mt-0.5 text-slate-700">
                                  {req.statement}
                                </p>
                              </li>
                            ))}
                          </ul>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="px-4 py-4">
            <Pagination
              page={page}
              totalPages={totalPages}
              basePath="/traceability"
              label="Traceability matrix pagination"
            />
          </div>
        </section>

        {/* Orphan Requirements (no finding linked) */}
        <section
          aria-labelledby="orphan-reqs-heading"
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_8px_30px_-24px_rgba(0,0,0,0.35)]"
        >
          <h2
            id="orphan-reqs-heading"
            className="text-base font-semibold text-[var(--text)]"
          >
            Requirements with no finding ({matrix.orphanRequirements.length})
          </h2>

          {matrix.orphanRequirements.length === 0 ? (
            <p className="mt-2 text-sm text-emerald-700">
              Every requirement is backed by at least one finding.
            </p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2">
              {matrix.orphanRequirements.map((req) => (
                <li
                  key={req.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-amber-950">
                        {req.code}
                      </span>
                      <span className="rounded bg-amber-200/80 px-2 py-0.5 text-xs font-semibold text-amber-950">
                        Flag: No finding linked
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-800">{req.statement}</p>
                  </div>
                  <Link
                    href={`/requirements/${req.id}`}
                    className="rounded-md border border-amber-400 bg-white px-3 py-1 text-xs font-medium text-slate-900 hover:bg-amber-100"
                  >
                    Link finding
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
