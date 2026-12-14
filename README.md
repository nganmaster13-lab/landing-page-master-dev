# Master Dev — studio website & live Admin CMS

Landing page, Privacy Policy (`/policy`), Terms of Service (`/terms`), app-specific
legal/support pages (`/yestero/*`, `/conduit-bending/*`, `/star-finder/*`, `/potto/*`, `/speaker-remote/*`, plus any app added later via `/admin`), and the `/admin` portal backed by **Cloud Firestore** and **Cloudflare R2**.

## Run locally

Prerequisites: Node.js 22+

```bash
npm install
npm run dev      # http://localhost:3000 (Admin at /admin)
npm run build    # production build in dist/ + prerendered static legal routes
npm test         # run automated unit/integration tests
```

## Live CMS & Asset Storage (`/admin`)

- **Firestore** stores studio settings, apps, app-specific legal/support documents, and studio legal pages (`site/settings`, `apps/*`, `app_legal_groups/*`, `studio_legal/*`).
- **Cloudflare R2** stores app icons, cover images, screenshots, and brand logo, uploaded directly from `/admin` through the Netlify Function `/api/r2/*` (also mounted in `npm run dev`).
- Existing bundled data in `src/data/db.json` and `src/data/legal/*.ts` remains as an instant zero-downtime fallback before Firestore is seeded.

See [`ADMIN_SETUP.md`](ADMIN_SETUP.md) for the complete step-by-step setup guide for Firebase, Cloudflare R2, Netlify Environment Variables, and asset migration.

## Deploy to Netlify

The repository includes [`netlify.toml`](netlify.toml), which runs `npm run build`, publishes `dist`, and deploys the R2 API function at `netlify/functions/r2.mts` (`/api/r2/*`).
Client-side routes such as `/admin`, `/policy`, and newly added `/<new-app>/policy` routes fall back to `index.html`.
