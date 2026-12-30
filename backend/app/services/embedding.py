"""Shared product and query embedding functions for SmartFind."""

from __future__ import annotations

import math
from functools import lru_cache
from typing import Any, Mapping

MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"
EMBEDDING_DIMENSION = 384
DEFAULT_BATCH_SIZE = 32


@lru_cache(maxsize=1)
def get_embedding_model() -> Any:
    """Load the shared model once per process, on first use."""
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer(MODEL_NAME)
    dimension_reader = getattr(model, "get_embedding_dimension", None)
    if dimension_reader is None:  # Compatibility with older Sentence Transformers releases.
        dimension_reader = model.get_sentence_embedding_dimension
    actual_dimension = dimension_reader()
    if actual_dimension != EMBEDDING_DIMENSION:
        raise RuntimeError(
            f"{MODEL_NAME} returned dimension {actual_dimension}; expected {EMBEDDING_DIMENSION}"
        )
    return model


def prepare_product_text(product: Mapping[str, Any]) -> str:
    """Combine searchable product fields in a stable, readable order."""
    required = ("name", "brand", "category", "description", "features")
    missing = [field for field in required if field not in product]
    if missing:
        raise ValueError(f"Product is missing embedding fields: {', '.join(missing)}")

    features = product["features"]
    if not isinstance(features, (list, tuple)) or not all(isinstance(item, str) for item in features):
        raise ValueError("Product features must be a list of strings")

    parts = [
        ("Product", product["name"]),
        ("Brand", product["brand"]),
        ("Category", product["category"]),
        ("Description", product["description"]),
        ("Features", ", ".join(features)),
    ]
    for label, value in parts:
        if not isinstance(value, str) or not value.strip():
            raise ValueError(f"Product {label.lower()} must be a non-empty string")
    return "\n".join(f"{label}: {value.strip()}" for label, value in parts)


def embed_texts(
    texts: list[str],
    *,
    batch_size: int = DEFAULT_BATCH_SIZE,
    model: Any | None = None,
) -> list[list[float]]:
    """Encode a batch into normalized, finite 384-value vectors.

    The batch API lets ingestion embed the catalogue once in chunks instead of
    re-embedding products during each search request.
    """
    if batch_size < 1:
        raise ValueError("batch_size must be at least 1")
    if not texts:
        return []
    if any(not isinstance(text, str) or not text.strip() for text in texts):
        raise ValueError("Every text to embed must be a non-empty string")

    encoder = model if model is not None else get_embedding_model()
    matrix = encoder.encode(
        texts,
        batch_size=batch_size,
        show_progress_bar=False,
        convert_to_numpy=True,
        normalize_embeddings=True,
    )
    vectors = matrix.tolist()
    if len(vectors) != len(texts):
        raise RuntimeError(f"Model returned {len(vectors)} vectors for {len(texts)} texts")
    for index, vector in enumerate(vectors):
        if len(vector) != EMBEDDING_DIMENSION:
            raise RuntimeError(
                f"Embedding {index} has dimension {len(vector)}; expected {EMBEDDING_DIMENSION}"
            )
        if not all(math.isfinite(float(value)) for value in vector):
            raise RuntimeError(f"Embedding {index} contains a non-finite value")
    return [[float(value) for value in vector] for vector in vectors]


def embed_query(query: str) -> list[float]:
    """Encode one non-empty natural-language query with the same model."""
    if not isinstance(query, str) or not query.strip():
        raise ValueError("Search query must not be empty")
    return embed_texts([query.strip()])[0]
