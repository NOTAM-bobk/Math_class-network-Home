# mathclass games

A searchable shelf of unblocked browser games at [mathclass.uk](https://mathclass.uk).
Browse the covers, filter by genre, or search the catalogue and open a game in one
click. React + TypeScript + Vite, deployed to GitHub Pages.

## What the site does

- Shows the whole games hub catalogue as a grid of covers.
- Filters instantly by genre or free text; searches stay in the URL (`/?q=…&tag=…`)
  so a filtered shelf can be shared or reloaded.
- Loads covers lazily and adds more tiles as you scroll.
- Opens each game in a new tab on `games.mathclass.uk` (or its own host for a few
  titles). The site itself only presents the catalogue — there is no embed or player.

Covers are loaded from the games hub at runtime. A few catalogue paths are stale, so
every tile has a designed monogram fallback instead of a broken image.

## Stack

- React 19 with React Router 7
- TypeScript (strict) and Vite
- One hand-written global stylesheet — no UI framework
- Deployed to GitHub Pages via GitHub Actions

## Local development

```bash
npm install
npm run dev      # http://localhost:3000
```

## Checks and build

```bash
npm run typecheck  # tsc --noEmit
npm run build      # typecheck, vite build, SPA fallback, social card
npm run preview    # serve the production build
```

Two small scripts run after Vite:

- `scripts/spa-fallback.mjs` copies the built `index.html` to `dist/404.html` so
  GitHub Pages serves deep links (such as `/terms`) to the React app.
- `scripts/build-og.mjs` renders `dist/og-image.png` (1200×630) from flat shapes with
  Node's `zlib`, keeping the social card in sync with the palette and the repo free of
  binary assets.

## Game catalogue

`npm run sync:games` reads the raw catalogue and cover map from the
[math_class games repo](https://github.com/NOTAM-bobk/math_class), trims each entry to
the fields the site uses (`id`, `name`, `url`, `cover`, `tags`, `description`) and
writes the gitignored `src/data/games-catalog.json`. It runs automatically before
`dev`, `typecheck` and `build`.

- Network rows (`site-…`) and tool rows (`tool-…`) are excluded.
- A failed refresh keeps the previous snapshot, so offline builds still work.
- Genres in `src/data/games.ts` are derived from catalogue tags with live counts.

## Deploy

1. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Push to `main`. `.github/workflows/deploy.yml` builds the site and publishes `dist/`.
3. The custom domain is pinned by `public/CNAME` (`mathclass.uk`).

## Domain (mathclass.uk)

Point DNS at GitHub Pages, then enable HTTPS in **Settings → Pages**:

| Type  | Name | Value                  |
| ----- | ---- | ---------------------- |
| A     | @    | 185.199.108.153        |
| A     | @    | 185.199.109.153        |
| A     | @    | 185.199.110.153        |
| A     | @    | 185.199.111.153        |
| CNAME | www  | `NOTAM-bobk.github.io` |

## Routes

| Path       | Page                                                  |
| ---------- | ----------------------------------------------------- |
| `/`        | Games library: hero, search, genre filters, cover grid |
| `/terms`   | Terms of Service                                       |
| `/privacy` | Privacy Policy                                         |
| `*`        | 404                                                    |

## Structure

```
src/
  components/   Header (search), Brand, GameCard, Cover, Footer
  data/         catalogue access + genre derivation, site constants
  lib/          weighted search, SEO hook
  pages/        Library, Legal, NotFound
  styles.css    design tokens and all component styles
public/         CNAME, robots.txt, sitemap.xml, manifest, favicon
scripts/        catalogue sync, SPA fallback for Pages, social card generator
```
