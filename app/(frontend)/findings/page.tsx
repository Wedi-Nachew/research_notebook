import Link from "next/link";
import { redirect } from "next/navigation";
import { AppNav } from "@/app/(frontend)/components/app-nav";
import { Pagination } from "@/app/(frontend)/components/pagination";
import { parsePageParam } from "@/lib/pagination";
import { getCurrentUser, getPayloadClient } from "@/lib/payload";
import { collectAllPages } from "@/lib/payload-pagination";
import { createFindingAction } from "./actions";
import { FindingForm } from "./finding-form";

export const dynamic = "force-dynamic";

const FINDINGS_PAGE_SIZE = 25;

export default async function FindingsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { page: rawPage } = await searchParams;
  const page = parsePageParam(rawPage);

  const payload = await getPayloadClient();
  const [findingsRes, interviewDocs] = await Promise.all([
    payload.find({
      collection: "findings",
      sort: "code",
      depth: 1,
      limit: FINDINGS_PAGE_SIZE,
      page,
      overrideAccess: true,
    }),
    collectAllPages((interviewPage) =>
      payload.find({
        collection: "interviews",
        sort: "participantCode",
        limit: 200,
        page: interviewPage,
        overrideAccess: true,
      }),
    ),
  ]);

  const lastPage = Math.max(1, findingsRes.totalPages);
  if (page > lastPage) {
    redirect(lastPage === 1 ? "/findings" : `/findings?page=${lastPage}`);
  }

  const interviews = interviewDocs.map((iv) => ({
    id: iv.id,
    participantCode: iv.participantCode,
    campus: iv.campus,
  }));

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <AppNav user={user} active="findings" />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text)]">Findings</h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Synthesize interview evidence into numbered findings (F-01…).
            </p>
          </div>
          <Link
            href="/traceability"
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-2)]"
          >
            View Traceability Matrix
          </Link>
        </div>

        <section aria-labelledby="new-finding-heading" className="flex flex-col gap-3">
          <h2 id="new-finding-heading" className="text-base font-semibold text-[var(--text)]">
            Add finding
          </h2>
          <FindingForm
            action={createFindingAction}
            interviews={interviews}
            submitLabel="Create finding"
          />
        </section>

        <section aria-labelledby="findings-list-heading" className="flex flex-col gap-3">
          <h2 id="findings-list-heading" className="text-base font-semibold text-[var(--text)]">
            Recorded findings ({findingsRes.totalDocs})
          </h2>

          {findingsRes.docs.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-4 py-8 text-center text-sm text-[var(--muted)]">
              No findings yet. Create your first finding above.
            </p>
          ) : (
            <ul className="grid gap-3">
              {findingsRes.docs.map((finding) => {
                const linkedInterviews = (finding.interviews ?? [])
                  .map((iv) =>
                    typeof iv === "object" && iv !== null
                      ? iv.participantCode
                      : `#${iv}`,
                  )
                  .filter(Boolean);

                return (
                  <li
                    key={finding.id}
                    className="flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_8px_30px_-24px_rgba(0,0,0,0.35)] sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                  >
                    <div className="flex max-w-2xl flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-[var(--accent)] px-2 py-0.5 font-mono text-xs font-bold text-white">
                          {finding.code}
                        </span>
                        <h3 className="text-base font-semibold text-[var(--text)]">
                          {finding.title}
                        </h3>
                      </div>
                      <p className="text-sm text-[var(--muted)]">
                        {finding.description}
                      </p>
                      {linkedInterviews.length > 0 && (
                        <p className="mt-1 text-xs text-[var(--muted)]">
                          Interviews: {linkedInterviews.join(", ")}
                        </p>
                      )}
                    </div>

                    <Link
                      href={`/findings/${finding.id}`}
                      className="inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-2)] sm:self-center"
                    >
                      Edit
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}

          <Pagination
            page={findingsRes.page ?? page}
            totalPages={findingsRes.totalPages}
            basePath="/findings"
            label="Findings pagination"
          />
        </section>
      </main>
    </div>
  );
}
