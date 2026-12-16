# Master Dev — studio website & live Admin CMS

Landing page, Privacy Policy (`/policy`), Terms of Service (`/terms`), app-specific
legal/support pages (`/yestero/*`, `/conduit-bending/*`, `/star-finder/*`, `/potto/*`, `/speaker-remote/*`, plus any app added later via `/admin`), and the `/admin` portal backed by **Cloud Firestore** and **Cloudflare R2**.

## Run locally

Prerequisites: Node.js 22+

```bash
npm install
npm run dev      # http://localhost:3000 (Admin at /admin)
npm run build    # production SPA build in dist/ (legal & app content loads live from Firestore)
npm test         # run automated unit/integration tests
```

## Live CMS & Asset Storage (`/admin`)

- **Firestore** stores studio settings, apps, app-specific legal/support documents, and studio legal pages (`site/settings`, `apps/*`, `app_legal_groups/*`, `studio_legal/*`).
- **Cloudflare R2** stores app icons, cover images, screenshots, and brand logo, uploaded directly from `/admin` through the Cloudflare Worker API (`cloudflare-worker/`) or `/api/r2/*` (also mounted in `npm run dev`).
- **JSON Quick-Import + Diff + Live Preview (`/admin` → `Import JSON` & `Xem trước`):** Drag-and-drop a standardized `cms-import.json` bundle (or entire release folder with local WebP assets) to create or update apps/legal pages, inspect field- and line-level Before/After diffs, preview actual public pages across Desktop/Tablet/Mobile, and upload local assets to R2 before confirming.
- **Shared Cross-Agent Skill (`master-dev-cms`):** Installed globally at `~/.agents/skills/master-dev-cms` (symlinked to Claude Code, Codex, and Antigravity) to generate validated `cms-import.json` bundles and WebP assets straight from any app repository.
- Existing bundled data in `src/data/db.json` and `src/data/legal/*.ts` remains as an instant zero-downtime fallback before Firestore is seeded.

Documentation:
- [`ADMIN_SETUP.md`](ADMIN_SETUP.md) — Firebase, Cloudflare R2, Netlify Environment Variables, and asset migration guide.
- [`docs/CMS_JSON_FORMAT.md`](docs/CMS_JSON_FORMAT.md) — JSON import schema, preset commands (`/master-dev-cms ...` / `$master-dev-cms ...`), and skill cheat sheet.
- `~/.agents/skills/master-dev-cms/README.md` — Full Vietnamese guide for using the shared skill across Claude Code, Codex, and Antigravity.

## Deploy to Netlify

The repository includes [`netlify.toml`](netlify.toml), which runs `npm run build`, publishes `dist`, and deploys the R2 API function at `netlify/functions/r2.mts` (`/api/r2/*`).
Client-side routes such as `/admin`, `/policy`, and newly added `/<new-app>/policy` routes fall back to `index.html`.
