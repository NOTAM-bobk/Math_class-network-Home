import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AdSlot } from "../components/AdSlot";
import { Footer } from "../components/Footer";
import { GameCard } from "../components/GameCard";
import { Header } from "../components/Header";
import {
  findGame,
  gameSlug,
  gameSummary,
  primaryGenre,
  relatedGames,
  type Game,
} from "../data/games";
import { SITE } from "../data/site";
import { useSeo } from "../lib/seo";
import NotFound from "./NotFound";

function ExternalIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 4h5v5M16 4 9 11M8 4H4.5v11.5H16V12" />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 10H4M9 5l-5 5 5 5" />
    </svg>
  );
}

function CopyIcon({ copied }: { copied: boolean }) {
  return copied ? (
    <svg
      width="14"
      height="14"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m4 10 4 4 8-8" />
    </svg>
  ) : (
    <svg
      width="14"
      height="14"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="7" y="7" width="9" height="10" rx="1.5" />
      <path d="M13 7V5.5A1.5 1.5 0 0 0 11.5 4h-7A1.5 1.5 0 0 0 3 5.5v8A1.5 1.5 0 0 0 4.5 15H7" />
    </svg>
  );
}

function FullscreenIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 3H3v4M13 3h4v4M17 13v4h-4M3 13v4h4" />
    </svg>
  );
}

function trimDescription(value: string, max = 158) {
  if (value.length <= max) return value;
  const cut = value.slice(0, max - 1);
  return `${cut.replace(/\s+\S*$/, "")}…`;
}

