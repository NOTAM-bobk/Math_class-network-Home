import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { formatCount, type Shelf } from "../data/games";
import { GameCard } from "./GameCard";

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={direction === "left" ? "M12.5 4.5 7 10l5.5 5.5" : "M7.5 4.5 13 10l-5.5 5.5"} />
    </svg>
  );
}

/** One named category with a horizontally scrolling shelf of cover-first games. */
export function CategoryShelf({ shelf }: { shelf: Shelf }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });
  const headingId = `shelf-${shelf.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  const updateEdges = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setEdges({
      start: track.scrollLeft > 4,
      end: track.scrollLeft + track.clientWidth < track.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    updateEdges();
    const observer = new ResizeObserver(updateEdges);
    observer.observe(track);
    return () => observer.disconnect();
  }, [updateEdges]);

  function scroll(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({
      left: direction * Math.max(320, track.clientWidth * 0.82),
      behavior: reduced ? "auto" : "smooth",
    });
  }

  return (
    <section className="shelf" aria-labelledby={headingId}>
      <div className="shelf-head">
        <h2 id={headingId}>{shelf.name}</h2>
        <span className="shelf-count">{formatCount(shelf.count)}</span>
        <Link className="shelf-all" to={`/?tag=${encodeURIComponent(shelf.name)}`}>
          See all<span aria-hidden="true"> →</span>
        </Link>
        <div className="shelf-controls">
          <button
            type="button"
            className="shelf-arrow"
            onClick={() => scroll(-1)}
            disabled={!edges.start}
            aria-label={`Scroll ${shelf.name} games left`}
          >
            <Chevron direction="left" />
          </button>
          <button
            type="button"
            className="shelf-arrow"
            onClick={() => scroll(1)}
            disabled={!edges.end}
            aria-label={`Scroll ${shelf.name} games right`}
          >
            <Chevron direction="right" />
          </button>
        </div>
      </div>

      <div
        className="shelf-track"
        ref={trackRef}
        onScroll={updateEdges}
        tabIndex={0}
        role="group"
        aria-label={`${shelf.name} games`}
      >
        {shelf.games.map((game) => (
          <div className="shelf-item" key={game.id}>
            <GameCard game={game} />
          </div>
        ))}
      </div>
    </section>
  );
}
