# Production deployment

StoreVXM can run as a Vite static site on Vercel and a FastAPI/Qdrant stack on a small Ubuntu VPS. The deployment files keep Qdrant and the API off public host ports; Caddy publishes the API over HTTPS. Qdrant's collection and the embedding model cache use persistent Docker volumes.

## Vercel frontend

Import `advxm/storeVXM` into Vercel and set the project Root Directory to `frontend`. Vercel detects Vite; use `npm run build` and `dist` if it asks for the build command or output directory. Add `VITE_API_BASE_URL=https://store-api.advxm.space` for Production (and Preview if preview builds should call the production API). Redeploy after changing environment variables. The `frontend/vercel.json` rewrite sends React Router paths back to `index.html`.

Attach `store.advxm.space` to the Vercel project, then add the DNS records Vercel shows for that project. Use those exact values because Vercel can vary records by domain and account.

## VPS backend and Qdrant

The compose stack is in `deploy/compose.yml`. It runs the API, a pinned Qdrant image, and Caddy. Qdrant has API-key authentication and no public port mapping. The API is only reachable through Caddy. Caddy requests and renews the API TLS certificate automatically, which requires DNS for `store-api.advxm.space` to point to the VPS and inbound TCP 80/443 to be allowed by the VPS firewall and Oracle Cloud networking rules.

On the VPS, install Docker Engine and the Docker Compose plugin from Docker's official Ubuntu repository. Clone the repo to `/opt/storevxm`, then configure the server:

```bash
cd /opt/storevxm
cp deploy/.env.example deploy/.env
openssl rand -hex 32
```

Edit `deploy/.env`: keep `API_DOMAIN=store-api.advxm.space`, set `QDRANT_API_KEY` to the random value, and set `CORS_ORIGINS` to the Vercel production origin (for example, `https://store.advxm.space`). Keep this file private; it is ignored by Git.

Start the stack and initialize the product vectors:

```bash
docker compose --env-file deploy/.env -f deploy/compose.yml up -d --build
docker compose --env-file deploy/.env -f deploy/compose.yml run --rm api python backend/ingest.py
docker compose --env-file deploy/.env -f deploy/compose.yml ps
```

The first semantic search downloads the embedding model into a persistent volume. Verify the service at `https://store-api.advxm.space/health` and then test catalogue, keyword, and semantic searches from the deployed frontend.

## Updating

After reviewed source changes are pushed to `main`, update the VPS with `git pull` and rerun the compose `up -d --build` command. Vercel builds the connected Git commit automatically. Do not overwrite `deploy/.env` during updates.
