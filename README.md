# saravanaraja.in (v2)

Next.js 16 + TypeScript, Keystatic CMS, Three.js and GSAP. Neubrutalist, dark and light themes.

## Run

```bash
npm install
npm run dev
```

- Site: http://localhost:3000
- CMS: http://localhost:3000/keystatic (edit pages, projects and blog posts)

## Where content lives

All content is plain files in `content/`, edited through Keystatic:

| What | File |
|---|---|
| Name, hero, socials, ticker | `content/site.yaml` |
| Home: "What I work on", "Tools I use" | `content/home.yaml` |
| About page | `content/about.mdoc` |
| Projects | `content/projects/*.mdoc` |
| Blog posts | `content/posts/*.mdoc` |

Images uploaded in the CMS go to `public/images/`.

## Editing on the live site

Locally, Keystatic writes straight to `content/`. To edit from the deployed site:

1. Push this repo to GitHub and deploy on Vercel.
2. Set `NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO=owner/repo` in Vercel.
3. Open `/keystatic` on the live site and follow the prompt to create the Keystatic GitHub app.
   It adds `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET` and `KEYSTATIC_SECRET`.

4. Set `KEYSTATIC_BASIC_AUTH=user:a-long-password` in Vercel.

Every save then becomes a commit, and Vercel redeploys.

## How /keystatic is protected (`proxy.ts`)

| Where | What happens |
|---|---|
| `npm run dev` | Open, edits write to `content/` |
| Production, no GitHub repo set | `/keystatic` and its API return 404 |
| Production, GitHub mode, no password set | 404 (fails closed) |
| Production, GitHub mode + password | Password prompt, then GitHub sign-in. Only accounts with write access to the repo can save |

`robots.txt` also tells crawlers to skip `/keystatic` and `/api/`. See `.env.example` for every variable.

## How the CMS is protected

`proxy.ts` guards `/keystatic` and `/api/keystatic`:

- **Production without GitHub mode:** the CMS returns 404. Local mode writes to disk, so it never runs on a server.
- **GitHub mode:** saving needs a GitHub login with write access to the repo.
- **Optional password:** set `KEYSTATIC_ADMIN_USER` and `KEYSTATIC_ADMIN_PASSWORD` to add a browser sign-in prompt before the CMS loads.
- The CMS is excluded from `robots.txt` and sent with `noindex`.

See `.env.example` for every variable.

## Code map

- `app/(site)/` pages: home, projects, project detail, blog, post, about
- `app/keystatic/`, `app/api/keystatic/` CMS admin
- `components/` hero ring, ticker, command palette (⌘K), screenshot tabs, Voizy diagram, stemit terminal + mixer
- `lib/scenes.ts` Three.js scenes, `lib/audio.ts` Web Audio loop, `lib/markdoc.tsx` post renderer with Shiki
- `prototype/` the earlier single-page Vite prototype, kept for reference

## Hero photo

`public/images/site/saravana-cutout.webp` is a background-removed cut-out (transparent PNG/WebP, about 850x880).
To swap in a Gemini-generated image, save it at the same path, or change the `src` in `app/(site)/page.tsx`.
