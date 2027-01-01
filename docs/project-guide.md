# StoreVXM project guide

StoreVXM is a demonstration storefront for finding fictional electronics by describing what you need. The catalogue contains 500 generated products across laptops, smartphones, tablets, headphones, and accessories. The app lets someone browse products, search by meaning or by matching words, compare the two methods, view product details, and keep a demo shopping bag in the browser.

The product catalogue and brands are synthetic. The shopping bag is a frontend demo; it does not place orders or accept payment.

## What we built

- A responsive React storefront with category browsing, search, product details, and a local browser shopping bag.
- A FastAPI service that serves catalogue data and exposes separate semantic and keyword search endpoints.
- A Qdrant vector collection containing one embedding and product payload for each catalogue item.
- A SQLite FTS5 keyword index built in memory when the API starts.
- A production setup with the static frontend on Vercel and the API plus Qdrant on an Oracle Ubuntu VPS.

## How the pieces connect

```mermaid
flowchart LR
    Visitor[Visitor's browser] -->|Storefront files| Vercel[Vercel frontend<br/>store.advxm.space]
    Vercel -->|HTTPS API requests| Caddy[Existing Caddy proxy<br/>VPS]
    Caddy -->|Private Docker network| API[FastAPI API]
    API -->|Semantic query vector| Qdrant[(Qdrant<br/>products collection)]
    API -->|Keyword query| FTS[(SQLite FTS5<br/>in-memory index)]
    API -->|Catalogue and detail requests| JSON[dataset/products.json]
    Ingest[backend/ingest.py] -->|Embeddings and product payloads| Qdrant
    JSON --> Ingest
```

The browser only calls FastAPI. It never connects to Qdrant, and the Qdrant API key is never included in frontend code. Caddy terminates HTTPS for the API hostname and forwards requests to the API container on the private Docker network.

## The vector database and semantic search

### What Qdrant stores

Qdrant is the vector database. The `products` collection stores one point for each product:

- **ID:** the product's stable integer ID from the catalogue.
- **Vector:** a normalized, 384-number embedding of the product's searchable text.
- **Payload:** the product fields, including its name, brand, category, description, features, price, and image path.

The collection uses cosine distance. Since the vectors are normalized, cosine similarity gives the API a score for how closely a product's meaning matches a query.

### How product vectors are created

`backend/ingest.py` reads and validates `dataset/products.json`. For every product it joins the name, brand, category, description, and features into searchable text. It sends those texts to `sentence-transformers/all-MiniLM-L6-v2` in batches of 32, then upserts each vector and the original product payload into Qdrant.

Ingestion can be run again. The product ID is stable, so Qdrant updates the existing point instead of creating a duplicate. The model cache and Qdrant data are stored in persistent Docker volumes on the VPS.

### What happens during semantic search

1. The frontend sends a query such as `headphones for a noisy commute` to `POST /api/search/semantic`.
2. FastAPI encodes the query with the same Sentence Transformers model used for the product vectors.
3. FastAPI asks Qdrant for the closest vectors in the `products` collection.
4. Qdrant returns matching product payloads and similarity scores.
5. FastAPI returns the results to the storefront, which can display the match score.

Product vectors are made during ingestion. A search request only embeds the user's query; it does not rebuild all product vectors. The model loads on first use and is cached by the API process. Its files are also kept in a persistent Docker volume.

Semantic search can find useful products even when the query does not repeat their exact wording. It is still a similarity ranking, so a high score means the model considers the text close in meaning; it is not a guarantee or a purchase recommendation.

## How keyword search works

Keyword search is the comparison baseline. When FastAPI starts, it loads the catalogue and builds an in-memory SQLite FTS5 index over each product's name, brand, category, description, and features.

`POST /api/search/keyword` tokenizes the user's query, looks for matching words, and ranks the matches with SQLite's BM25 implementation. It does not use embeddings or Qdrant. The index is rebuilt from the catalogue whenever the API starts; it is not a separate persistent database.

The **Compare both** control sends the same query to both endpoints and shows their top results side by side. This makes the difference visible: semantic search looks for related meaning, while keyword search ranks literal word matches.

## API routes

The API base URL in production is `https://store-api.advxm.space`.

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Basic API health check. |
| `GET` | `/api/categories` | Return the available categories. |
| `GET` | `/api/products` | Return products; accepts category, price, offset, and limit filters. |
| `GET` | `/api/products/{id}` | Return one product by ID. |
| `POST` | `/api/search/semantic` | Search using the embedding model and Qdrant. |
| `POST` | `/api/search/keyword` | Search using SQLite FTS5 and BM25. |
| `GET` | `/docs` | FastAPI interactive API documentation. |

Both search routes accept a JSON body with `query` and optional `limit`, and return a response containing the mode, query, and result list. Semantic results include a similarity score; keyword results do not.

## Technology used

