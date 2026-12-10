import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { AppNav } from "@/app/(frontend)/components/app-nav";
import { getSharedInterviewPath } from "@/lib/interview-share";
import { getCurrentUser, getPayloadClient } from "@/lib/payload";
import {
  InterviewSessionClient,
  type SessionAnswerItem,
} from "./session-client";

export const dynamic = "force-dynamic";

export default async function InterviewSessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { id: rawId } = await params;
  const interviewId = Number(rawId);
  if (!Number.isInteger(interviewId) || interviewId <= 0) {
    notFound();
  }

  const payload = await getPayloadClient();
  let interview;
  try {
    interview = await payload.findByID({
      collection: "interviews",
      id: interviewId,
      depth: 1,
      overrideAccess: true,
    });
  } catch {
    notFound();
  }

  const guide =
    typeof interview.guide === "object" && interview.guide !== null
      ? interview.guide
      : await payload.findByID({
          collection: "interview-guides",
          id: Number(interview.guide),
          overrideAccess: true,
        });

  const guideQuestions = [...(guide.questions ?? [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0),
  );
  const existingAnswers = interview.answers ?? [];

  const mergedAnswers: SessionAnswerItem[] = guideQuestions.map((gq, index) => {
    const existing =
      existingAnswers[index] ??
      existingAnswers.find((a) => a.questionText === gq.text);
    return {
      id: existing?.id ?? undefined,
      questionText: existing?.questionText || gq.text,
      questionTextAm: existing?.questionTextAm ?? gq.textAm ?? "",
      probes: gq.probes ?? "",
      notes: existing?.notes ?? "",
      keyQuote: existing?.keyQuote ?? "",
    };
  });

  const collectionMode = interview.collectionMode ?? "in-person";
  const shareToken =
    typeof interview.shareToken === "string" ? interview.shareToken : null;

  // Build an absolute URL for the share link so the interviewer can hand it
  // to the interviewee directly (works in dev and in production behind a
  // proxy / Vercel).
  let shareUrl: string | null = null;
  if (collectionMode === "shared" && shareToken) {
    const requestHeaders = await headers();
    const host = requestHeaders.get("x-forwarded-host") || requestHeaders.get("host") || "localhost:3000";
    const proto = requestHeaders.get("x-forwarded-proto") || "http";
    shareUrl = `${proto}://${host}${getSharedInterviewPath(shareToken)}`;
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <AppNav user={user} active="interviews" />
      <InterviewSessionClient
        interviewId={interview.id}
        participantCode={interview.participantCode}
        campus={interview.campus}
        participantRole={interview.participantRole}
        guideTitle={guide.title}
        guideTitleAm={guide.titleAm ?? ""}
        guideGoal={guide.goal}
        guideGoalAm={guide.goalAm ?? ""}
        collectionMode={collectionMode}
        shareUrl={shareUrl}
        initialShareStatus={
          interview.shareStatus === "closed" ? "closed" : "open"
        }
        initialResponseLanguage={
          interview.responseLanguage === "am" ? "am" : "en"
        }
        initialSubmittedAt={interview.submittedAt ?? null}
        initialConsentGiven={Boolean(interview.consentGiven)}
        initialAudioRecorded={Boolean(interview.audioRecorded)}
        initialStatus={interview.status === "complete" ? "complete" : "draft"}
        initialSummary={interview.summary ?? ""}
        initialAnswers={mergedAnswers}
      />
    </div>
  );
}
