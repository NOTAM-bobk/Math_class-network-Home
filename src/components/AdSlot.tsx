/**
 * The ad network's 160x600 unit writes its own iframe with document.write, so
 * it gets a dedicated same-origin document instead of mutating the React page.
 */
export function AdSlot({ className = "" }: { className?: string }) {
  return (
    <aside className={`ad-slot ${className}`.trim()} aria-label="Advertisement">
      <span className="ad-slot-label">Advertisement</span>
      <iframe
        title="Advertisement"
        src="/ads/160x600.html"
        width={160}
        height={600}
        loading="lazy"
        scrolling="no"
      />
    </aside>
  );
}
