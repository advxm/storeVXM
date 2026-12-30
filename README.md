# StoreVXM

StoreVXM is an academic demonstration of semantic product search for a fictional electronics store. The application compares natural-language retrieval through Sentence Transformers and Qdrant with a traditional keyword search baseline.

## Architecture

- `frontend/`: React, TypeScript, Vite and Tailwind user interface. Pages compose reusable components; `services/api.ts` will be the only HTTP boundary and will call the backend with Axios. The browser never connects to Qdrant.
- `backend/app/`: FastAPI application. `routes/` validates and serves HTTP endpoints, `schemas/` defines request and response models, `services/embedding.py` owns the shared embedding model, and `services/vector_search.py` queries Qdrant.
- `backend/ingest.py`: one-off/reusable ingestion entry point that reads the generated catalogue, prepares text, embeds products in batches and stores metadata and vectors in Qdrant.
- `dataset/`: generated synthetic product catalogue, added in Phase 2.
- `docs/`: learning and deployment notes, added as those phases are completed.

Data flow: the dataset generator writes `dataset/products.json`; ingestion embeds product text and stores vectors plus product payloads in Qdrant. At runtime, the frontend calls FastAPI. Semantic search embeds the query with the same model and searches Qdrant; keyword search uses a separate lexical baseline. Product catalogue and detail routes serve the product metadata.

## Planned development sequence

1. Project setup and folder structure
2. Synthetic dataset generation and validation
3. Embedding generation
4. Qdrant collection creation and data ingestion
5. Direct Python vector-search check
6. FastAPI backend
7. Backend verification through Swagger
8. React frontend
9. Frontend/backend integration
10. Keyword versus semantic comparison
11. Application verification
12. Deployment and documentation

## Prerequisites

- Python 3.10 or newer
- Node.js 20 or newer and npm
- A Qdrant instance for vector-search phases (local or cloud)

## Phase 1 setup

The directory structure is in place. Implementation and run instructions will be added phase by phase so each layer can be understood and checked before the next one is introduced.

## Environment and secrets

Backend configuration will be read from environment variables. Keep local `.env` files out of version control, and put production credentials only in the hosting provider's secret settings. Never put Qdrant credentials in the frontend.
## Phase 2: synthetic dataset

The catalogue is fictional and generated locally. From the repository root, run `python backend/generate_dataset.py` to regenerate `dataset/products.json`. The script uses a fixed seed and validates 500 records: 100 laptops, 100 smartphones, 100 tablets, 100 headphones and 100 accessories. Every record has a unique integer ID, a positive price, non-empty product text and features, and a local category illustration path. See [dataset/README.md](dataset/README.md) for details.

## Phase 3: product and query embeddings

`backend/app/services/embedding.py` owns the shared `sentence-transformers/all-MiniLM-L6-v2` model. `prepare_product_text()` combines each product's name, brand, category, description and features. `embed_texts()` encodes catalogue text in batches, while `embed_query()` uses that same cached model for a natural-language query. Both return normalized 384-dimensional vectors, suitable for the planned Qdrant cosine collection.

The model is loaded lazily and cached once per backend process. Product vectors will be generated in the Phase 4 ingestion flow and stored in Qdrant; search requests only encode the query, so product embeddings are not rebuilt for every search.

Install the Python dependency with `python -m pip install -r backend/requirements.txt`. A one-query smoke check can be run from the repository root:

```powershell
python -c "from backend.app.services.embedding import embed_query; vector = embed_query('lightweight laptop for university'); print(len(vector), round(sum(value * value for value in vector), 4))"
```

The expected output begins with `384 1.0` because the returned vector is normalized.

## Phase 4: Qdrant collection and ingestion

`backend/ingest.py` reads and validates `dataset/products.json`, prepares product text through the shared embedding service, and upserts each vector with its complete product record as Qdrant payload. The default `products` collection uses 384-dimensional cosine vectors. Collection creation is idempotent: a compatible collection is reused, and an incompatible vector schema produces a clear error. Re-running ingestion updates points by their stable product IDs.

