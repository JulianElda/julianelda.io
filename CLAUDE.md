@AGENTS.md

# julianelda.io

## Project overview

Personal website and blog for a single author (me). Single public repo, no multi-tenant
or multi-author concerns anywhere in the design. Hosted on Vercel as the primary domain.

- `/` — redirects (307) to `/home`
- `/home` — homepage (About: intro, Currently, Recent writings, Contact)
- `/contact` — redirects (308) to `/home`; contact links live on the homepage
- `/projects` — project list
- `/photos` — curated photos as prints in a masonry wall, each opening in a viewer
- `/posts` — blog ("Writing"), all posts grouped by year
- `/posts/[slug]` — individual post

There is no backend service, no user accounts, and no runtime database. Every page is
generated at build time, and the deployment has no functions. Publishing a post is a git push, not an API call.

## Tech stack

- **Astro** + **TypeScript** — pages, layout and static components are `.astro`
- **Svelte 5** (`@astrojs/svelte`) — only for what is interactive, as `client:load` islands: the
  theme corner, the photo wall, and photos in posts
- **Bun** — package manager and runtime
- **Tailwind CSS v4** — styling. Colours and fonts are bespoke tokens in
  `src/styles/layout.css` (`--ink-*` light "stationery" theme, `--chalk-*` dark "blackboard"
  theme), exposed through semantic variables (`--paper`, `--text`, `--note`, `--muted`,
  `--accent`, …) and an `@theme inline` block as utilities (`bg-paper`, `text-note`, …).
  Post bodies are styled by the custom `.post-body` rules there, not a typography plugin.
  Headings get chalk wear (`.chalk`) and the blackboard's nav highlighter a smear, from
  the SVG filters `#chalk` and `#smear` rendered once in `src/layouts/layout.astro`.
- **Fonts** — Heliotrope 3 (body, `font-body`) and Heliotrope 4 (headings, `font-display`),
  licensed from MB Type, via the private `@julianelda-private/heliotrope` package;
  IBM Plex Mono (`font-mono`) via `@fontsource/ibm-plex-mono`
- **MDX** (`@astrojs/mdx`) — posts, as an Astro content collection. `markdown.processor` is
  `unified()` from `@astrojs/markdown-remark`, because Astro's default Markdown engine does not
  run rehype plugins (`rehypeExternalLinks`)
- **Shiki** — code syntax highlighting, built into Astro. Code blocks have the class `astro-code`
- **astro:assets** — image optimization via `getImage()` (`src/lib/server/photos.server.ts`)
- **@astrojs/vercel** — deployment target. Every page is static; the adapter is there for the
  redirects, which without it become HTML refresh pages instead of real status codes

See [AGENTS.md](AGENTS.md) for coding conventions (naming, TypeScript, Svelte, styling,
testing). This file covers project shape and content/routing architecture; it doesn't
duplicate those rules.

## Content architecture

Plain git + MDX. Deliberately no CMS — see Non-goals below.

- Posts live at `content/posts/<slug>/index.mdx`, in the `posts` collection of
  `src/content.config.ts`. It has no schema, so `getPosts()` (`src/lib/server/posts.server.ts`)
  is where `data` gets its `PostFrontmatter` type.
- Any images used by a post are co-located in that same `<slug>/` folder, not in a shared
  `public/` assets bucket.
- Publishing flow: write the file, commit, push to `master`, Vercel rebuilds and deploys.
  There is no admin UI, no database, no auth.

### Frontmatter schema

Every post's frontmatter has these fields (all required except `updated`):

| Field         | Type                | Notes                                                                                                                                            |
| ------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `title`       | `string`            |                                                                                                                                                  |
| `slug`        | `string`            | Should match the `<slug>` folder name under `content/posts/`                                                                                     |
| `description` | `string`            |                                                                                                                                                  |
| `date`        | `string`            | Used for sort order on `/posts` (descending)                                                                                                     |
| `draft`       | `boolean`           | See draft workflow below                                                                                                                         |
| `updated`     | `string` (optional) | Manually set only when a post is substantively revised after publishing. Renders an "Updated" date on the post page when it differs from `date`. |

Frontmatter is trusted as-is — there is no validation layer parsing or checking it (see
Non-goals). Keep new fields off this list unless you're deliberately extending the schema.

### Draft workflow

- `draft: true` excludes the post from the production build, but it's still visible when
  running `bun run dev`.
- Flip to `draft: false` and push to publish.

## Routing conventions

- `astro.config.ts` — the redirects `/` (307) and `/contact` (308) to `/home`, and
  `trailingSlash: "never"`. `astro preview` does not apply the redirects; `astro dev` and Vercel do.
- `src/layouts/layout.astro` — wraps every page: head tags (`title`, `description`, `ogTitle`
  props), the inline script that sets the theme before first paint, the chalk filters, the theme
  corner (`theme-corner`), the sticky header (`site-header`) and a 680px content column. No footer.
