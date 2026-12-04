import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AdSlot } from "../components/AdSlot";
import { CategoryShelf } from "../components/CategoryShelf";
import { Cover } from "../components/Cover";
import { Footer } from "../components/Footer";
import { GameCard } from "../components/GameCard";
import { Header } from "../components/Header";
import { HubInfo } from "../components/HubInfo";
import { WatchBand } from "../components/WatchBand";
import { FAQ } from "../data/faq";
import { formatCount, gameSlug, GAMES, GAME_COUNT, GENRES, SHELVES } from "../data/games";
import { SITE } from "../data/site";
import { searchGames } from "../lib/search";
import { useSeo } from "../lib/seo";

const FIRST_BATCH = 72;
const NEXT_BATCH = 48;

function PlayIcon() {
  return (
    <svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true">
      <path d="M5 3.2 12.4 8 5 12.8Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

function FilmIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="M7 5v14M17 5v14M2.5 9.5h19M2.5 14.5h19" />
    </svg>
  );
}

function TvIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.5" y="7" width="19" height="12.5" rx="2.5" />
      <path d="m8 3 4 4 4-4M8.5 11.5h7" />
    </svg>
  );
}

export default function Library() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const query = params.get("q") ?? "";
  const genre = params.get("tag") ?? "";
  const browsing = !query.trim() && !genre;

  const inputRef = useRef<HTMLInputElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  const [visible, setVisible] = useState(FIRST_BATCH);

  const results = useMemo(() => searchGames(GAMES, query, genre), [query, genre]);
  // Covers are the browse surface, so put every real cover before the designed
  // fallbacks in the complete catalogue. Search keeps relevance order.
  const browseOrder = useMemo(
    () =>
      [...GAMES].sort(
        (a, b) => Number(Boolean(b.cover)) - Number(Boolean(a.cover)),
      ),
    [],
  );
  const list = browsing ? browseOrder : results;

  const structuredData = useMemo(
    () => [
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: FAQ.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Game categories on mathclass games",
        itemListElement: SHELVES.map((shelf, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: `${shelf.name} games`,
          url: `${SITE.url}/?tag=${encodeURIComponent(shelf.name)}`,
        })),
      },
    ],
    [],
  );

  useSeo({
    title: SITE.title,
    description: SITE.description,
    path: "/",
    jsonLd: structuredData,
  });

  const setFilters = useCallback(
    (nextQuery: string, nextGenre: string) => {
      const next = new URLSearchParams();
      if (nextQuery) next.set("q", nextQuery);
      if (nextGenre) next.set("tag", nextGenre);
      setParams(next, { replace: true });
    },
    [setParams],
  );

  // A new filter starts the catalogue from the top again.
  useEffect(() => {
    setVisible(FIRST_BATCH);
  }, [query, genre]);

  // Searching from deep in the page jumps back to the start of the library.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const library = document.getElementById("games");
    if (library && library.getBoundingClientRect().top < 0) {
      library.scrollIntoView({ block: "start", behavior: "auto" });
    }
  }, [query, genre]);

  // The next batch loads as the end of the grid comes into view.
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || visible >= list.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible((current) => Math.min(current + NEXT_BATCH, list.length));
        }
      },
      { rootMargin: "600px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible, list.length]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing =
        Boolean(target) &&
        (/^(INPUT|TEXTAREA|SELECT)$/.test(target!.tagName) || Boolean(target!.isContentEditable));

      if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        return;
      }

      if (event.key === "Escape" && target === inputRef.current) {
        if (query) setFilters("", genre);
        else inputRef.current?.blur();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [genre, query, setFilters]);

  const heroGames = useMemo(() => GAMES.filter((game) => game.cover).slice(0, 3), []);
  const shown = list.slice(0, visible);

  const countLabel = useMemo(() => {
    const count = browsing ? GAME_COUNT : results.length;
    const games = `${formatCount(count)} ${count === 1 ? "game" : "games"}`;
    const trimmed = query.trim();
    if (trimmed) return `${games} for “${trimmed}”${genre ? ` in ${genre}` : ""}`;
    if (genre) return `${games} in ${genre}`;
    return `${games} in ${formatCount(SHELVES.length)} shelves`;
  }, [browsing, genre, query, results.length]);

  function shuffle() {
    if (!list.length) return;
    const game = list[Math.floor(Math.random() * list.length)];
    navigate(`/game/${gameSlug(game)}`);
  }

  return (
    <>
      <a className="skip" href="#games">
        Skip to games
      </a>

      <Header search={{ value: query, onChange: (value) => setFilters(value, genre), inputRef }} />

      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="wrap hero-inner">
            <div className="hero-copy">
              <p className="hero-eyebrow">
                <span aria-hidden="true" />
                The mathclass unblocked hub
              </p>
              <h1 id="hero-title">
                Unblocked games for school.
                <span className="hero-second">Movies and shows too.</span>
              </h1>
              <p className="hero-lead">
                {formatCount(GAME_COUNT)} browser games sorted into shelves you can scroll. Search
                for a title, or jump into unblocked movies and TV shows on videos.mathclass.uk.
              </p>

              <div className="hero-actions">
                <a className="btn btn-primary" href="#games">
                  <PlayIcon />
                  Browse games
                </a>
                <a
                  className="btn btn-ghost"
                  href={SITE.videosOrigin}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Opens videos.mathclass.uk"
                >
                  <FilmIcon />
                  Unblocked movies
                </a>
                <a
                  className="btn btn-ghost"
                  href={SITE.videosOrigin}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Opens videos.mathclass.uk"
                >
                  <TvIcon />
                  TV shows
                </a>
              </div>

              <ul className="hero-facts">
                <li>Free to play</li>
                <li>No sign-in</li>
                <li>Movies &amp; shows</li>
              </ul>
            </div>

            <div className="cover-fan" aria-hidden="true">
              {heroGames.map((game, index) => (
                <div className={`fan-card fan-${index}`} key={game.id}>
                  <Cover game={game} eager />
                </div>
              ))}
              <span className="fan-play">
                <svg viewBox="0 0 16 16" width="19" height="19" fill="currentColor">
                  <path
                    d="M5 3.2 12.4 8 5 12.8Z"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>
          </div>
        </section>

        <section className="library" id="games" aria-labelledby="library-title">
          <div className="wrap">
            <div className="section-head library-head">
              <div>
                <p className="section-kicker">
                  {browsing ? "The library" : genre ? "Category" : "Search"}
                </p>
                <h2 id="library-title">
                  {browsing ? "Browse by category" : genre ? `${genre} games` : "Search results"}
                </h2>
              </div>
              {browsing ? (
                <p className="section-note">
                  {formatCount(GAME_COUNT)} games across {formatCount(SHELVES.length)} shelves.
                </p>
              ) : null}
            </div>

            <div className="genre-rail" role="group" aria-label="Filter by category">
              <button
                type="button"
                className="chip"
                aria-pressed={!genre}
                onClick={() => setFilters(query, "")}
              >
                All
                <span className="chip-count">{formatCount(GAME_COUNT)}</span>
              </button>

              {GENRES.map((item) => (
                <button
                  type="button"
                  key={item.name}
                  className="chip"
                  aria-pressed={genre === item.name}
                  onClick={() => setFilters(query, genre === item.name ? "" : item.name)}
                >
                  {item.name}
                  <span className="chip-count">{formatCount(item.count)}</span>
                </button>
              ))}
            </div>

            <div className="library-bar">
              <p className="library-count" role="status" aria-live="polite">
                {countLabel}
              </p>
              <div className="library-actions">
                {!browsing ? (
                  <Link className="results-back" to="/">
                    <span aria-hidden="true">←</span> All categories
                  </Link>
                ) : null}
                <button
                  type="button"
                  className="shuffle"
                  onClick={shuffle}
                  disabled={!list.length}
                  title="Open a random game from these results"
                >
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
                    <path d="M3 5h3l8 10h3M14 5h3v3M3 15h3l3.4-4.2M14 15h3v-3" />
                  </svg>
                  Shuffle
                </button>
              </div>
            </div>

            {list.length ? (
              <>
                {browsing ? (
                  <>
                    <div className="ad-break">
                      <AdSlot />
                    </div>

                    <div className="shelves">
                      {SHELVES.map((shelf) => (
                        <CategoryShelf key={shelf.name} shelf={shelf} />
                      ))}
                    </div>

                    <WatchBand />

                    <div className="section-head all-games-head">
                      <div>
                        <p className="section-kicker">The full catalogue</p>
                        <h2 id="all-games-title">All {formatCount(GAME_COUNT)} games</h2>
                      </div>
                      <p className="section-note">Covers first. Keep scrolling to load the rest.</p>
                    </div>
                  </>
                ) : null}

                <div className="game-grid">
                  {shown.map((game) => (
                    <GameCard key={game.id} game={game} />
                  ))}
                </div>

                {visible < list.length ? (
                  <div className="more" ref={sentinelRef}>
                    <button
                      type="button"
                      className="more-button"
                      onClick={() =>
                        setVisible((current) => Math.min(current + NEXT_BATCH, list.length))
                      }
                    >
                      Show more games
                    </button>
                    <p aria-hidden="true">
                      {formatCount(visible)} of {formatCount(list.length)}
                    </p>
                  </div>
                ) : (
                  <p className="grid-end">
                    That&apos;s all {formatCount(list.length)}.{" "}
                    {browsing ? "Pick a cover and play." : "Try another search."}
                  </p>
                )}
              </>
            ) : (
              <div className="empty">
                <h3>Nothing in the library matches that.</h3>
                <p>
                  {query.trim() ? `No covers for “${query.trim()}”. ` : ""}
                  Try fewer words, a different spelling, or clear the filters and keep scrolling.
                </p>
                <div className="empty-actions">
                  <button type="button" className="btn btn-primary" onClick={() => setFilters("", "")}>
                    Browse all {formatCount(GAME_COUNT)} games
                  </button>
                  {genre ? (
                    <button type="button" className="btn btn-ghost" onClick={() => setFilters(query, "")}>
                      Clear the {genre} filter
                    </button>
                  ) : null}
                </div>
              </div>
            )}
          </div>
        </section>

        <HubInfo />
      </main>

      <Footer />
    </>
  );
}
