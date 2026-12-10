import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AppNav } from "@/app/(frontend)/components/app-nav";
import { getCurrentUser, getPayloadClient } from "@/lib/payload";
import { updateRequirementAction } from "../actions";
import { RequirementForm } from "../requirement-form";

export const dynamic = "force-dynamic";

export default async function EditRequirementPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { id: rawId } = await params;
  const requirementId = Number(rawId);
  if (!Number.isInteger(requirementId) || requirementId <= 0) {
    notFound();
  }

  const payload = await getPayloadClient();
  let reqDoc;
  try {
    reqDoc = await payload.findByID({
      collection: "requirements",
      id: requirementId,
      depth: 0,
      overrideAccess: true,
    });
  } catch {
    notFound();
  }

  const findingsRes = await payload.find({
    collection: "findings",
    sort: "code",
    limit: 200,
    overrideAccess: true,
  });

  const selectedFindingIds = (reqDoc.findings ?? [])
    .map((f) => (typeof f === "object" && f !== null ? f.id : Number(f)))
    .filter((n) => Number.isInteger(n) && n > 0);

  const boundUpdateAction = updateRequirementAction.bind(null, reqDoc.id);

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <AppNav user={user} active="requirements" />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
        <div>
          <Link
            href="/requirements"
            className="text-sm font-medium text-[var(--accent)] hover:underline"
          >
            &larr; Back to requirements
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text)]">
            Edit Requirement {reqDoc.code}
          </h1>
        </div>

        <RequirementForm
          action={boundUpdateAction}
          findings={findingsRes.docs.map((f) => ({
            id: f.id,
            code: f.code,
            title: f.title,
          }))}
          initialValues={{
            code: reqDoc.code,
            statement: reqDoc.statement,
            type: reqDoc.type,
            priority: reqDoc.priority,
            status: reqDoc.status,
            selectedFindingIds,
          }}
          submitLabel="Save changes"
        />
      </main>
    </div>
  );
}
