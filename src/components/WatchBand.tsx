import { SITE } from "../data/site";

function FilmIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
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
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.5" y="7" width="19" height="12.5" rx="2.5" />
      <path d="m8 3 4 4 4-4M8.5 11.5h7" />
    </svg>
  );
}

/** The bridge from the game shelves to the movie and show hub. */
export function WatchBand() {
  return (
    <section className="watch-band" aria-labelledby="watch-title">
      <div className="watch-copy">
        <p className="section-kicker">videos.mathclass.uk</p>
        <h2 id="watch-title">Unblocked movies and shows for the break</h2>
        <p>
          The video side of the mathclass hub has films and series with instant playback. Both
          buttons open videos.mathclass.uk, where you can pick Movies or Shows.
        </p>
      </div>

      <div className="watch-cards">
        <a
          className="watch-card"
          href={SITE.videosOrigin}
          target="_blank"
          rel="noopener noreferrer"
          title="Opens videos.mathclass.uk"
        >
          <span className="watch-icon">
            <FilmIcon />
          </span>
          <span className="watch-title">Unblocked movies</span>
          <span className="watch-note">Films with instant playback</span>
          <span className="watch-cta">
            Open the video hub <span aria-hidden="true">→</span>
          </span>
        </a>

        <a
          className="watch-card watch-card-tv"
          href={SITE.videosOrigin}
          target="_blank"
          rel="noopener noreferrer"
          title="Opens videos.mathclass.uk"
        >
          <span className="watch-icon">
            <TvIcon />
          </span>
          <span className="watch-title">TV shows</span>
          <span className="watch-note">Series to settle into</span>
          <span className="watch-cta">
            Open the video hub <span aria-hidden="true">→</span>
          </span>
        </a>
      </div>
    </section>
  );
}
