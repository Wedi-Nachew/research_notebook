import Link from "next/link";
import type { AuthUser } from "@/lib/payload";

interface AppNavProps {
  user: AuthUser;
  active?: "home" | "interviews" | "questionnaires" | "findings" | "requirements" | "traceability";
}

const LINKS: Array<{
  key: AppNavProps["active"];
  href: string;
  label: string;
}> = [
  { key: "home", href: "/", label: "Home" },
  { key: "interviews", href: "/interviews", label: "Interviews" },
  { key: "questionnaires", href: "/questionnaires", label: "Questionnaires" },
  { key: "findings", href: "/findings", label: "Findings" },
  { key: "requirements", href: "/requirements", label: "Requirements" },
  { key: "traceability", href: "/traceability", label: "Matrix" },
];

export function AppNav({ user, active }: AppNavProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/"
            className="text-base font-bold tracking-tight text-slate-900"
          >
            Research Notebook
          </Link>
          <nav aria-label="Main navigation" className="flex flex-wrap gap-1">
            {LINKS.map((item) => {
              const isActive = item.key === active;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={
                    isActive
                      ? "rounded-md bg-slate-900 px-2.5 py-1.5 text-sm font-medium text-white"
                      : "rounded-md px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 text-xs sm:text-sm">
          <span className="rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
            {user.name || user.email} ({user.role})
          </span>
          <Link
            href="/admin"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-800 hover:bg-slate-50"
          >
            Admin
          </Link>
        </div>
      </div>
    </header>
  );
}
