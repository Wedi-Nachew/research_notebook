/**
 * Shared route fallback. Because the header lives in the parent layout it
 * stays visible, so this needs only a thin indeterminate progress bar at the
 * top of the content area while the next page's data loads — no skeleton.
 */
export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="h-0.5 w-full overflow-hidden"
    >
      <div className="nav-progress h-full w-1/3 bg-[var(--accent)]" />
    </div>
  );
}
