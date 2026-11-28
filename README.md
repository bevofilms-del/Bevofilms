# BevoFilms — GitHub Pages + NocoDB starter

This frontend is a static Vite/React website. GitHub Pages hosts it; NocoDB is used to manage catalog data.

## Important security note
GitHub Pages is static hosting. Any `VITE_` variable is compiled into public browser code. **Do not put a NocoDB API token, secret, or admin credential in this repo or GitHub Actions.** Admin catalog edits should be done inside NocoDB. For live website reading, use a public, read-only JSON endpoint or a small backend/proxy that protects tokens. The frontend demo can run without an endpoint.

## Catalog fields
Suggested NocoDB table fields: `title`, `type` (Movie/Series), `year`, `genre`, `rating`, `seasons`, `poster`, `description`, `play_url`, `download_url`. For series, add a separate Episodes table with `series_id`, `season`, `episode`, `title`, and authorized `play_url`.

## Local preview
1. Install Node.js 20+
2. Run `npm install`
3. Run `npm run dev`

## GitHub Pages deployment
1. Upload the project files to a GitHub repository (not the ZIP itself).
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, select **GitHub Actions**.
4. The workflow at `.github/workflows/pages.yml` builds and deploys the site when you push to `main`.

## NocoDB connection
Set `VITE_NOCODB_PUBLIC_ENDPOINT` to a **public read-only JSON endpoint** that returns rows (either a JSON array or an object with `list`, `records`, or `data`). Endpoint fields are mapped to the catalog names listed above. If your NocoDB instance does not expose a safe public JSON endpoint, do not expose its API token; use a protected server-side proxy instead.

## Limits
The Admin button is a UI demo only and does not save records. Manage catalog entries in NocoDB. Playback/download buttons are placeholders until you add links to media you are authorized to distribute.

## Live NocoDB connection (secure read-only)
This starter includes `nocodb-worker.js`, a Cloudflare Worker proxy. GitHub Pages cannot securely keep NocoDB API tokens in browser code, so do not put the token in `.env`, Vite variables, or repository files.

1. In Cloudflare, create a Worker and paste the contents of `nocodb-worker.js`.
2. In Worker Settings → Variables and Secrets, set:
   - Secret `NOCODB_TOKEN`: a NocoDB token with read-only access to the Movies table if your plan supports scoped tokens.
   - Variable `NOCODB_BASE_ID`: `3f456672-b8a8-4b4a-a0a4-0c4ab1237f9a`
   - Variable `NOCODB_TABLE_ID`: `m2zly3kwhim6n8l`
3. Deploy the Worker and copy its URL (for example, `https://bevofilms-catalog.<your-subdomain>.workers.dev`).
4. In GitHub repository Settings → Secrets and variables → Actions → Variables, create `VITE_NOCODB_PUBLIC_ENDPOINT` with the Worker URL.
5. Push/commit to `main` to trigger the GitHub Pages workflow. This catalog endpoint is read-only and filters records to `Published=true`.

Expected NocoDB field names in Movies: `Name`, `Translator`, `Country`, `Description`, `Categories`, `Image URL`, `Banner URL`, `Video URL`, `Featured`, `Recommended`, `Published`, `Views`. The frontend normalizes these fields into catalog cards. Add any video URL only for media you are authorized to stream or distribute.

Note: the Worker currently reads the first page (up to 100 records). If the catalog grows beyond that, pagination should be added.
