# Placeholder Posts

A three-page site built with **Next.js 16 (App Router)** and **TypeScript** on top of
[JSONPlaceholder](https://jsonplaceholder.typicode.com/).

| Page     | URL                   | What it does                                                                           |
| -------- | --------------------- | -------------------------------------------------------------------------------------- |
| Home     | `/`                   | 12 post snippets and a **Show more** button that adds the next 12                      |
| Post     | `/post-{id}`          | Full text of a post, a button to its comments, links to the previous and the next post |
| Comments | `/post-{id}-comments` | Comments of the post and a form; a new comment appears on the page                     |

API endpoints used: `GET /posts`, `GET /posts/{id}`, `GET /posts/{id}/comments`,
`POST /posts/{id}/comments`.

## Running it

Requirements: Node.js 22+ and pnpm 10 (`corepack enable`), or just Docker.

```bash
pnpm install
pnpm dev                    # http://localhost:3000

pnpm build && pnpm start    # production build
```

### Docker

```bash
docker build -t nextjs-posts .
docker run --rm -p 3000:3000 nextjs-posts
```

or

```bash
docker compose up --build
```

The image is a multi-stage build that ships only the Next.js standalone server, runs as
a non-root user and has a `HEALTHCHECK` on `/api/health`. The build prerenders pages, so
it needs network access to the API.

### Configuration

| Variable       | Default                                | Purpose                  |
| -------------- | -------------------------------------- | ------------------------ |
| `API_BASE_URL` | `https://jsonplaceholder.typicode.com` | Base URL of the REST API |

### Scripts

| Script           | Purpose                                |
| ---------------- | -------------------------------------- |
| `pnpm dev`       | Development server                     |
| `pnpm build`     | Production build                       |
| `pnpm start`     | Serve the production build             |
| `pnpm lint`      | ESLint                                 |
| `pnpm typecheck` | Generate route types and run `tsc`     |
| `pnpm format`    | Prettier (with Tailwind class sorting) |

## The routing nuance

The required URLs cannot be expressed with App Router folders:

1. **A dynamic segment must be a whole path segment.** `app/posts/[id]` is a dynamic
   route; a folder named `app/post-[id]` is not. There is no syntax for "literal prefix
   plus parameter" inside one segment.
2. **Both URLs are a single segment.** `/post-5` and `/post-5-comments` sit on the same
   level, so the comments page cannot be a folder nested under the post.

### Solution: conventional routes inside, a proxy at the edge

The file system keeps ordinary, idiomatic routes, and `src/proxy.ts` (the Next.js 16
successor of `middleware.ts`) translates the public URLs onto them:

```
/post-5            ──rewrite──▶  app/posts/[id]/page.tsx
/post-5-comments   ──rewrite──▶  app/posts/[id]/comments/page.tsx
/posts/5           ──▶  404   (internal routes are not addressable)
```

- A rewrite keeps `/post-5` in the address bar, and it applies to client-side
  navigations and Server Function calls as well as to document requests.
- The proxy only ever sees the original request, so it can tell a rewritten request
  from someone typing the internal URL, and answers the latter with a 404. Every page
  has exactly one URL.
- `src/lib/routes.ts` is the single source of truth: the URL builders
  (`routes.post(id)`, `routes.postComments(id)`) used by every link, and the pattern the
  proxy matches. No URL is written by hand anywhere else.
- The pattern accepts positive integers without leading zeros, so `/post-abc`, `/post-0`
  and `/post-007` are 404s before any page code runs.

### Alternatives considered

| Approach                            | Why not                                                                                                                                                      |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| One catch-all `app/[slug]/page.tsx` | Works, but two different pages share one route file, and with it one `loading`, `generateStaticParams` and `generateMetadata`. Every new page adds a branch. |
| `rewrites()` in `next.config.ts`    | Same idea with less code, but the internal `/posts/5` stays publicly reachable, so every page has two URLs.                                                  |

## Architecture

```
src/
  proxy.ts                  public URL -> internal route rewrite
  app/                      routes only: composition, metadata, loading/error/not-found
    page.tsx                /
    posts/[id]/page.tsx     /post-{id}
    posts/[id]/comments/    /post-{id}-comments
    api/health/route.ts     liveness probe
  features/
    posts/                  post card, feed items, pagination state, Show more link
    comments/               comment list and form, Server Function, localStorage store
  lib/
    routes.ts               URL builders and the public-path matcher
    schemas.ts              zod schemas and inferred types (API payloads, comment form)
    api/                    the only code that talks to the API
  components/               layout pieces and shadcn/ui primitives (components/ui)
```

Dependencies point one way: `app` → `features` → `lib`. The API layer is marked
`server-only`, so it cannot be bundled into client code by accident.

### Data layer

`lib/api/client.ts` is the single HTTP entry point: base URL, a 10 s timeout, a typed
`ApiError` for non-2xx answers, and **zod validation of every response**, so the types
used in components are checked at runtime, not assumed.

Reads are cached with the Cache Components model (`"use cache"` + `cacheLife("hours")` +
`cacheTag`), which is the default for new Next.js 16 apps.

### Rendering

| Route                   | Strategy                                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                     | Partial prerendering: the first 12 posts are in the static shell; everything that depends on `?page=` streams in behind `<Suspense>`. |
| `/post-{id}` + comments | Fully static. The first 12 posts are prerendered at build time, the rest are rendered on first request and cached (ISR).              |

**Real 404 status codes.** With streaming, a page that discovers "not found" after the
response has started can only show a not-found UI inside a `200`. The post routes export
`ensureStatic = "navigation"`, which makes the first request for an unknown id wait for
the complete render, so `/post-101` answers with an actual `404`.

### Show more

Show more is a link to `/?page=N+1`, not client state:

- the feed state lives in the URL, so it survives reload, back/forward and sharing;
- the additional posts are rendered on the server, with no client-side fetching code;
- `scroll={false}` keeps the reader's position, and the already visible cards stay
  mounted while the next 12 are appended;
- the link is prefetched, so the next page is usually ready before the click;
  `useLinkStatus` shows a spinner when it is not;
- `x-total-count` from the API decides when the button is replaced by an end note.

### Comments

Submitting the form goes through three stages:

1. the input is validated in the browser with the shared zod schema and the comment is
   shown immediately (`useOptimistic`);
2. a Server Function validates it again (it is a public endpoint) and sends
   `POST /posts/{id}/comments`;
3. on success the comment echoed by the API is saved; on failure the optimistic entry
   disappears, an error is shown and the form keeps what was typed.

JSONPlaceholder acknowledges the POST but does not store anything, so a confirmed
comment is kept in `localStorage` per post, through a small `useSyncExternalStore`
store. It survives a reload, stays in sync across tabs and can be removed. If storage is
unavailable, the store falls back to memory for the session.

The form is accessible: labelled fields, `aria-invalid` and `aria-describedby` on
errors, focus moved to the first invalid field, and a status message on success.

### UI

Tailwind CSS 4 with shadcn/ui primitives, one accent colour, and light and dark themes
that follow the operating system.

- **Home:** cards with author, post number and a snippet; a progress bar shows how many
  of the posts are on the page.
- **Post:** author and comment count under the title, a "Join the discussion" card with
  the comments button, and previous/next links with the neighbouring titles.
- **Comments:** avatars coloured by a hash of the commenter's email, and the form in its
  own card.

Only the three required endpoints are used. A post carries a numeric `userId` and user
profiles live under `/users`, so authors are shown as "Author 1", "Author 2", and so on.

## Trade-offs and limitations

- Locally posted comments are visible only in the browser that posted them. That is a
  consequence of the demo API, not a design goal.
- The comment form needs JavaScript; reading posts and comments does not.
- The build calls the API (to prerender), so an API outage fails the build rather than
  producing empty pages.
- There is no automated test suite. CI runs formatting, lint, type checking, the
  production build and the Docker build (`.github/workflows/ci.yml`).

## Stack

Next.js 16.5 · React 19 · TypeScript (strict) · Tailwind CSS 4 · shadcn/ui · zod · pnpm
