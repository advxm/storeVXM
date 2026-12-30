"""Qdrant-backed semantic search functions."""

from __future__ import annotations

from functools import lru_cache
from typing import Any

from qdrant_client import QdrantClient

from backend.app.config import Settings
from backend.app.services.embedding import embed_query


class VectorSearchUnavailable(RuntimeError):
    """Raised when Qdrant cannot answer a semantic search request."""


@lru_cache(maxsize=2)
def _client_for(url: str, api_key: str | None) -> QdrantClient:
    return QdrantClient(url=url, api_key=api_key, timeout=10)


def semantic_search(
    query: str,
    limit: int,
    settings: Settings,
) -> list[dict[str, Any]]:
    if not settings.qdrant_url:
        raise VectorSearchUnavailable(
            "Semantic search is not configured. Set QDRANT_URL in the backend environment."
        )
    try:
        vector = embed_query(query)
        client = _client_for(settings.qdrant_url, settings.qdrant_api_key)
        response = client.query_points(
            collection_name=settings.qdrant_collection,
            query=vector,
            limit=limit,
            with_payload=True,
        )
    except Exception as exc:
        raise VectorSearchUnavailable(
            "Semantic search is temporarily unavailable. Check the embedding model and Qdrant connection."
        ) from exc

    results: list[dict[str, Any]] = []
    for point in response.points:
        if point.payload is None:
            continue
        results.append({**point.payload, "similarity": float(point.score)})
    return results
