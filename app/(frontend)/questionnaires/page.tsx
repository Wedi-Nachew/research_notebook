import Link from "next/link";
import { redirect } from "next/navigation";
import { AppNav } from "@/app/(frontend)/components/app-nav";
import { getCurrentUser, getPayloadClient } from "@/lib/payload";

export const dynamic = "force-dynamic";

export default async function QuestionnairesListPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const payload = await getPayloadClient();
  const questionnairesRes = await payload.find({
    collection: "questionnaires",
    sort: "-updatedAt",
    limit: 50,
    overrideAccess: true,
  });

  const counts = await Promise.all(
    questionnairesRes.docs.map(async (q) => {
      const res = await payload.count({
        collection: "responses",
        where: { questionnaire: { equals: q.id } },
        overrideAccess: true,
      });
      return [q.id, res.totalDocs] as const;
    }),
  );
  const countMap = new Map(counts);

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <AppNav user={user} active="questionnaires" />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text)]">
              Questionnaires
            </h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Build and publish surveys in Payload Admin, share /q/[slug], and
              inspect results.
            </p>
          </div>
          <Link
            href="/admin/collections/questionnaires"
            className="rounded-md bg-[var(--accent)] px-3.5 py-2 text-sm font-medium text-white hover:bg-[var(--accent-strong)]"
          >
            Edit in Admin
          </Link>
        </div>

        {questionnairesRes.docs.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-600">
            No questionnaires found. Run `npm run seed` or create one in Payload
            Admin.
          </p>
        ) : (
          <ul className="grid gap-4">
            {questionnairesRes.docs.map((q) => {
              const totalQuestions = (q.sections ?? []).reduce(
                (sum, s) => sum + (s.questions?.length ?? 0),
                0,
              );
              const responseCount = countMap.get(q.id) ?? 0;
              return (
                <li
                  key={q.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-slate-900">
                        {q.title}
                      </h2>
                      <span
                        className={
                          q.status === "open"
                            ? "rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
                            : q.status === "closed"
                              ? "rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                              : "rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800"
                        }
                      >
                        {q.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      Slug: <code className="font-mono">/q/{q.slug}</code> ·{" "}
                      {totalQuestions} questions ·{" "}
                      <strong>{responseCount}</strong> responses
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {q.status !== "draft" && (
                      <Link
                        href={`/q/${encodeURIComponent(q.slug)}`}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
                      >
                        Public form
                      </Link>
                    )}
                    <Link
                      href={`/questionnaires/${q.id}/results`}
                      className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
                    >
                      View results
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
