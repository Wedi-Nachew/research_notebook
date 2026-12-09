import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AppNav } from "@/app/(frontend)/components/app-nav";
import { getCurrentUser, getPayloadClient } from "@/lib/payload";
import {
  aggregateQuestionnaireResults,
  type StoredResponseRecord,
} from "@/lib/questionnaire-results";
import type {
  SurveyAnswersMap,
  SurveySectionDef,
} from "@/lib/questionnaire-validation";

export const dynamic = "force-dynamic";

export default async function QuestionnaireResultsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ campus?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { id: rawId } = await params;
  const { campus } = await searchParams;
  const questionnaireId = Number(rawId);
  if (!Number.isInteger(questionnaireId) || questionnaireId <= 0) {
    notFound();
  }

  const payload = await getPayloadClient();
  let questionnaire;
  try {
    questionnaire = await payload.findByID({
      collection: "questionnaires",
      id: questionnaireId,
      overrideAccess: true,
    });
  } catch {
    notFound();
  }

  const responsesRes = await payload.find({
    collection: "responses",
    where: { questionnaire: { equals: questionnaire.id } },
    sort: "-submittedAt",
    limit: 5000,
    overrideAccess: true,
  });

  const sections: SurveySectionDef[] = (questionnaire.sections ?? []).map(
    (section, sIdx) => ({
      id: section.id || `sec-${sIdx}`,
      title: section.title,
      description: section.description ?? null,
      questions: (section.questions ?? []).map((q, qIdx) => ({
        id: q.id || `q-${sIdx}-${qIdx}`,
        type: q.type,
        text: q.text,
        required: Boolean(q.required),
        options: (q.options ?? []).map((o) => ({ label: o.label })),
        scaleMinLabel: q.scaleMinLabel ?? null,
        scaleMaxLabel: q.scaleMaxLabel ?? null,
      })),
    }),
  );

  const storedResponses: StoredResponseRecord[] = responsesRes.docs.map(
    (doc) => ({
      id: doc.id,
      submittedAt: doc.submittedAt,
      answers:
        doc.answers && typeof doc.answers === "object" && !Array.isArray(doc.answers)
          ? (doc.answers as SurveyAnswersMap)
          : {},
    }),
  );

  const results = aggregateQuestionnaireResults(
    sections,
    storedResponses,
    campus ?? null,
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <AppNav user={user} active="questionnaires" />
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <Link
              href="/questionnaires"
              className="text-sm font-medium text-blue-700 hover:underline"
            >
              &larr; All questionnaires
            </Link>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">
              {questionnaire.title} — Results
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Total responses: <strong>{results.totalResponses}</strong>
              {results.activeCampusFilter && (
                <>
                  {" "}
                  · Showing <strong>{results.filteredResponses}</strong> for{" "}
                  <span className="font-medium">
                    {results.activeCampusFilter}
                  </span>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user.role === "admin" ? (
              <a
                href={`/api/questionnaires/${questionnaire.id}/export`}
                className="rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                Export CSV (Admin)
              </a>
            ) : (
              <span className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-500">
                CSV export is admin-only
              </span>
            )}
          </div>
        </div>

        {/* Campus Filter */}
        {results.campusQuestion && (
          <form
            method="GET"
            className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
          >
            <div className="flex min-w-56 flex-1 flex-col gap-1">
              <label
                htmlFor="campus-filter"
                className="text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Filter by: {results.campusQuestion.text}
              </label>
              <select
                id="campus-filter"
                name="campus"
                defaultValue={results.activeCampusFilter ?? "__all__"}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="__all__">All responses ({results.totalResponses})</option>
                {results.campusQuestion.options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Filter
            </button>
            {results.activeCampusFilter && (
              <Link
                href={`/questionnaires/${questionnaire.id}/results`}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Reset
              </Link>
            )}
          </form>
        )}

        {results.sections.map((section) => (
          <section
            key={section.id}
            className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <h2 className="border-b border-slate-100 pb-2 text-lg font-bold text-slate-900">
              {section.title}
            </h2>

            <div className="flex flex-col gap-6">
              {section.questions.map((q) => (
                <article key={q.id} className="flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">
                      <span className="mr-1.5 text-slate-500">
                        Q{q.number}.
                      </span>
                      {q.text}
                    </h3>
                    <span className="text-xs text-slate-500">
                      {q.answeredCount} answered
                    </span>
                  </div>

                  {(q.type === "single" || q.type === "multi") && (
                    <ul className="flex flex-col gap-2">
                      {q.options.map((opt) => (
                        <li key={opt.label} className="flex flex-col gap-1">
                          <div className="flex justify-between text-xs text-slate-800">
                            <span>{opt.label}</span>
                            <span className="font-mono font-medium">
                              {opt.count} ({opt.percentage}%)
                            </span>
                          </div>
                          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-slate-900"
                              style={{ width: `${opt.percentage}%` }}
                            />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}

                  {q.type === "scale" && (
                    <div className="flex flex-col gap-2 rounded-lg bg-slate-50 p-3">
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs text-slate-600">
                          {q.scaleMinLabel || "1"} — {q.scaleMaxLabel || "5"}
                        </span>
                        <span className="text-sm font-bold text-slate-900">
                          Average:{" "}
                          {q.scaleAverage !== null
                            ? `${q.scaleAverage.toFixed(2)} / 5`
                            : "No responses"}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {q.scaleDistribution.map((bucket) => (
                          <div
                            key={bucket.value}
                            className="flex items-center gap-2 text-xs"
                          >
                            <span className="w-4 font-mono font-semibold text-slate-700">
                              {bucket.value}
                            </span>
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                              <div
                                className="h-full rounded-full bg-slate-800"
                                style={{ width: `${bucket.percentage}%` }}
                              />
                            </div>
                            <span className="w-16 text-right font-mono text-slate-700">
                              {bucket.count} ({bucket.percentage}%)
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {q.type === "text" && (
                    <div className="flex flex-col gap-2">
                      {q.textAnswers.length === 0 ? (
                        <p className="text-xs italic text-slate-500">
                          No open-text responses yet.
                        </p>
                      ) : (
                        <ul className="flex flex-col gap-2">
                          {q.textAnswers.map((ans, idx) => (
                            <li
                              key={`${q.id}-txt-${idx}`}
                              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
                            >
                              {ans.value}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
