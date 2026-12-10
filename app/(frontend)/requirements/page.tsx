import Link from "next/link";
import { redirect } from "next/navigation";
import { AppNav } from "@/app/(frontend)/components/app-nav";
import { Pagination } from "@/app/(frontend)/components/pagination";
import { parsePageParam } from "@/lib/pagination";
import { getCurrentUser, getPayloadClient } from "@/lib/payload";
import { collectAllPages } from "@/lib/payload-pagination";
import { createRequirementAction } from "./actions";
import { RequirementForm } from "./requirement-form";

export const dynamic = "force-dynamic";

const REQUIREMENTS_PAGE_SIZE = 25;

export default async function RequirementsPage({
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
  const [requirementsRes, findingDocs] = await Promise.all([
    payload.find({
      collection: "requirements",
      sort: "code",
      depth: 1,
      limit: REQUIREMENTS_PAGE_SIZE,
      page,
      overrideAccess: true,
    }),
    collectAllPages((findingPage) =>
      payload.find({
        collection: "findings",
        sort: "code",
        limit: 200,
        page: findingPage,
        overrideAccess: true,
      }),
    ),
  ]);

  const lastPage = Math.max(1, requirementsRes.totalPages);
  if (page > lastPage) {
    redirect(lastPage === 1 ? "/requirements" : `/requirements?page=${lastPage}`);
  }

  const findings = findingDocs.map((f) => ({
    id: f.id,
    code: f.code,
    title: f.title,
  }));

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <AppNav user={user} active="requirements" />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Requirements</h1>
            <p className="mt-1 text-sm text-slate-600">
              Define functional (FR) and non-functional (NFR) requirements and
              link them to findings.
            </p>
          </div>
          <Link
            href="/traceability"
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            View Traceability Matrix
          </Link>
        </div>

        <section aria-labelledby="new-req-heading" className="flex flex-col gap-3">
          <h2 id="new-req-heading" className="text-base font-semibold text-slate-900">
            Add requirement
          </h2>
          <RequirementForm
            action={createRequirementAction}
            findings={findings}
            submitLabel="Create requirement"
          />
        </section>

        <section aria-labelledby="req-list-heading" className="flex flex-col gap-3">
          <h2 id="req-list-heading" className="text-base font-semibold text-slate-900">
            Defined requirements ({requirementsRes.totalDocs})
          </h2>

          {requirementsRes.docs.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-600">
              No requirements yet. Create your first requirement above.
            </p>
          ) : (
            <ul className="grid gap-3">
              {requirementsRes.docs.map((req) => {
                const linkedFindings = (req.findings ?? [])
                  .map((f) =>
                    typeof f === "object" && f !== null ? f.code : `#${f}`,
                  )
                  .filter(Boolean);

                return (
                  <li
                    key={req.id}
                    className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
                  >
                    <div className="flex max-w-2xl flex-col gap-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-xs font-bold text-white">
                          {req.code}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          {req.type}
                        </span>
                        <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-blue-800">
                          {req.priority}
                        </span>
                        <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          {req.status}
                        </span>
                      </div>
                      <p className="text-sm text-slate-800">{req.statement}</p>
                      <p className="text-xs text-slate-500">
                        {linkedFindings.length > 0
                          ? `Findings: ${linkedFindings.join(", ")}`
                          : "No finding linked"}
                      </p>
                    </div>

                    <Link
                      href={`/requirements/${req.id}`}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
                    >
                      Edit
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}

          <Pagination
            page={requirementsRes.page ?? page}
            totalPages={requirementsRes.totalPages}
            basePath="/requirements"
            label="Requirements pagination"
          />
        </section>
      </main>
    </div>
  );
}
