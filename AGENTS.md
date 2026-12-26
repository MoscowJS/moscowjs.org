# AGENTS.md

This file provides guidance to AI coding agents (Claude Code, Codex, Cursor, etc.) when working with code in this repository. `CLAUDE.md` is a symlink to this file.

## Project overview

Astro (v5, TypeScript) static site for moscowjs.org with React (v17) client islands for interactive features. Content (pages, speakers, talks, meetups, partners, config) is sourced at build time from a headless Directus CMS via its REST API (`src/directus/`). A small set of interactive features (Q&A during talks, login, CFP form) run client-side against Firebase (Auth + Realtime Database) or the CFP BFF API.

### Astro architecture

- **Directories:** Astro source files live in `src-astro/` (`tsconfig.astro.json`), static assets live in `astro-public/`, and Astro builds the static site into `dist/`.
- **Routes:** `/`, `/login/`, `/qna/talk/:index/`, `/events/:slug/`, `/speakers/:slug/`, `/talks/:slug/`, and the Directus pages with the template `cfp`, `qna`, `events`, `speakers`, `page`, or `contacts` (`src-astro/pages/[...slug].astro`).
- **Directus data layer:** Read Directus data only through `src/directus/`. If Directus is not available, the build must fail without fallback content.
- **React in Astro:** Static React components render at build time without a `client:*` directive. Use `client:only="react"` only for the Firebase islands (login and Q&A). Do not use the styled-components `css` prop, because Astro has no Babel plugin for it: use `styled(Component)`.
- **GitHub Pages files:** Astro copies `astro-public/CNAME` (custom domain), `astro-public/.nojekyll` (lets GitHub Pages serve the `_astro/` directory), `astro-public/favicon-32x32.png`, `astro-public/icon-192x192.png`, and `astro-public/manifest.webmanifest` into `dist/`.

## Commands

```
npm run dev            # astro dev with dotenv loaded — local Astro dev server
npm run develop        # alias for npm run dev
npm run build          # astro build with dotenv loaded (outputs to dist/)
npm run astro:dev      # alias for npm run dev
npm run astro:build    # alias for npm run build
npm run astro:check    # astro check --tsconfig tsconfig.astro.json (Astro typecheck)
npm test               # unit and build tests for scripts/, src/directus/, and src/features/qna/
npm run serve          # astro preview — serve the production build locally
npm run lint:tsc       # tsc --noEmit (TypeScript check for src/, excludes src-astro/)
npm run lint:prettier  # prettier . --check
npm run deploy         # build && gh-pages --dotfiles -d dist
```

Node version is pinned via `.node-version` (26.15.1) — use `n auto` or `fnm use` (`nvm` does not read this file).

Pre-commit (husky + lint-staged) runs `prettier --write` on staged `*.{js,ts,json,md,y*ml}` files. Don't bypass this with `--no-verify`.

### Local setup

Requires a `.env` (copy from `.env.example`). Required vars: `DIRECTUS_URL`, `DIRECTUS_TOKEN`, `GATSBY_BFF_API_URL` (used by the CFP form at build time), and optionally `SITE_URL`. `DIRECTUS_TOKEN` is a personal access token from the Directus admin panel.

## Architecture

### Data flow: Directus → `src/directus/` → Astro pages

All content lives in Directus, not in the repo. `src/directus/` fetches Directus collections at build time and caches results per build.

Astro pages under `src-astro/pages/` generate static routes via `getStaticPaths`:

- `src-astro/pages/index.astro` → `/`
- `src-astro/pages/speakers/[slug].astro` → `/speakers/:name/`
- `src-astro/pages/talks/[slug].astro` → `/talks/:title/`
- `src-astro/pages/events/[slug].astro` → `/events/:slug/`
- `src-astro/pages/[...slug].astro` → Directus `pages` (templates `cfp`, `qna`, `events`, `speakers`, `page`, `contacts`) → `/:slug/`
- `src-astro/pages/login.astro` → `/login/`
- `src-astro/pages/qna/talk/[index].astro` → `/qna/talk/:index/`

Page paths are built by `src/utils/paths.ts` (`speakerPath`, `talkPath`, `eventPath`, `pagePath`), which all funnel through a shared `slugify` (uses `src/utils/charMap.ts` to transliterate Cyrillic, lowercases, strips punctuation). Always reuse these helpers instead of building URLs by hand — page creation and any in-app links must produce identical paths.

Pagination behavior differs between PR checks (`GITHUB_ACTIONS_PR=1`, single page of 10 for persons/talks/meetups) and production builds (`GITHUB_ACTIONS_PR` unset or `0`, paginates 100 at a time). Published `pages` always paginate completely.

### Directory layout

- `src-astro/pages/*` — Astro route entry points.
- `src-astro/components/*` — Astro presentation components (events, speakers, talks, partners, media, Header, CfpForm, ContactsContent).
- `src-astro/layouts/BaseLayout.astro` — shared HTML shell, head metadata, header, hero, and footer.
- `src-astro/styles/global.css` — global CSS variables and base styles.
- `src-astro/islands/*` — React `client:only="react"` island wrappers for Q&A.
- `src/directus/*` — Directus REST client, queries, loaders, asset helpers, and unit tests.
- `src/features/*` — interactive client-side feature modules (`qna`, `login`, `firebase`).
- `src/components/layout`, `src/components/elements`, `src/components/forms`, `src/components/icons` — shared, presentational UI building blocks (styled-components), independent of Directus/Firebase.
- `src/models/*.h.ts` — hand-written TypeScript types mirroring Directus collection shapes.
- `src/utils` — `paths.ts` (slugging/routing), `events.ts`, `speakers.ts`, `transformConfig.ts` (flattens Directus `config` key/value rows into an object), `typography.ts` (typography config), `charMap.ts`.

### Firebase-backed Q&A feature (`src/features/qna`)

Separate from the Directus content pipeline — this is client-only, real-time state for live Q&A during talks. Login (`src/features/login`) authenticates via Firebase Auth (see `firebaseui` usage); `src/features/firebase/index.ts` is a singleton (`FBApp.getInstance()`) wrapping `firebase.initializeApp` from `firebase/compat` (transitional: replace it with the modular SDK after the Astro migration) and exposing `auth()` / `database()`. Questions live under `questions/<sessionId>` in the Realtime Database; the active session id comes from Directus config (`type: "qna"`) via `SessionContext`, set per-page in `src-astro/islands/`. Admin status (`useIsAdmin`) is looked up at `admins/<uid>` (global, not per-meetup). Because Firebase touches `window`, the Q&A and login UI are Astro islands with `client:only="react"`, which do not run at build time.

A visitor is signed in anonymously on page load (`useAdd`) and can submit a question, which is pushed unpublished to `questions/<sessionId>/<questionId>`. Admins publish (`useAdminActions.publish`), mark answered (`setAnswered`), or delete (`remove`) questions; other attendees can upvote published, unanswered questions (`useUpvote`, gated by `userCanVote` in `useQnaList`).

**To open Q&A for a new meetup:** in the Directus admin (Content → Config), edit the row named `session` (type `qna`) and set its `Value` to a new unique id (e.g. `mjs71`). Don't reuse a previous meetup's id, or new questions will mix with old ones in Firebase.

### Code style

- No semicolons, single quotes, `arrowParens: avoid` (prettier-enforced — see `.prettierrc`).
- 2-space indent, LF endings (`.editorconfig`).
- Path imports are relative (no `@/` alias) despite `baseUrl` in `tsconfig.json`.