- `src/pages/home.astro` — About page, with the 3 latest posts from `getPosts()`.
- `src/pages/posts/index.astro` — every post, grouped by year with `groupPostsByYear()`
  (`src/lib/posts.utils.ts`), newest first. No pagination — this is intentionally the simplest
  thing that works at personal-blog scale.
- `src/pages/posts/[slug].astro` — individual post, one per entry of `getPosts()`. Reading time
  comes from the entry's `body` (`getReadingMinutes()`, 200 words per minute).
- `src/pages/projects.astro` — project cards from `src/lib/projects.constants.ts`.
- `src/pages/photos.astro` — every photo from `getGalleryPhotos()`
  (`src/lib/server/photos.server.ts`) in `photo-wall`, each a `photo-print` opening in
  `photo-viewer` (a native modal `<dialog>`). The wall is one island, because `photo-print` takes a
  callback and `.astro` cannot pass functions to an island.
- `src/pages/404.astro` — any unknown URL.

The theme lives in a cookie that only the browser reads, so without JavaScript the site is always
light. Links load full pages, prefetched on hover (`prefetchAll`).

Whitespace in `.astro` follows JSX: a line break next to a tag is not a space. Write `{" "}` where
text meets an inline tag across lines.

## Photos

`/photos` is curated: posts may show its photos, but a post's own co-located images never appear
on it. To add photos from a folder, use the `add-photos` skill (`.claude/skills/add-photos/`).

- `content/photos/<slug>.jpg` plus `content/photos/photos.json`, an array in display order (newest
  first). The slug is the filename and the handle posts use; it is never the shot date or the
  camera's filename, and there are no date folders. `add-photo.sh` gives new photos a hash
  slug and empty `caption` and `alt`; `scripts/name-photo.sh <slug> <new-slug> <caption> <alt>`
  renames the JPEG and its entry together. Never rename one without the other.
- **Every website copy has no metadata at all**: no GPS, dates, serial numbers or camera tags. The
  camera details the page shows live in `photos.json`, and only for photos that show them. The
  repo is public, so details left out there are not just hidden but absent.
- `scripts/add-photo.sh [--meta | --no-meta] <file or folder>...` is the only way in. It adds
  photos oldest first (newest ends on top) and skips any whose processed bytes match a JPEG already
  in `content/photos/`, whatever its slug. It applies the EXIF rotation to the pixels, shrinks to
  fit 2400px, converts to sRGB, drops all metadata (`vipsthumbnail … [keep=none]`), and runs the
  check below on its own output. It reads only camera, lens, focal length, aperture, shutter and
  ISO from the original, mapped through `scripts/photo-gear.json` (display names; `kind` `camera`
  or `phone`; `interchangeableLens`). An unknown camera or lens stops it: add it to that file.
  Details are written for cameras and left out for phones unless `--meta`/`--no-meta` says
  otherwise.
- Display rules (`src/lib/photos.utils.ts`): the lens, and the focal length as recorded (not
  35mm-equivalent), only for interchangeable lenses; shutter speeds as recorded (`1/53s`).
- `scripts/check-photo-metadata.sh` allows a fixed set of structural exiftool groups and fails on
  anything else. lefthook runs it with `--staged` on every staged image under `content/`, checking
  the staged blob rather than the working tree.
- In a post: `import Photo from "$lib/components/photo/photo.astro"` below the `.mdx` frontmatter,
  then `<Photo slug="…" />`, without a `client:*` directive. `src/lib/photos.test.ts` fails on a slug missing from `photos.json`,
  and on a JPEG and `photos.json` that disagree. Wrap several `<Photo>`s in `<PhotoRow>`
  (`photo-row.astro`) to show them side by side, stacked on mobile.
- `"hidden": true` on a `photos.json` entry keeps it off `/photos` (`getGalleryPhotos()`) while posts
  can still show it: for images that belong in a post but not on the wall, such as screenshots.
- `getImage()` makes AVIF/WebP/JPEG at 400–2400px at build time; it never enlarges. Uncached that
  takes about a minute for all photos; the cache lives in `node_modules/.astro`.

## File structure

