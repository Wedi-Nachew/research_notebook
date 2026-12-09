import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/payload";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <main className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            MU FacilityCare · Private Workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Sign in to Research Notebook
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Team accounts are created by an admin. Public sign-up is disabled.
          </p>
        </div>

        <LoginForm />
      </main>
    </div>
  );
}
