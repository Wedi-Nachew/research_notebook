import Link from "next/link";

interface PaginationProps {
  page: number;
  totalPages: number;
  basePath: string;
  label?: string;
}

function pageHref(basePath: string, page: number): string {
  return page <= 1 ? basePath : `${basePath}?page=${page}`;
}

const linkClass =
  "rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-medium text-[var(--text)] hover:bg-[var(--bg)]";

export function Pagination({
  page,
  totalPages,
  basePath,
  label = "Pagination",
}: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label={label}
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3"
    >
      {page > 1 ? (
        <Link href={pageHref(basePath, page - 1)} className={linkClass}>
          &larr; Previous
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={`${linkClass} pointer-events-none opacity-50`}
        >
          &larr; Previous
        </span>
      )}

      <span className="text-sm text-[var(--muted)]">
        Page <strong className="text-[var(--text)]">{page}</strong> of{" "}
        {totalPages}
      </span>

      {page < totalPages ? (
        <Link href={pageHref(basePath, page + 1)} className={linkClass}>
          Next &rarr;
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={`${linkClass} pointer-events-none opacity-50`}
        >
          Next &rarr;
        </span>
      )}
    </nav>
  );
}
