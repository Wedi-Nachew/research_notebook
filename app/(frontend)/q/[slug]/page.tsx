import { notFound } from "next/navigation";
import { getPayloadClient } from "@/lib/payload";
import {
  signFormTimestamp,
  type SurveySectionDef,
} from "@/lib/questionnaire-validation";
import { PublicSurveyForm, QuestionFieldError } from "./survey-form";

export const dynamic = "force-dynamic";

async function loadPublicQuestionnaire(slug: string) {
  const payload = await getPayloadClient();
  const found = await payload.find({
    collection: "questionnaires",
    where: { slug: { equals: slug } },
    limit: 1,
    overrideAccess: true,
  });

  const questionnaire = found.docs[0];
  if (!questionnaire || questionnaire.status === "draft") {
    return null;
  }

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

  const formToken = signFormTimestamp(
    Date.now(),
    process.env.PAYLOAD_SECRET || "",
  );

  return {
    title: questionnaire.title,
    slug: questionnaire.slug,
    introText: questionnaire.introText,
    status: questionnaire.status,
    sections,
    formToken,
  };
}

export default async function PublicQuestionnairePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const questionnaire = await loadPublicQuestionnaire(slug);

  if (!questionnaire) {
    notFound();
  }

  if (questionnaire.status === "closed") {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col justify-center px-4 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            MU FacilityCare
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            {questionnaire.title}
          </h1>
          <p className="mt-3 rounded-lg bg-slate-100 px-4 py-3 text-sm font-medium text-slate-800">
            This questionnaire is closed and is no longer accepting responses.
          </p>
        </div>
      </main>
    );
  }

  const numberedSections = questionnaire.sections.reduce<
    Array<
      SurveySectionDef & {
        numberedQuestions: Array<
          SurveySectionDef["questions"][number] & { number: number }
        >;
      }
    >
  >((acc, section) => {
    const startNumber = acc.reduce(
      (sum, s) => sum + s.numberedQuestions.length,
      0,
    );
    acc.push({
      ...section,
      numberedQuestions: section.questions.map((q, idx) => ({
        ...q,
        number: startNumber + idx + 1,
      })),
    });
    return acc;
  }, []);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
      <header className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          MU FacilityCare · Anonymous Survey
        </p>
        <h1 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
          {questionnaire.title}
        </h1>
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
          {questionnaire.introText}
        </p>
        <p className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
          Privacy notice: Your answers are anonymous. We do not collect your
          name, student ID, IP address, or browser details.
        </p>
      </header>

      <PublicSurveyForm
        slug={questionnaire.slug}
        formToken={questionnaire.formToken}
      >
        {numberedSections.map((section) => (
          <section
            key={section.id}
            aria-labelledby={`sec-${section.id}`}
            className="flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6"
          >
            <div className="border-b border-slate-100 pb-3">
              <h2
                id={`sec-${section.id}`}
                className="text-base font-bold text-slate-900 sm:text-lg"
              >
                {section.title}
              </h2>
              {section.description && (
                <p className="mt-1 text-sm text-slate-600">
                  {section.description}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-6">
              {section.numberedQuestions.map((q) => {
                if (q.type === "text") {
                  const inputId = `input-${q.id}`;
                  return (
                    <div key={q.id} className="flex flex-col gap-2">
                      <label
                        htmlFor={inputId}
                        className="text-sm font-medium leading-snug text-slate-900"
                      >
                        <span className="mr-1 font-semibold text-slate-500">
                          {q.number}.
                        </span>
                        {q.text}
                        {q.required && (
                          <span className="ml-1 font-semibold text-red-700">
                            *
                          </span>
                        )}
                      </label>
                      <textarea
                        id={inputId}
                        name={`q_${q.id}`}
                        rows={3}
                        required={q.required}
                        aria-required={q.required || undefined}
                        maxLength={4000}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                      />
                      <QuestionFieldError questionId={q.id} />
                    </div>
                  );
                }

                if (q.type === "scale") {
                  return (
                    <fieldset key={q.id} className="flex flex-col gap-2">
                      <legend className="text-sm font-medium leading-snug text-slate-900">
                        <span className="mr-1 font-semibold text-slate-500">
                          {q.number}.
                        </span>
                        {q.text}
                        {q.required && (
                          <span className="ml-1 font-semibold text-red-700">
                            *
                          </span>
                        )}
                      </legend>
                      <div className="flex items-center justify-between text-xs text-slate-600">
                        <span>{q.scaleMinLabel || "1"}</span>
                        <span>{q.scaleMaxLabel || "5"}</span>
                      </div>
                      <div className="grid grid-cols-5 gap-2">
                        {[1, 2, 3, 4, 5].map((val) => {
                          const optId = `input-${q.id}-${val}`;
                          return (
                            <label
                              key={val}
                              htmlFor={optId}
                              className="flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-lg border border-slate-300 bg-slate-50 px-2 py-2 text-sm font-medium text-slate-900 has-checked:border-slate-900 has-checked:bg-slate-900 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue-700"
                            >
                              <input
                                id={optId}
                                type="radio"
                                name={`q_${q.id}`}
                                value={String(val)}
                                required={q.required}
                                className="sr-only"
                              />
                              <span>{val}</span>
                            </label>
                          );
                        })}
                      </div>
                      <QuestionFieldError questionId={q.id} />
                    </fieldset>
                  );
                }

                const inputType = q.type === "multi" ? "checkbox" : "radio";
                return (
                  <fieldset key={q.id} className="flex flex-col gap-2">
                    <legend className="text-sm font-medium leading-snug text-slate-900">
                      <span className="mr-1 font-semibold text-slate-500">
                        {q.number}.
                      </span>
                      {q.text}
                      {q.required && (
                        <span className="ml-1 font-semibold text-red-700">
                          *
                        </span>
                      )}
                    </legend>
                    <div className="flex flex-col gap-2 pt-1">
                      {q.options.map((opt, idx) => {
                        const optId = `input-${q.id}-${idx}`;
                        return (
                          <label
                            key={optId}
                            htmlFor={optId}
                            className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 hover:bg-slate-100"
                          >
                            <input
                              id={optId}
                              type={inputType}
                              name={`q_${q.id}`}
                              value={opt.label}
                              className="h-4 w-4 shrink-0 border-slate-400"
                            />
                            <span>{opt.label}</span>
                          </label>
                        );
                      })}
                    </div>
                    <QuestionFieldError questionId={q.id} />
                  </fieldset>
                );
              })}
            </div>
          </section>
        ))}
      </PublicSurveyForm>
    </main>
  );
}
