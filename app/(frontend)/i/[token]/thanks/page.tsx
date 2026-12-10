import { notFound } from "next/navigation";
import { isValidShareToken } from "@/lib/interview-share";
import { getPayloadClient } from "@/lib/payload";

export const dynamic = "force-dynamic";

export default async function SharedInterviewThanksPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  if (!isValidShareToken(token)) {
    notFound();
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
  if (!interview || interview.collectionMode !== "shared") {
    notFound();
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col justify-center px-4 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          Response Recorded
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Thank you for your answers
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Your responses have been recorded and will be used only for this
          project, reported anonymously.
        </p>
      </div>
    </main>
  );
}
