"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { AuthUser } from "@/lib/payload";

interface AppNavProps {
    user: AuthUser;
    active?:
        | "home"
        | "interviews"
        | "questionnaires"
        | "findings"
        | "requirements"
        | "traceability";
}

type ActiveKey = NonNullable<AppNavProps["active"]>;

const LINKS: Array<{
    key: ActiveKey;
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

/** Map a pathname to the nav key that should be highlighted. */
function keyForPath(pathname: string): ActiveKey {
    if (pathname === "/" || pathname === "/login") return "home";
    for (const link of LINKS) {
        if (link.key === "home") continue;
        if (pathname === link.href || pathname.startsWith(`${link.href}/`)) {
            return link.key;
        }
    }
    return "home";
}

function UserChip({
    user,
    showRole = true,
}: {
    user: AuthUser;
    showRole?: boolean;
}) {
    const initial = (user.name || user.email || "U").charAt(0).toUpperCase();
    return (
        <div className="flex items-center gap-2.5">
            <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white ring-2 ring-[var(--accent)]/20"
            >
                {initial}
            </span>
            <div className="flex min-w-0 flex-col leading-tight">
                <span className="truncate text-sm font-semibold text-[var(--text)]">
                    {user.name || user.email}
                </span>
                <span className="truncate text-xs text-[var(--muted)]">
                    {user.email}
                    {showRole && user.name && (
                        <span className="ml-1.5 inline-flex items-center rounded-full bg-[var(--surface-2)] px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-[var(--muted)]">
                            {user.role}
                        </span>
                    )}
                </span>
            </div>
        </div>
    );
}

export function AppNav({ user, active: activeProp }: AppNavProps) {
    const pathname = usePathname();
    const [menuOpen, setMenuOpen] = useState(false);
    const [isNavigating, setIsNavigating] = useState(false);
    const [lastPathname, setLastPathname] = useState(pathname);

    const fallbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Reset the indicator during render when the route changes. This is the
    // React-recommended alternative to a setState-in-effect cascade.
    if (lastPathname !== pathname) {
        setLastPathname(pathname);
        setIsNavigating(false);
    }

    const activeKey = activeProp ?? keyForPath(pathname);
    const closeMenu = () => setMenuOpen(false);

    const clearTimers = useCallback(() => {
        if (fallbackTimer.current) {
            clearTimeout(fallbackTimer.current);
            fallbackTimer.current = null;
        }
    }, []);

    // The CSS animation holds the line invisible for ~120ms, so fast
    // (prefetched) transitions never flash. The timer is only a safety net.
    const startNavigation = useCallback(
        (href: string) => {
            if (href === pathname) return;
            clearTimers();
            setIsNavigating(true);
            fallbackTimer.current = setTimeout(
                () => setIsNavigating(false),
                15000,
            );
        },
        [clearTimers, pathname],
    );

    useEffect(() => clearTimers, [clearTimers]);

    useEffect(() => {
        if (!menuOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") closeMenu();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [menuOpen]);

    // Prevent background scroll while the mobile menu is open.
    useEffect(() => {
        if (!menuOpen) return;
        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = originalOverflow;
        };
    }, [menuOpen]);

    return (
        <header
            aria-busy={isNavigating}
            className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur"
        >
            <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
                {/* Brand */}
                <div className="flex min-w-0 items-center gap-3">
                    {/* <span
                        aria-hidden="true"
                        className="hidden h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent)] text-xs font-bold text-white sm:flex"
                    >
                        MU
                    </span> */}
                    <Link
                        href="/"
                        onClick={() => startNavigation("/")}
                        className="flex min-w-0 flex-col leading-tight"
                        aria-label="MU FacilityCare Notebook — Home"
                    >
                        <span className="truncate text-sm font-semibold tracking-tight text-[var(--text)] sm:text-base">
                            MU FacilityCare Notebook
                        </span>
                        <span className="hidden text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--muted)] sm:block">
                            Research workspace
                        </span>
                    </Link>
                </div>

                {/* Desktop navigation */}
                <nav
                    aria-label="Main navigation"
                    className="hidden items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-2)]/60 p-1 md:flex"
                >
                    {LINKS.map((item) => {
                        const isActive = item.key === activeKey;
                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                onClick={() => startNavigation(item.href)}
                                aria-current={isActive ? "page" : undefined}
                                className={
                                    isActive
                                        ? "rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm transition-colors"
                                        : "rounded-full px-3.5 py-1.5 text-sm font-medium text-[var(--muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--text)]"
                                }
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* Desktop user area */}
                <div className="hidden items-center gap-2 md:flex">
                    <span className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] py-1 pl-1 pr-3">
                        <UserChip user={user} />
                    </span>
                    <Link
                        href="/admin"
                        onClick={() => startNavigation("/admin")}
                        className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-2)]"
                    >
                        Admin
                    </Link>
                </div>

                {/* Mobile user + hamburger */}
                <div className="flex items-center gap-2 md:hidden">
                    <span
                        aria-label={`Signed in as ${user.name || user.email}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white ring-2 ring-[var(--accent)]/20"
                    >
                        {(user.name || user.email || "U")
                            .charAt(0)
                            .toUpperCase()}
                    </span>
                    <button
                        type="button"
                        onClick={() => setMenuOpen((open) => !open)}
                        aria-expanded={menuOpen}
                        aria-controls="mobile-nav"
                        aria-label={
                            menuOpen
                                ? "Close navigation menu"
                                : "Open navigation menu"
                        }
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:bg-[var(--surface-2)]"
                    >
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        >
                            {menuOpen ? (
                                <>
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                </>
                            ) : (
                                <>
                                    <line x1="4" y1="7" x2="20" y2="7" />
                                    <line x1="4" y1="12" x2="20" y2="12" />
                                    <line x1="4" y1="17" x2="20" y2="17" />
                                </>
                            )}
                        </svg>
                    </button>
                </div>
            </div>

            {/* Loading status directly below the header */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 overflow-hidden"
            >
                <div
                    className={
                        isNavigating
                            ? "nav-progress h-full w-1/3 bg-[var(--accent)]"
                            : "h-full w-1/3 bg-[var(--accent)] opacity-0"
                    }
                />
            </div>

            {/* Mobile menu */}
            {menuOpen && (
                <div
                    id="mobile-nav"
                    className="border-t border-[var(--border)] bg-[var(--surface)] md:hidden"
                >
                    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6">
                        {/* User summary */}
                        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/60 px-3 py-2.5">
                            <UserChip user={user} showRole={false} />
                        </div>

                        <nav
                            aria-label="Mobile navigation"
                            className="flex flex-col gap-1"
                        >
                            {LINKS.map((item) => {
                                const isActive = item.key === activeKey;
                                return (
                                    <Link
                                        key={item.key}
                                        href={item.href}
                                        onClick={() => {
                                            startNavigation(item.href);
                                            closeMenu();
                                        }}
                                        aria-current={
                                            isActive ? "page" : undefined
                                        }
                                        className={
                                            isActive
                                                ? "flex items-center justify-between rounded-lg bg-[var(--accent)] px-3.5 py-2.5 text-sm font-semibold text-white"
                                                : "flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                                        }
                                    >
                                        {item.label}
                                        {isActive && (
                                            <span className="ml-2 h-1.5 w-1.5 rounded-full bg-white" />
                                        )}
                                    </Link>
                                );
                            })}
                        </nav>

                        <Link
                            href="/admin"
                            onClick={() => {
                                startNavigation("/admin");
                                closeMenu();
                            }}
                            className="flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-2)]"
                        >
                            Admin
                        </Link>
                    </div>
                </div>
            )}
        </header>
    );
}