Install backend dependencies from the repository root:

```powershell
python -m pip install -r backend/requirements.txt
```

For local development, start Qdrant (if Docker is installed), copy the example environment file, and run ingestion:

```powershell
docker run --name smartfind-qdrant -p 6333:6333 -p 6334:6334 -d qdrant/qdrant
Copy-Item backend/.env.example backend/.env
python backend/ingest.py
```

For Qdrant Cloud, set `QDRANT_URL` and `QDRANT_API_KEY` in `backend/.env` or the process environment. Keep `.env` out of source control; only `.env.example` is committed. The batch size can be changed with `python backend/ingest.py --batch-size 32` and the collection with `--collection products`.

## Phase 5: direct vector-search check

`backend/search_demo.py` runs the real query path outside FastAPI: it embeds the supplied text with `all-MiniLM-L6-v2`, calls Qdrant's `query_points`, and prints product payload fields and cosine similarity scores.

After Phase 4 ingestion and environment setup, run it from the repository root:

```powershell
python backend/search_demo.py "I need wireless headphones for travelling" --limit 5
```

The script does not contain fallback or hardcoded search results. It needs the Qdrant collection and model weights to be available.

## Phase 6: FastAPI backend

The backend now separates product routes, search routes, Pydantic schemas, catalogue loading, SQLite FTS5 keyword ranking, and Qdrant semantic search. `GET /api/products` supports category and price filters plus pagination; `/api/products/{id}` returns details; `/api/categories` returns available categories. The two POST search endpoints share validated query and limit fields and return a consistent result envelope. Semantic results include cosine similarity; keyword results use SQLite FTS5 BM25 and do not label lexical ranking as vector similarity.

The API loads the product catalogue and builds its in-memory keyword index on startup. Qdrant is contacted only when a semantic search is requested, so catalogue and keyword routes can operate without a live vector database. CORS reads `CORS_ORIGINS`; backend credentials remain in environment settings.

Install dependencies, prepare `backend/.env` as described above, and run:

```powershell
python -m pip install -r backend/requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

Open `http://127.0.0.1:8000/docs` for the interactive Swagger UI. The frontend is expected at `http://localhost:5173` in development; add the deployed frontend origin to `CORS_ORIGINS` in production.

## Phase 8: React storefront

The React UI includes the home catalogue and category browsing, query results with semantic/keyword switching, a product details page, responsive product cards, loading and empty states, readable API errors, and a local-storage shopping bag with quantity and removal controls. Product images are local category illustrations and all product data comes from FastAPI.

## Phase 9: frontend/backend integration

The Axios client uses `VITE_API_BASE_URL` (defaults to `http://127.0.0.1:8000`). Copy `frontend/.env.example` to `frontend/.env` only when changing the backend origin. The browser calls FastAPI endpoints; it never connects to Qdrant.

## Phase 10: keyword versus semantic comparison

The search page sends the same natural-language query to either `/api/search/semantic` (Sentence Transformers plus Qdrant cosine retrieval) or `/api/search/keyword` (SQLite FTS5 BM25). Semantic cards show the Qdrant similarity score. The **Compare both** panel runs both endpoints for the same query and shows the top five from each with a concise explanation of each ranking method. The main result list filters and sorts the best 100 backend matches and displays 12 per page.

The concepts and data flow are described in [docs/semantic-search.md](docs/semantic-search.md).

## Run the local application

With Qdrant running and `backend/.env` configured as above, open two terminals at the repository root:

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

```powershell
npm run dev --prefix frontend -- --host 127.0.0.1
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173) for the storefront and [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) for Swagger. The cart is a frontend demo and does not submit payments or orders.

## Production deployment

See [docs/deployment.md](docs/deployment.md) for the Vercel frontend and Ubuntu VPS deployment setup.


