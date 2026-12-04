import { Link } from "react-router-dom";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { SITE } from "../data/site";
import { useSeo } from "../lib/seo";

export default function NotFound() {
  useSeo({
    title: `Page not found — ${SITE.name}`,
    description: "That page is not in the games library. Head back and pick a cover instead.",
    path: "/404",
  });

  return (
    <>
      <Header />

      <main id="main" className="not-found">
        <div className="wrap">
          <p className="not-found-code" aria-hidden="true">
            404
          </p>
          <h1>That page isn&apos;t on the shelf.</h1>
          <p className="not-found-lead">
            The link may be old, or the page may never have existed. The library still has plenty of
            covers to scroll.
          </p>
          <Link className="btn btn-primary" to="/">
            Back to the games
          </Link>
        </div>
      </main>

      <Footer />
    </>
  );
}
