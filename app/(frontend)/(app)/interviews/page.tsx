import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, getPayloadClient } from "@/lib/payload";
import { NewInterviewForm } from "./new-interview-form";

export const dynamic = "force-dynamic";

export default async function InterviewsPage() {
  const payload = await getPayloadClient();

  // Start auth and both queries together instead of waiting on each round trip
  // in sequence. The list only needs a few columns and the guide id, so avoid
  // pulling full guide questions / answer notes for every interview row.
  const [user, guidesRes, interviewsRes] = await Promise.all([
    getCurrentUser(),
    payload.find({
      collection: "interview-guides",
      sort: "group",
      limit: 20,
      depth: 0,
      select: { title: true, group: true },
      overrideAccess: true,
    }),
    payload.find({
      collection: "interviews",
      sort: "-updatedAt",
      depth: 0,
      limit: 100,
      select: {
        participantCode: true,
        status: true,
        campus: true,
        participantRole: true,
        guide: true,
      },
      overrideAccess: true,
    }),
  ]);

  if (!user) {
    redirect("/login");
  }

  const guides = guidesRes.docs.map((g) => ({
    id: g.id,
    title: g.title,
    group: g.group,
  }));
  const guideTitles = new Map(guides.map((guide) => [guide.id, guide.title]));

  const today = new Date().toISOString().slice(0, 10);

  return (
    <>
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text)]">
              Interviews
            </h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Capture field notes against interview guides A–E.
            </p>
          </div>
          <Link
            href="/admin/collections/interviews"
            className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-2)]"
          >
            Edit in Admin
          </Link>
        </div>

        <NewInterviewForm
          guides={guides}
          defaultDate={today}
          defaultInterviewers={user.name || user.email}
        />

        <section aria-labelledby="interviews-list-heading" className="flex flex-col gap-3">
          <h2
            id="interviews-list-heading"
            className="text-base font-semibold text-[var(--text)]"
          >
            Recorded interviews ({interviewsRes.totalDocs})
          </h2>

          {interviewsRes.docs.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-4 py-8 text-center text-sm text-[var(--muted)]">
              No interviews recorded yet. Start one using the form above.
            </p>
          ) : (
            <ul className="grid gap-3">
              {interviewsRes.docs.map((interview) => {
                const guideId =
                  typeof interview.guide === "number"
                    ? interview.guide
                    : typeof interview.guide === "object" &&
                        interview.guide !== null
                      ? (interview.guide as { id: number }).id
                      : null;
                const guideTitle =
                  guideId !== null
                    ? (guideTitles.get(guideId) ?? `Guide #${guideId}`)
                    : "Interview guide";
                return (
                  <li
                    key={interview.id}
                    className="flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_8px_30px_-24px_rgba(0,0,0,0.35)] sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <div className="flex min-w-0 flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-[var(--text)]">
                          {interview.participantCode}
                        </span>
                        <span
                          className={
                            interview.status === "complete"
                              ? "rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
                              : "rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800"
                          }
                        >
                          {interview.status}
                        </span>
                        <span className="min-w-0 break-words text-xs text-[var(--muted)]">
                          {interview.campus} · {interview.participantRole}
                        </span>
                      </div>
                      <p className="break-words text-sm text-[var(--muted)]">{guideTitle}</p>
                    </div>

                    <Link
                      href={`/interviews/${interview.id}/session`}
                      className="inline-flex w-full shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-strong)] sm:w-auto"
                    >
                      Open session
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
