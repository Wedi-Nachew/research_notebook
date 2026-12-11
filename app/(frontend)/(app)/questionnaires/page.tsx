import Link from "next/link";
import { redirect } from "next/navigation";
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

  // One grouped fetch beats a count request per questionnaire (each one is a
  // separate round trip on hosted Postgres).
  const questionnaireIds = questionnairesRes.docs.map((q) => q.id);
  const responseDocs =
    questionnaireIds.length === 0
      ? []
      : (
          await payload.find({
            collection: "responses",
            where: { questionnaire: { in: questionnaireIds } },
            depth: 0,
            select: { questionnaire: true },
            pagination: false,
            overrideAccess: true,
          })
        ).docs;

  const countMap = new Map<number, number>();
  for (const response of responseDocs) {
    const questionnaireId =
      typeof response.questionnaire === "number"
        ? response.questionnaire
        : typeof response.questionnaire === "object" &&
            response.questionnaire !== null
          ? (response.questionnaire as { id: number }).id
          : null;
    if (questionnaireId !== null) {
      countMap.set(questionnaireId, (countMap.get(questionnaireId) ?? 0) + 1);
    }
  }

  return (
    <>
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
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
            className="rounded-md bg-[var(--accent)] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-strong)]"
          >
            Edit in Admin
          </Link>
        </div>

        {questionnairesRes.docs.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-4 py-8 text-center text-sm text-[var(--muted)]">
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
                  className="flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_8px_30px_-24px_rgba(0,0,0,0.35)] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-[var(--text)]">
                        {q.title}
                      </h2>
                      <span
                        className={
                          q.status === "open"
                            ? "rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
                            : q.status === "closed"
                              ? "rounded-full bg-[var(--surface-2)] px-2.5 py-0.5 text-xs font-medium text-[var(--muted)]"
                              : "rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800"
                        }
                      >
                        {q.status}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--muted)]">
                      Slug:{" "}
                      <code className="font-mono">/q/{q.slug}</code> ·{" "}
                      {totalQuestions} questions ·{" "}
                      <strong>{responseCount}</strong> responses
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {q.status !== "draft" && (
                      <Link
                        href={`/q/${encodeURIComponent(q.slug)}`}
                        className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-2)]"
                      >
                        Public form
                      </Link>
                    )}
                    <Link
                      href={`/questionnaires/${q.id}/results`}
                      className="rounded-lg bg-[var(--accent)] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-strong)]"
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
    </>
  );
}
