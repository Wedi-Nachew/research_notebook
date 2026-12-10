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
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4 py-12">
      <main className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_12px_40px_-28px_rgba(0,0,0,0.4)] sm:p-8">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
            MU FacilityCare · Private Workspace
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
            Sign in to Research Notebook
          </h1>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Team accounts are created by an admin. Public sign-up is disabled.
          </p>
        </div>
        <LoginForm />
      </main>
    </div>
  );
}
