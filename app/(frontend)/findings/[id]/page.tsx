import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AppNav } from "@/app/(frontend)/components/app-nav";
import { getCurrentUser, getPayloadClient } from "@/lib/payload";
import { updateFindingAction } from "../actions";
import { FindingForm } from "../finding-form";

export const dynamic = "force-dynamic";

export default async function EditFindingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { id: rawId } = await params;
  const findingId = Number(rawId);
  if (!Number.isInteger(findingId) || findingId <= 0) {
    notFound();
  }

  const payload = await getPayloadClient();
  let finding;
  try {
    finding = await payload.findByID({
      collection: "findings",
      id: findingId,
      depth: 0,
      overrideAccess: true,
    });
  } catch {
    notFound();
  }

  const interviewsRes = await payload.find({
    collection: "interviews",
    sort: "participantCode",
    limit: 200,
    overrideAccess: true,
  });

  const selectedInterviewIds = (finding.interviews ?? [])
    .map((iv) => (typeof iv === "object" && iv !== null ? iv.id : Number(iv)))
    .filter((n) => Number.isInteger(n) && n > 0);

  const boundUpdateAction = updateFindingAction.bind(null, finding.id);

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <AppNav user={user} active="findings" />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
        <div>
          <Link
            href="/findings"
            className="text-sm font-medium text-[var(--accent)] hover:underline"
          >
            &larr; Back to findings
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text)]">
            Edit Finding {finding.code}
          </h1>
        </div>

        <FindingForm
          action={boundUpdateAction}
          interviews={interviewsRes.docs.map((iv) => ({
            id: iv.id,
            participantCode: iv.participantCode,
            campus: iv.campus,
          }))}
          initialValues={{
            code: finding.code,
            title: finding.title,
            description: finding.description,
            notes: finding.notes ?? "",
            selectedInterviewIds,
          }}
          submitLabel="Save changes"
        />
      </main>
    </div>
  );
}
