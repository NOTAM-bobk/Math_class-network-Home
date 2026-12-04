import { Link } from "react-router-dom";
import { formatCount, GAME_COUNT } from "../data/games";
import { SITE } from "../data/site";
import { Brand } from "./Brand";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-main">
          <div className="footer-brand">
            <Brand />
            <p>
              The unblocked hub for the school break: {formatCount(GAME_COUNT)} browser games, plus
              unblocked movies and TV shows at videos.mathclass.uk. Free, with no account and
              nothing to install.
            </p>
          </div>

          <nav className="footer-col" aria-label="Browse games">
            <h2>Games</h2>
            <ul>
              <li>
                <Link to="/">All games</Link>
              </li>
              <li>
                <Link to="/?tag=Action">Action</Link>
              </li>
              <li>
                <Link to="/?tag=Puzzle">Puzzle</Link>
              </li>
              <li>
                <Link to="/?tag=Racing">Racing</Link>
              </li>
              <li>
                <Link to="/?tag=2%20Player">2 player</Link>
              </li>
            </ul>
          </nav>

          <nav className="footer-col" aria-label="Watch movies and shows">
            <h2>Watch</h2>
            <ul>
              <li>
                <a href={SITE.videosOrigin} target="_blank" rel="noopener noreferrer">
                  Unblocked movies
                </a>
              </li>
              <li>
                <a href={SITE.videosOrigin} target="_blank" rel="noopener noreferrer">
                  TV shows
                </a>
              </li>
            </ul>
          </nav>

          <nav className="footer-col" aria-label="The mathclass network">
            <h2>Hub</h2>
            <ul>
              <li>
                <a href={SITE.gamesOrigin}>Games hub</a>
              </li>
              <li>
                <a href={SITE.videosOrigin} target="_blank" rel="noopener noreferrer">
                  Videos hub
                </a>
              </li>
              <li>
                <a href={SITE.repo}>GitHub</a>
              </li>
              <li>
                <a href="/llms.txt">llms.txt</a>
              </li>
            </ul>
          </nav>

          <nav className="footer-col" aria-label="Site information">
            <h2>Site</h2>
            <ul>
              <li>
                <Link to="/terms">Terms</Link>
              </li>
              <li>
                <Link to="/privacy">Privacy</Link>
              </li>
              <li>
                <a href="/sitemap.xml">Sitemap</a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="footer-base">
          <p>
            © {new Date().getFullYear()} {SITE.name}
          </p>
          <p>Covers and games belong to the people who made them.</p>
        </div>
      </div>
    </footer>
  );
}
