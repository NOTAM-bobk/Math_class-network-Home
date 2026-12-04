/**
 * Game pages need unique HTML for search engines and social cards, not only a
 * client-side title update. This runs after Vite and writes one lightweight
 * shell per game with its own meta tags, JSON-LD, noscript content and the same
 * hashed app bundle. It also rebuilds the sitemap from the catalogue.
 */
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";

const SITE = "https://mathclass.uk";
const LAST_MOD = "2026-12-04";
const GENRE_ORDER = [
  "Action",
  "Arcade",
  "Puzzle",
  "Racing",
  "Shooting",
  "Adventure",
  "Strategy",
  "Sports",
  "Multiplayer",
  "2 Player",
  "Driving",
  "Casual",
  "Platformer",
  "Sandbox",
  "Physics",
  "Clicker",
  "Idle",
];

const games = JSON.parse(
  await readFile(new URL("../src/data/games-catalog.json", import.meta.url), "utf8"),
);
const shell = await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
const gameRoot = new URL("../dist/game/", import.meta.url);

const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );

const normalize = (value) => String(value).trim().toLowerCase();
const slugFor = (game) => String(game.id).replace(/^game-/, "");

function genreFor(game) {
  const tags = Array.isArray(game.tags) ? game.tags : [];
  return (
    GENRE_ORDER.find((genre) => tags.some((tag) => normalize(tag) === normalize(genre))) ??
    tags[0] ??
    "Browser game"
  );
}

function summaryFor(game) {
  const description = String(game.description ?? "")
    .trim()
    .replace(/\s+/g, " ");
  if (!description) {
    return `${game.name} is a free browser game you can play instantly at mathclass.uk.`;
  }
  if (description.length >= 155) {
    return `${description.replace(/\s+\S*$/, "")}…`;
  }
  return /[.!?…]$/.test(description) ? description : `${description}.`;
}

function clip(value, max = 158) {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

function replaceOnce(html, pattern, replacement, label) {
  if (!pattern.test(html)) {
    throw new Error(`Could not find ${label} in the built index.html`);
  }
  return html.replace(pattern, replacement);
}

function pageFor(game) {
  const slug = slugFor(game);
  const name = String(game.name);
  const summary = summaryFor(game);
  const genre = genreFor(game);
  const tags = Array.isArray(game.tags) ? game.tags.map(String) : [];
  const cover = game.cover ? String(game.cover) : `${SITE}/og-image.png`;
  const url = `${SITE}/game/${slug}`;
  const genreUrl = `${SITE}/?tag=${encodeURIComponent(genre)}`;
  const title = `${name} — Play unblocked online | mathclass games`;
  const description = clip(
    `${name}: ${summary} Play this free ${genre.toLowerCase()} game at mathclass.uk with no download or sign-in.`,
  );
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "VideoGame",
        "@id": `${url}#game`,
        name,
        description: summary,
        url,
        image: cover,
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
        isPartOf: { "@id": `${SITE}/#website` },
        publisher: {
          "@type": "Organization",
          name: "mathclass games",
          url: SITE,
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Games", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: genre, item: genreUrl },
          { "@type": "ListItem", position: 3, name, item: url },
        ],
      },
    ],
  };
  const json = JSON.stringify(jsonLd).replace(/</g, "\\u003c");

  let html = shell;
  html = replaceOnce(html, /<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`, "title");
  html = replaceOnce(
    html,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    "description",
  );
  html = replaceOnce(
    html,
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${url}" />`,
    "canonical",
  );
  html = replaceOnce(
    html,
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    "og:title",
  );
  html = replaceOnce(
    html,
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    "og:description",
  );
  html = replaceOnce(
    html,
    /<meta property="og:url" content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${url}" />`,
    "og:url",
  );
  html = replaceOnce(
    html,
    /<meta property="og:image" content="[^"]*"\s*\/>/,
    `<meta property="og:image" content="${escapeHtml(cover)}" />`,
    "og:image",
  );
  html = replaceOnce(
    html,
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:image:alt" content="${escapeHtml(`${name} cover`)}" />`,
    "og:image:alt",
  );
  html = replaceOnce(
    html,
    /<meta name="twitter:title" content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    "twitter:title",
  );
  html = replaceOnce(
    html,
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    "twitter:description",
  );
  html = replaceOnce(
    html,
    /<meta name="twitter:image" content="[^"]*"\s*\/>/,
    `<meta name="twitter:image" content="${escapeHtml(cover)}" />`,
    "twitter:image",
  );
  html = replaceOnce(
    html,
    /<script type="application\/ld\+json">\s*\{[\s\S]*?\}\s*<\/script>/,
    `<script type="application/ld+json" id="page-structured-data">${json}</script>`,
    "page structured data",
  );

  const noscript = `<noscript>
      <main style="max-width:720px;margin:0 auto;padding:36px 20px;font:16px/1.6 system-ui">
        <p style="color:#a5a8b8;font-size:13px;letter-spacing:.08em;text-transform:uppercase">Unblocked ${escapeHtml(genre.toLowerCase())} game</p>
        <h1 style="font-size:2.2rem;line-height:1.05;margin:8px 0 14px">${escapeHtml(name)}</h1>
        <p>${escapeHtml(summary)}</p>
        <p>Types: ${escapeHtml(tags.join(" · "))}. Free in a browser, with no account or download.</p>
        <p><a href="${escapeHtml(game.url)}">Play ${escapeHtml(name)}</a> · <a href="${SITE}/">All games</a> · <a href="${genreUrl}">${escapeHtml(genre)} games</a></p>
      </main>
    </noscript>`;
  html = replaceOnce(html, /<noscript>[\s\S]*?<\/noscript>/, noscript, "noscript");

  return { slug, html };
}

await rm(gameRoot, { recursive: true, force: true });

const seen = new Set();
for (const game of games) {
  const { slug, html } = pageFor(game);
  if (seen.has(slug)) throw new Error(`Duplicate game slug: ${slug}`);
  seen.add(slug);
  const directory = new URL(`${slug}/`, gameRoot);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL("index.html", directory), html);
}

const urls = [
  { loc: `${SITE}/`, changefreq: "weekly", priority: "1.0" },
  ...games.map((game) => ({
    loc: `${SITE}/game/${slugFor(game)}`,
    changefreq: "monthly",
    priority: "0.8",
  })),
  { loc: `${SITE}/terms`, changefreq: "yearly", priority: "0.3" },
  { loc: `${SITE}/privacy`, changefreq: "yearly", priority: "0.3" },
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (entry) => `  <url>
    <loc>${escapeHtml(entry.loc)}</loc>
    <lastmod>${LAST_MOD}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;

await writeFile(new URL("../dist/sitemap.xml", import.meta.url), sitemap);
console.log(`Generated ${games.length} game pages and a ${urls.length}-URL sitemap`);
