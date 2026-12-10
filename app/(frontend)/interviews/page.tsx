import Link from "next/link";
import { redirect } from "next/navigation";
import { AppNav } from "@/app/(frontend)/components/app-nav";
import { getCurrentUser, getPayloadClient } from "@/lib/payload";
import { NewInterviewForm } from "./new-interview-form";

export const dynamic = "force-dynamic";

export default async function InterviewsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const payload = await getPayloadClient();
  const [guidesRes, interviewsRes] = await Promise.all([
    payload.find({
      collection: "interview-guides",
      sort: "group",
      limit: 20,
      overrideAccess: true,
    }),
    payload.find({
      collection: "interviews",
      sort: "-updatedAt",
      depth: 1,
      limit: 100,
      overrideAccess: true,
    }),
  ]);

  const guides = guidesRes.docs.map((g) => ({
    id: g.id,
    title: g.title,
    group: g.group,
  }));

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <AppNav user={user} active="interviews" />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Interviews</h1>
            <p className="mt-1 text-sm text-slate-600">
              Capture field notes against interview guides A–E.
            </p>
          </div>
          <Link
            href="/admin/collections/interviews"
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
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
            className="text-base font-semibold text-slate-900"
          >
            Recorded interviews ({interviewsRes.totalDocs})
          </h2>

          {interviewsRes.docs.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-600">
              No interviews recorded yet. Start one using the form above.
            </p>
          ) : (
            <ul className="grid gap-3">
              {interviewsRes.docs.map((interview) => {
                const guideTitle =
                  typeof interview.guide === "object" && interview.guide !== null
                    ? interview.guide.title
                    : `Guide #${interview.guide}`;
                return (
                  <li
                    key={interview.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-slate-900">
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
                        <span className="text-xs text-slate-500">
                          {interview.campus} · {interview.participantRole}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700">{guideTitle}</p>
                    </div>

                    <Link
                      href={`/interviews/${interview.id}/session`}
                      className="rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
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
    </div>
  );
}
