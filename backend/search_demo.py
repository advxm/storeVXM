"""Run a direct semantic search against SmartFind's Qdrant collection."""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

try:
    from dotenv import load_dotenv
    from qdrant_client import QdrantClient
except ImportError as exc:
    raise SystemExit(
        "Backend dependencies are missing. Install them with: "
        "python -m pip install -r backend/requirements.txt"
    ) from exc

from backend.app.services.embedding import embed_query

DEFAULT_COLLECTION = "products"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "query",
        nargs="?",
        default="I need a lightweight laptop with good battery life for university.",
        help="Natural-language product request",
    )
    parser.add_argument("--limit", type=int, default=5, help="Number of matches to show (1-100)")
    parser.add_argument("--collection", default=DEFAULT_COLLECTION)
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    if not args.query.strip():
        raise SystemExit("Search query must not be empty")
    if not 1 <= args.limit <= 100:
        raise SystemExit("--limit must be between 1 and 100")

    load_dotenv(ROOT / "backend" / ".env")
    qdrant_url = os.getenv("QDRANT_URL", "").strip()
    qdrant_api_key = os.getenv("QDRANT_API_KEY", "").strip() or None
    if not qdrant_url:
        raise SystemExit("QDRANT_URL is not configured; set it in backend/.env or the environment.")

    try:
        vector = embed_query(args.query)
        client = QdrantClient(url=qdrant_url, api_key=qdrant_api_key, timeout=30)
        try:
            if not client.collection_exists(args.collection):
                raise SystemExit(
                    f"Collection '{args.collection}' does not exist. Run python backend/ingest.py first."
                )
            response = client.query_points(
                collection_name=args.collection,
                query=vector,
                limit=args.limit,
                with_payload=True,
            )
        finally:
            client.close()
    except SystemExit:
        raise
    except Exception as exc:
        raise SystemExit(
            f"Semantic search failed: {exc}. Check the model cache, QDRANT_URL, "
            "QDRANT_API_KEY and collection availability."
        ) from exc

    print(f"Query: {args.query}\n")
    if not response.points:
        print("No matching products found.")
        return
    for rank, point in enumerate(response.points, start=1):
        payload = point.payload or {}
        print(
            f"{rank}. {payload.get('name', 'Unnamed product')} — "
            f"{payload.get('category', 'Unknown category')} — "
            f"${payload.get('price', 'n/a')} — similarity {point.score:.4f}"
        )
        print(f"   {payload.get('description', '')}")


if __name__ == "__main__":
    main()
