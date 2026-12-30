"""Embed the synthetic catalogue and upsert it into a Qdrant collection."""

from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path
from typing import Any

try:
    from dotenv import load_dotenv
    from qdrant_client import QdrantClient, models
except ImportError as exc:
    raise SystemExit(
        "Backend dependencies are missing. Install them with: "
        "python -m pip install -r backend/requirements.txt"
    ) from exc

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from backend.app.services.embedding import EMBEDDING_DIMENSION, embed_texts, prepare_product_text  # noqa: E402
from backend.generate_dataset import validate_products  # noqa: E402

DEFAULT_COLLECTION = "products"
DEFAULT_BATCH_SIZE = 32


def ensure_collection(client: QdrantClient, collection_name: str = DEFAULT_COLLECTION) -> None:
    """Create the cosine collection if needed, otherwise verify its schema."""
    if not client.collection_exists(collection_name):
        client.create_collection(
            collection_name=collection_name,
            vectors_config=models.VectorParams(
                size=EMBEDDING_DIMENSION,
                distance=models.Distance.COSINE,
            ),
        )
        print(f"Created Qdrant collection '{collection_name}' ({EMBEDDING_DIMENSION}, cosine)")
        return

    collection = client.get_collection(collection_name)
    vector_config = collection.config.params.vectors
    if isinstance(vector_config, dict):
        raise ValueError(
            f"Collection '{collection_name}' uses named vectors; SmartFind expects one unnamed vector"
        )
    if vector_config.size != EMBEDDING_DIMENSION or vector_config.distance != models.Distance.COSINE:
        raise ValueError(
            f"Collection '{collection_name}' has incompatible vector settings: "
            f"size={vector_config.size}, distance={vector_config.distance}; "
            f"expected size={EMBEDDING_DIMENSION}, distance=Cosine"
        )
    print(f"Using existing compatible Qdrant collection '{collection_name}'")


def read_products(dataset_path: Path) -> list[dict[str, Any]]:
    """Load and validate the generated catalogue before contacting Qdrant."""
    try:
        products = json.loads(dataset_path.read_text(encoding="utf-8"))
    except FileNotFoundError as exc:
        raise FileNotFoundError(
            f"Dataset not found at {dataset_path}. Generate it with: python backend/generate_dataset.py"
        ) from exc
    except json.JSONDecodeError as exc:
        raise ValueError(f"Dataset JSON is invalid at {dataset_path}: {exc}") from exc
    if not isinstance(products, list):
        raise ValueError("Dataset root must be a JSON array of product records")
    validate_products(products)
    return products


def ingest_products(
    client: QdrantClient,
    products: list[dict[str, Any]],
    *,
    collection_name: str = DEFAULT_COLLECTION,
    batch_size: int = DEFAULT_BATCH_SIZE,
) -> int:
    """Embed and upsert products in bounded batches; repeated runs update IDs."""
    if batch_size < 1:
        raise ValueError("batch_size must be at least 1")
    ensure_collection(client, collection_name)

    for start in range(0, len(products), batch_size):
        batch = products[start : start + batch_size]
        texts = [prepare_product_text(product) for product in batch]
        vectors = embed_texts(texts, batch_size=batch_size)
        points = [
            models.PointStruct(
                id=product["id"],
                vector=vector,
                payload=product,
            )
            for product, vector in zip(batch, vectors, strict=True)
        ]
        client.upsert(collection_name=collection_name, points=points, wait=True)
        print(f"Upserted products {start + 1}-{start + len(batch)} of {len(products)}")

    return len(products)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--dataset",
        type=Path,
        default=ROOT / "dataset" / "products.json",
        help="Path to the generated product JSON file",
    )
    parser.add_argument("--collection", default=DEFAULT_COLLECTION)
    parser.add_argument("--batch-size", type=int, default=DEFAULT_BATCH_SIZE)
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    if args.batch_size < 1:
        raise SystemExit("--batch-size must be at least 1")

    load_dotenv(ROOT / "backend" / ".env")
    qdrant_url = os.getenv("QDRANT_URL", "").strip()
    qdrant_api_key = os.getenv("QDRANT_API_KEY", "").strip() or None
    if not qdrant_url:
        raise SystemExit(
            "QDRANT_URL is not configured. Set it in the environment or backend/.env; "
            "see backend/.env.example."
        )

    products = read_products(args.dataset)
    try:
        client = QdrantClient(url=qdrant_url, api_key=qdrant_api_key, timeout=30)
        try:
            count = ingest_products(
                client,
                products,
                collection_name=args.collection,
                batch_size=args.batch_size,
            )
            print(f"Ingestion complete: {count} products in '{args.collection}'")
        finally:
            client.close()
    except Exception as exc:
        raise SystemExit(
            f"Qdrant ingestion failed: {exc}. Check QDRANT_URL, QDRANT_API_KEY, "
            "network access and collection compatibility."
        ) from exc


if __name__ == "__main__":
    main()