```
julianelda.io/
├── content/
│   ├── photos/
│   │   ├── photos.json            # /photos entries, display order
│   │   └── <slug>.jpg             # metadata-free, ≤2400px (scripts/add-photo.sh)
│   └── posts/
│       └── <slug>/
│           ├── index.mdx          # post body + frontmatter
│           └── *.{png,jpg,svg,…}  # co-located post images
├── src/
│   ├── content.config.ts          # the posts collection, no schema
│   ├── layouts/layout.astro       # head, theme script, chalk filters, header
│   ├── lib/
│   │   ├── components/            # .astro: leader-row, photo, photo-row (for posts),
│   │   │                          #   project-card, section-heading, site-header
│   │   │                          # .svelte: photo-figure, photo-print, photo-viewer,
│   │   │                          #   photo-wall, theme-corner
│   │   └── server/                # getPosts(), getPhoto(), getGalleryPhotos():
│   │                              #   build time only, never import them in an island
│   ├── pages/
│   │   ├── 404.astro
│   │   ├── home.astro             # About page
│   │   ├── photos.astro
│   │   ├── posts/
│   │   │   ├── [slug].astro       # individual post
│   │   │   └── index.astro        # all posts, grouped by year
│   │   └── projects.astro
│   └── styles/layout.css          # tokens, @font-face, .marker, .post-body
├── scripts/
│   ├── add-photo.sh               # the only way a photo enters content/photos/
│   ├── name-photo.sh              # readable slug, caption, alt for an added photo
│   ├── check-photo-metadata.sh    # pre-commit: images carry no metadata
│   └── photo-gear.json            # camera and lens display names
├── public/                        # served at the site root, unhashed
│   ├── favicon.ico                # must stay at / — external fetchers
│   ├── favicon.svg                #   (Vercel, crawlers, unfurlers) look
│   ├── apple-touch-icon.png       #   there, not in the HTML head
│   └── robots.txt
├── astro.config.ts                # integrations, Markdown, redirects, Tailwind
├── vitest.config.ts               # node and browser projects, on getViteConfig()
├── vercel.json                    # framework preset
├── AGENTS.md                      # coding conventions
└── CLAUDE.md                      # this file
```

## Fonts

Heliotrope is licensed from MB Type, and the licence forbids storing the font files
anywhere non-licensees can reach. This repo is public, so **never commit them**.
They come from the private `@julianelda-private/heliotrope` package on GitHub Packages
(repo `julianelda-private/heliotrope`), whose `heliotrope-3.css` and `heliotrope-4.css`
hold the `@font-face` rules that `layout.css` imports; Vite bundles the woff2 from there.

- `.npmrc` sends the `@julianelda-private` scope to `npm.pkg.github.com`, authenticated
  by `NPM_GITHUB_TOKEN`: a classic PAT with only `read:packages` (fine-grained tokens
  do not work with the npm registry). Set it in your shell and on Vercel; without it,
  `bun install` fails with a 401.
- To update the fonts, publish a new version from the heliotrope repo (bump
  `package.json`, push a matching `v*` tag) and bump the dependency here.

## Non-goals

The following were considered and deliberately deferred or rejected — do not introduce
any of them without asking first:

- No CMS backend of any kind (not Sveltia, not Decap, not a Supabase-backed admin panel)
- No Zod/Velite content validation layer — frontmatter is trusted as-is for now
- No RSS feed, sitemap, OG image generation, comments (giscus), search (Pagefind), or
  analytics yet — these were considered and deliberately deferred, not forgotten

## Commands

```
bun run dev       # astro dev server
bun run build     # astro build (production), into .vercel/output
bun run preview   # serve the production build locally, without the redirects
bun run check     # astro check && svelte-check
bun run lint      # oxlint && eslint .
bun run format    # oxfmt
bun run test      # test:unit (vitest, --run) then test:e2e (playwright)
```

## Agent workflow notes

- `astro dev` and `astro preview` move themselves to the background when an agent runs them, and
  the command returns. Manage them with `bunx astro dev status`, `stop` and `logs` (the same for
  `preview`). `--ignore-lock` keeps `astro dev` in the foreground; the e2e tests use it.
- Before running `bun run dev`, check whether a dev server is already running (`bunx astro dev
  status`, or something listening on port 5173) and reuse it instead of starting a second one.
- Keep a single `vite` in `node_modules`: when `astro` brings its own nested copy, the unit tests
  get about 100 times slower and `vitest.config.ts` fails the type check. `bun update vite` fixes it.
- Invoke the `playwright-cli` skill via `bunx playwright-cli ...`, not `npx` — this repo
  uses Bun as its package manager/runtime.
- `flake.nix` (loaded by direnv via `.envrc`) provides bun, node, exiftool, vips and jq (for the
  photo scripts), Lighthouse (`lighthouse <url>`, with its own Chromium) and the Playwright browsers. The agent's shell does not load direnv, so run those
  tools via `nix develop -c …`. The browsers come from the flake because on NixOS the ones
  Playwright downloads itself cannot run. They only work with the npm Playwright of the same version, so `playwright` and
  `@playwright/test` are pinned exactly to the flake's `playwright-driver`, and
  `overrides` in `package.json` forces `@playwright/cli` onto that same `playwright-core`
  instead of its bundled alpha. After `nix flake update`, the shell prints the
  `bun add` line that re-pins them; update the `overrides` to match.
