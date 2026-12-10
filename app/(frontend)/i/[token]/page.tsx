import { notFound } from "next/navigation";
import { isValidShareToken } from "@/lib/interview-share";
import { getPayloadClient } from "@/lib/payload";
import { SharedInterviewForm } from "./shared-interview-form";

export const dynamic = "force-dynamic";

interface SharedQuestionDef {
  order: number;
  text: string;
  textAm: string;
}

async function loadSharedInterview(token: string) {
  if (!isValidShareToken(token)) {
    return null;
  }

  const payload = await getPayloadClient();
  const found = await payload.find({
    collection: "interviews",
    where: { shareToken: { equals: token } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });

  const interview = found.docs[0];
  if (
    !interview ||
    interview.collectionMode !== "shared" ||
    interview.shareStatus === "closed"
  ) {
    return null;
  }

  let guide;
  try {
    guide = await payload.findByID({
      collection: "interview-guides",
      id: Number(interview.guide),
      overrideAccess: true,
    });
  } catch {
    return null;
  }

  const questions: SharedQuestionDef[] = [...(guide.questions ?? [])]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((q) => ({
      order: q.order,
      text: q.text,
      textAm: q.textAm ?? "",
    }));

  return {
    token,
    interviewId: interview.id,
    participantCode: interview.participantCode,
    campus: interview.campus,
    participantRole: interview.participantRole,
    title: guide.title,
    titleAm: guide.titleAm ?? "",
    goal: guide.goal,
    goalAm: guide.goalAm ?? "",
    questions,
  };
}

export default async function SharedInterviewPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const interview = await loadSharedInterview(token);

  if (!interview) {
    notFound();
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
      <header className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          MU FacilityCare · Remote Interview
        </p>
        <SharedInterviewHeading
          title={interview.title}
          titleAm={interview.titleAm}
          goal={interview.goal}
          goalAm={interview.goalAm}
          participantCode={interview.participantCode}
          campus={interview.campus}
          participantRole={interview.participantRole}
        />
      </header>

      <SharedInterviewForm token={interview.token} questions={interview.questions} />
    </main>
  );
}

function SharedInterviewHeading({
  title,
  titleAm,
  goal,
  goalAm,
  participantCode,
  campus,
  participantRole,
}: {
  title: string;
  titleAm: string;
  goal: string;
  goalAm: string;
  participantCode: string;
  campus: string;
  participantRole: string;
}) {
  return (
    <div>
      <h1 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
        {title}
      </h1>
      {titleAm && (
        <p className="mt-1 text-base font-semibold text-slate-700">{titleAm}</p>
      )}
      {(goal || goalAm) && (
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
          <span className="font-medium">Goal:</span> {goal}
        </p>
      )}
      {goalAm && (
        <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-700">
          {goalAm}
        </p>
      )}
      <p className="mt-3 text-xs text-slate-600">
        {participantCode} · {campus} · {participantRole}
      </p>
      <p className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
        Taking part is voluntary. You may skip any question, and your answers
        will be used only for this project with no names published. You may
        answer in English, Tigrinya, or Amharic.
      </p>
    </div>
  );
}
