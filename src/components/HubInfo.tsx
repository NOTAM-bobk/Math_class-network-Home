import { Link } from "react-router-dom";
import { FAQ } from "../data/faq";
import { formatCount, GAME_COUNT, SHELVES } from "../data/games";
import { SITE } from "../data/site";

/** Visible SEO copy and the answers that also feed the FAQPage structured data. */
export function HubInfo() {
  return (
    <section className="hub-info" aria-labelledby="hub-info-title">
      <div className="wrap">
        <div className="hub-intro">
          <div className="hub-intro-head">
            <p className="section-kicker">About the hub</p>
            <h2 id="hub-info-title">Unblocked games at school, movies and shows in one place</h2>
          </div>

          <div className="hub-copy">
            <p>
              mathclass is an unblocked hub for the school break. The library holds{" "}
              {formatCount(GAME_COUNT)} browser games across {formatCount(SHELVES.length)} category
              shelves, all searchable from the top of the page. Every cover opens the game on{" "}
              <a href={SITE.gamesOrigin}>games.mathclass.uk</a> in a new tab.
            </p>
            <p>
              When you want something to watch,{" "}
              <a href={SITE.videosOrigin} target="_blank" rel="noopener noreferrer">
                videos.mathclass.uk
              </a>{" "}
              has unblocked movies and TV shows with instant playback. It is the same network, the
              same no-sign-in approach, and one tab away.
            </p>
          </div>
        </div>

        <div className="hub-categories">
          <h3>Popular categories</h3>
          <div className="hub-chips">
            {SHELVES.slice(0, 8).map((shelf) => (
              <Link key={shelf.name} to={`/?tag=${encodeURIComponent(shelf.name)}`}>
                {shelf.name}
                <span>{formatCount(shelf.count)}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="faq-block">
          <div className="section-head">
            <div>
              <p className="section-kicker">Quick answers</p>
              <h2>Unblocked games and movies: FAQ</h2>
            </div>
            <p className="section-note">Straight answers for the school break.</p>
          </div>

          <div className="faq-grid">
            {FAQ.map((item) => (
              <section className="faq-item" key={item.question}>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </section>
            ))}
          </div>
        </div>

        <p className="hub-last">
          Looking for something to watch instead?{" "}
          <a href={SITE.videosOrigin} target="_blank" rel="noopener noreferrer">
            Open unblocked movies and shows
          </a>
          .
        </p>
      </div>
    </section>
  );
}