| Part | Technology | Role |
| --- | --- | --- |
| Frontend | React 18, TypeScript, Vite | Storefront pages and client-side routing. |
| UI | Tailwind CSS and project CSS | Layout, responsive styles, and visual identity. |
| HTTP client | Axios | Calls the FastAPI routes using `VITE_API_BASE_URL`. |
| Backend | Python 3.12, FastAPI, Pydantic, Uvicorn | Validates requests and serves catalogue and search results. |
| Embeddings | Sentence Transformers, `all-MiniLM-L6-v2`, PyTorch CPU | Converts product and query text to 384-dimensional vectors. |
| Vector database | Qdrant | Stores and searches product vectors and their payloads. |
| Keyword index | SQLite FTS5 | Builds a lightweight in-memory lexical search index. |
| Containers | Docker Compose | Runs the API and Qdrant on the VPS. |
| HTTPS proxy | Existing Caddy service | Handles certificates and forwards the API hostname to FastAPI. |
| Frontend hosting | Vercel | Builds and serves the Vite frontend from the GitHub repository. |
| DNS | Namecheap | Points the API and storefront hostnames to their services. |

## Hosting setup

### Frontend on Vercel

The GitHub repository is `advxm/storeVXM`. The Vercel project uses:

- **Root Directory:** `frontend`
- **Framework:** Vite
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Environment variable:** `VITE_API_BASE_URL=https://store-api.advxm.space`
- **Production domain:** `store.advxm.space`

The `frontend/vercel.json` rewrite sends client-side routes back to `index.html`, so product and search routes work when opened directly. Pushing a commit to the connected `main` branch triggers a Vercel build.

### API and Qdrant on the Oracle VPS

The Oracle VPS runs Ubuntu 22.04 LTS on ARM64, with 2 vCPUs and 11 GiB of RAM. It runs the StoreVXM API and Qdrant in Docker Compose. The API hostname is `store-api.advxm.space` and its Namecheap A record points to `84.8.219.146`.

The VPS already had a Caddy reverse proxy serving other projects on ports 80 and 443. StoreVXM shares that proxy's `pipeline-demo_web` Docker network. The existing Caddyfile has an additional `store-api.advxm.space` site block that forwards to the API container. This lets StoreVXM coexist with the other proxy sites.

Qdrant and FastAPI do not publish host ports. Qdrant is protected by an API key stored in the private VPS file `/opt/storevxm/deploy/.env`. Caddy is the public route to the API and obtains the API hostname's TLS certificate automatically. The `deploy_qdrant-data` and `deploy_embedding-cache` Docker volumes retain the product vectors and model files across container rebuilds. PyTorch is installed from its CPU wheel index because this VPS has no CUDA device.

### DNS records

The current DNS records are:

| Namecheap host | Type | Destination | Purpose |
| --- | --- | --- | --- |
| `store-api` | A | `84.8.219.146` | Sends the API hostname to the VPS. |
| `store` | CNAME | The project-specific target shown by Vercel | Sends the storefront hostname to Vercel. |

Vercel's CNAME target can vary by project. Use the value shown in the StoreVXM project's **Domains** page. The existing `api.advxm.space` record is separate and should stay as it is.

### CORS

The API reads browser origins from `CORS_ORIGINS` in `deploy/.env`. It currently allows the custom storefront origin `https://store.advxm.space` and the Vercel production URL `https://store-vxm-68u7.vercel.app`. If a new production hostname is used, add that exact origin to `CORS_ORIGINS` and recreate the API container. Do not add a trailing slash to an origin.

## Useful commands

Run these on the VPS from `/opt/storevxm`:

```bash
# Show API and Qdrant status
docker compose --env-file deploy/.env -f deploy/compose.yml ps

# View API logs
docker compose --env-file deploy/.env -f deploy/compose.yml logs -f api

# Check public API health
curl -fsS https://store-api.advxm.space/health
```

To re-ingest the current product catalogue and refresh Qdrant vectors:

```bash
docker compose --env-file deploy/.env -f deploy/compose.yml run --rm api python backend/ingest.py
```

To update the VPS API after backend or deployment source changes have been pushed to GitHub:

```bash
cd /opt/storevxm
git pull
docker compose --env-file deploy/.env -f deploy/compose.yml up -d --build --remove-orphans
```

The Vercel frontend updates from the connected Git commit automatically. The VPS API does not auto-update from GitHub; run the update commands above when backend source changes. Keep `deploy/.env` intact during updates.

## Running locally

From the repository root, start the API and frontend in separate terminals. Qdrant must be running, and the backend environment must point to it. The backend's `/docs` page is available at `http://127.0.0.1:8000/docs`; Vite serves the storefront at `http://127.0.0.1:5173`.

```powershell
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

```powershell
npm run dev --prefix frontend -- --host 127.0.0.1
```

For a shorter deployment checklist, see [deployment.md](deployment.md). For additional embedding and similarity notes, see [semantic-search.md](semantic-search.md).
