import Link from "next/link";
import { redirect } from "next/navigation";
import { AppNav } from "@/app/(frontend)/components/app-nav";
import { getCurrentUser, getPayloadClient } from "@/lib/payload";
import { createFindingAction } from "./actions";
import { FindingForm } from "./finding-form";

export const dynamic = "force-dynamic";

export default async function FindingsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const payload = await getPayloadClient();
  const [findingsRes, interviewsRes] = await Promise.all([
    payload.find({
      collection: "findings",
      sort: "code",
      depth: 1,
      limit: 200,
      overrideAccess: true,
    }),
    payload.find({
      collection: "interviews",
      sort: "participantCode",
      limit: 200,
      overrideAccess: true,
    }),
  ]);

  const interviews = interviewsRes.docs.map((iv) => ({
    id: iv.id,
    participantCode: iv.participantCode,
    campus: iv.campus,
  }));

  return (
    <div className="min-h-screen bg-slate-50">
      <AppNav user={user} active="findings" />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Findings</h1>
            <p className="mt-1 text-sm text-slate-600">
              Synthesize interview evidence into numbered findings (F-01…).
            </p>
          </div>
          <Link
            href="/traceability"
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            View Traceability Matrix
          </Link>
        </div>

        <section aria-labelledby="new-finding-heading" className="flex flex-col gap-3">
          <h2 id="new-finding-heading" className="text-base font-semibold text-slate-900">
            Add finding
          </h2>
          <FindingForm
            action={createFindingAction}
            interviews={interviews}
            submitLabel="Create finding"
          />
        </section>

        <section aria-labelledby="findings-list-heading" className="flex flex-col gap-3">
          <h2 id="findings-list-heading" className="text-base font-semibold text-slate-900">
            Recorded findings ({findingsRes.totalDocs})
          </h2>

          {findingsRes.docs.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-600">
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
                    className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
                  >
                    <div className="flex max-w-2xl flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-xs font-bold text-white">
                          {finding.code}
                        </span>
                        <h3 className="text-base font-semibold text-slate-900">
                          {finding.title}
                        </h3>
                      </div>
                      <p className="text-sm text-slate-700">
                        {finding.description}
                      </p>
                      {linkedInterviews.length > 0 && (
                        <p className="mt-1 text-xs text-slate-500">
                          Interviews: {linkedInterviews.join(", ")}
                        </p>
                      )}
                    </div>

                    <Link
                      href={`/findings/${finding.id}`}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
                    >
                      Edit
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
