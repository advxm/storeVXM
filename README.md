# StoreVXM

StoreVXM is a demo electronics storefront where people can search for products by describing what they need. It compares semantic search (meaning and context) with keyword search (matching words) over a generated catalogue of 500 fictional products.

## How search works

- **Semantic:** Sentence Transformers converts the query into a 384-dimensional vector. Qdrant returns products with nearby vectors.
- **Keyword:** SQLite FTS5 finds matching words and ranks them with BM25.
- **Compare both:** Runs the same query through both methods and shows their top results.

The frontend talks to FastAPI. Qdrant is private to the backend network. The shopping bag is a browser-side demo and does not submit orders or payments.

## Technology

React, TypeScript, Vite, and Tailwind CSS make the frontend. FastAPI and Python serve the API. Sentence Transformers and PyTorch create embeddings; Qdrant stores and searches them. SQLite FTS5 provides the keyword baseline. Vercel hosts the frontend, while Docker Compose runs the API and Qdrant on the Oracle VPS behind the existing Caddy HTTPS proxy.

## Documentation

- [Project guide](docs/project-guide.md): system overview, vector database, search methods, API, tools, and hosting details.
- [Deployment guide](docs/deployment.md): Vercel and VPS setup and update steps.
- [Semantic search notes](docs/semantic-search.md): embeddings, ranking, and comparison details.

## Run locally

With the backend environment and Qdrant configured, run the API and Vite frontend in separate terminals from the repository root:

```powershell
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

```powershell
npm run dev --prefix frontend -- --host 127.0.0.1
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173) for the storefront or [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) for the interactive API docs.
