import Link from "next/link";
import { notFound } from "next/navigation";
import { getPayloadClient } from "@/lib/payload";

export const dynamic = "force-dynamic";

export default async function QuestionnaireThanksPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const payload = await getPayloadClient();

  const found = await payload.find({
    collection: "questionnaires",
    where: { slug: { equals: slug } },
    limit: 1,
    overrideAccess: true,
  });

  const questionnaire = found.docs[0];
  if (!questionnaire || questionnaire.status === "draft") {
    notFound();
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col justify-center px-4 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          Response Recorded
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Thank you for participating
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Your anonymous response to <strong>{questionnaire.title}</strong> has
          been saved.
        </p>
        <div className="mt-6">
          <Link
            href={`/q/${encodeURIComponent(slug)}`}
            className="inline-block rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            Submit another response
          </Link>
        </div>
      </div>
    </main>
  );
}