function GameView({ game }: { game: Game }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  const slug = gameSlug(game);
  const genre = primaryGenre(game);
  const summary = gameSummary(game);
  const tags = game.tags ?? [];
  const pageUrl = `${SITE.url}/game/${slug}`;
  const genreUrl = `/?tag=${encodeURIComponent(genre)}`;
  const shareImage = game.cover ?? `${SITE.url}/og-image.png`;

  const related = useMemo(() => relatedGames(game, 8), [game]);

  const seoDescription = useMemo(
    () =>
      trimDescription(
        `${game.name}: ${summary} Play this free ${genre.toLowerCase()} game at mathclass.uk with no download or sign-in.`,
      ),
    [game.name, genre, summary],
  );

  const jsonLd = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "VideoGame",
          "@id": `${pageUrl}#game`,
          name: game.name,
          description: summary,
          url: pageUrl,
          ...(game.cover ? { image: game.cover } : {}),
          genre: tags,
          gamePlatform: ["Web browser"],
          applicationCategory: "Game",
          operatingSystem: "Any",
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "GBP",
            availability: "https://schema.org/InStock",
          },
          isPartOf: { "@id": `${SITE.url}/#website` },
          publisher: {
            "@type": "Organization",
            name: SITE.name,
            url: SITE.url,
          },
        },
        {
          "@type": "BreadcrumbList",
          "@id": `${pageUrl}#breadcrumb`,
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Games",
              item: `${SITE.url}/`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: genre,
              item: `${SITE.url}${genreUrl}`,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: game.name,
              item: pageUrl,
            },
          ],
        },
      ],
    }),
    [game, genre, genreUrl, pageUrl, summary, tags],
  );

  useSeo({
    title: `${game.name} — Play unblocked online | ${SITE.name}`,
    description: seoDescription,
    path: `/game/${slug}`,
    image: shareImage,
    jsonLd,
  });

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    setLoaded(false);
  }, [slug]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  function toggleFullscreen() {
    const frame = frameRef.current;
    if (!frame) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
      return;
    }
    void frame.requestFullscreen?.();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
    } catch {
      window.prompt("Copy this game link", pageUrl);
    }
  }

  return (
    <>
      <a className="skip" href="#game-player">
        Skip to the game
      </a>

      <Header />

      <main id="main" className="game-page">
        <div className="wrap game-wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">Games</Link>
            <span aria-hidden="true">/</span>
            <Link to={genreUrl}>{genre}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{game.name}</span>
          </nav>

          <div className="game-layout">
            <div className="game-main">
              <div className="game-heading">
                <div>
                  <p className="section-kicker">Unblocked {genre.toLowerCase()} game</p>
                  <h1>{game.name}</h1>
                </div>

                <div className="game-controls">
                  <Link className="control-btn" to="/">
                    <BackIcon />
                    All games
                  </Link>
                  <button
                    type="button"
                    className="control-btn"
                    onClick={copyLink}
                    aria-live="polite"
                  >
                    <CopyIcon copied={copied} />
                    {copied ? "Copied" : "Copy link"}
                  </button>
                  <button type="button" className="control-btn" onClick={toggleFullscreen}>
                    <FullscreenIcon />
                    Fullscreen
                  </button>
                  <a
                    className="control-btn control-primary"
                    href={game.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open game
                    <ExternalIcon />
                  </a>
                </div>
              </div>

              <div className="game-tags" aria-label="Game types">
                {tags.map((tag) => (
                  <Link key={tag} to={`/?tag=${encodeURIComponent(tag)}`} className="game-tag">
                    {tag}
                  </Link>
                ))}
                <span className="game-free">Free · No sign-in</span>
              </div>

              <div className="game-player" id="game-player">
                {!loaded ? (
                  <div className="game-loading" role="status">
                    <span className="game-loading-mark" aria-hidden="true">
                      {game.name.slice(0, 2).toUpperCase()}
                    </span>
                    <strong>Loading {game.name}</strong>
                    <span>If the game does not appear, open it directly below.</span>
                  </div>
                ) : null}

                <iframe
                  ref={frameRef}
                  className={loaded ? "is-loaded" : ""}
                  src={game.url}
                  title={`${game.name} — play unblocked on mathclass`}
                  allow="autoplay; fullscreen; gamepad; clipboard-read; clipboard-write; pointer-lock"
                  allowFullScreen
                  loading="eager"
                  referrerPolicy="no-referrer-when-downgrade"
                  onLoad={() => setLoaded(true)}
                />
              </div>

              <div className="game-player-foot">
                <p>Games run best with sound on and a click inside the player.</p>
                <a href={game.url} target="_blank" rel="noopener noreferrer">
                  Game not loading? Open {game.name} directly
                  <ExternalIcon />
                </a>
              </div>

              <section className="game-about" aria-labelledby="about-game">
                <div className="section-head">
                  <div>
                    <p className="section-kicker">About the game</p>
                    <h2 id="about-game">Play {game.name} unblocked</h2>
                  </div>
                  <span className="game-about-genre">{genre}</span>
                </div>

                <p>{summary}</p>
                <p>
                  {game.name} is free to play in your browser on mathclass.uk. Pick it from the{" "}
                  <Link to={genreUrl}>{genre} games</Link> shelf, or open it here without an account,
                  a download or a sign-in. The game itself runs on games.mathclass.uk inside the
                  player above.
                </p>

                <dl className="game-facts">
                  <div>
                    <dt>Type</dt>
                    <dd>{tags.join(" · ")}</dd>
                  </div>
                  <div>
                    <dt>Genre</dt>
                    <dd>
                      <Link to={genreUrl}>{genre}</Link>
                    </dd>
                  </div>
                  <div>
                    <dt>Played on</dt>
                    <dd>Browser · desktop &amp; mobile</dd>
                  </div>
                  <div>
                    <dt>Price</dt>
                    <dd>Free · no account</dd>
                  </div>
                </dl>
              </section>

              <section className="more-games" aria-labelledby="more-games">
                <div className="section-head">
                  <div>
                    <p className="section-kicker">Keep playing</p>
                    <h2 id="more-games">More games like {game.name}</h2>
                  </div>
                  <Link className="shelf-all" to={genreUrl}>
                    See all {genre}
                    <span aria-hidden="true"> →</span>
                  </Link>
                </div>

                <div className="game-grid related-grid">
                  {related.map((item) => (
                    <GameCard key={item.id} game={item} />
                  ))}
                </div>
              </section>
            </div>

            <aside className="game-side" aria-label="Game details">
              <div className="side-card">
                <p className="side-kicker">At a glance</p>
                <dl className="side-facts">
                  <div>
                    <dt>Genre</dt>
                    <dd>{genre}</dd>
                  </div>
                  <div>
                    <dt>Types</dt>
                    <dd>{tags.slice(0, 4).join(" · ")}</dd>
                  </div>
                  <div>
                    <dt>Platform</dt>
                    <dd>Web browser</dd>
                  </div>
                  <div>
                    <dt>Cost</dt>
                    <dd>Free</dd>
                  </div>
                </dl>
              </div>

              <AdSlot />

              <div className="side-card side-promo">
                <p className="side-kicker">Next break</p>
                <h2>Unblocked movies and shows</h2>
                <p>Films and series with instant playback, one tab away.</p>
                <a
                  className="btn btn-ghost"
                  href={SITE.videosOrigin}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open the video hub
                  <ExternalIcon />
                </a>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default function GameDetail() {
  const { slug = "" } = useParams();
  const game = findGame(slug);

  if (!game) return <NotFound />;

  return <GameView key={game.id} game={game} />;
}
