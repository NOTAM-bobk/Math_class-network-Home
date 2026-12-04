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
              {formatCount(GAME_COUNT)} browser games in one place. Search the shelf, pick a cover and
              start playing — free, with no account and nothing to install.
            </p>
          </div>

          <nav className="footer-col" aria-label="Browse games">
            <h2>Browse</h2>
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

          <nav className="footer-col" aria-label="About the site">
            <h2>About</h2>
            <ul>
              <li>
                <a href={SITE.gamesOrigin}>Games hub</a>
              </li>
              <li>
                <Link to="/terms">Terms</Link>
              </li>
              <li>
                <Link to="/privacy">Privacy</Link>
              </li>
              <li>
                <a href={SITE.repo}>Source on GitHub</a>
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
