import { Link } from "react-router-dom";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { SITE } from "../data/site";
import { useSeo } from "../lib/seo";

type LegalKind = "terms" | "privacy";

type LegalSection = {
  heading: string;
  body: string[];
  link?: { label: string; href: string };
};

type LegalPage = {
  title: string;
  lead: string;
  sections: LegalSection[];
};

const PAGES: Record<LegalKind, LegalPage> = {
  terms: {
    title: "Terms of Service",
    lead: "The short version: the library is free to browse, the games live on games.mathclass.uk, and whatever you do there follows that site's rules.",
    sections: [
      {
        heading: "Using the library",
        body: [
          "mathclass games is a free catalogue of browser games. You can browse the covers and search the catalogue without an account, and there is nothing to pay.",
        ],
      },
      {
        heading: "Games run on other sites",
        body: [
          "Every cover links to the game on games.mathclass.uk, or for a few titles, another games host. Opening a game leaves this site, and the destination's terms, privacy policy and content rules apply from that point.",
        ],
      },
      {
        heading: "Movies and shows",
        body: [
          "The Movies and TV shows links open videos.mathclass.uk, the video side of the network. Its own terms, privacy policy and content rules apply from the point you arrive there.",
        ],
      },
      {
        heading: "Covers and game artwork",
        body: [
          "Game titles, covers and screenshots belong to the people who made them. They appear here to identify each game in the catalogue. If you hold the rights to artwork and want an entry changed or removed, open an issue on the project repository.",
        ],
      },
      {
        heading: "Provided as it is",
        body: [
          "Games, links and covers change or break over time. This site does not control what a game contains or whether it stays online, and it comes with no promise that every entry is available or suitable for every player.",
        ],
      },
      {
        heading: "Changes to these terms",
        body: [
          "These terms will be updated as the library changes. The date at the top of this page shows the last edit.",
        ],
      },
      {
        heading: "Questions",
        body: ["If something here is unclear, open an issue on the project repository."],
        link: { label: "Math_class-network-Home on GitHub", href: SITE.repo },
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    lead: "The short version: there is no account, no analytics and no advertising here, and what you search for never leaves your browser.",
    sections: [
      {
        heading: "What this site stores",
        body: [
          "This site does not ask you to sign in, sets no cookies of its own and loads no analytics, advertising or tracking scripts. The static host that serves the files may keep standard request logs.",
        ],
      },
      {
        heading: "Search happens in your browser",
        body: [
          "The game catalogue is bundled with the site, so searches are answered locally. The words you type are not sent anywhere. A search is kept in the page address so you can share or reload the result.",
        ],
      },
      {
        heading: "Cover images",
        body: [
          "Most cover images load from games.mathclass.uk, which receives your IP address and the image request as the host of those files. A small set of replacement covers is stored with this site. The games hub's privacy policy covers requests to its files.",
        ],
      },
      {
        heading: "Opening a game",
        body: [
          "Games open on games.mathclass.uk or another games host. Once you follow a link, the destination's privacy policy covers anything it collects.",
        ],
      },
      {
        heading: "Movies and shows",
        body: [
          "The movie and show links open videos.mathclass.uk. Once you follow one, its privacy policy and player cover the requests and playback there.",
        ],
      },
      {
        heading: "Changes to this policy",
        body: [
          "If the site starts collecting anything new, this page will say so before it happens. The date at the top shows the last change.",
        ],
      },
      {
        heading: "Questions",
        body: ["If you want to know how something works, ask on the project repository."],
        link: { label: "Math_class-network-Home on GitHub", href: SITE.repo },
      },
    ],
  },
};

export default function Legal({ kind }: { kind: LegalKind }) {
  const page = PAGES[kind];

  useSeo({
    title: `${page.title} — ${SITE.name}`,
    description: page.lead,
    path: `/${kind}`,
  });

  return (
    <>
      <Header />

      <main id="main" className="legal-page">
        <div className="wrap legal-wrap">
          <h1>{page.title}</h1>
          <p className="legal-updated">Last updated 4 December 2026</p>
          <p className="legal-lead">{page.lead}</p>

          <div className="legal-body">
            {page.sections.map((section) => (
              <section key={section.heading}>
                <h2>{section.heading}</h2>
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {section.link ? (
                  <p>
                    <a href={section.link.href}>{section.link.label}</a>
                  </p>
                ) : null}
              </section>
            ))}
          </div>

          <p className="legal-back">
            <Link to="/">Back to the games library</Link>
          </p>
        </div>
      </main>

      <Footer />
    </>
  );
}
