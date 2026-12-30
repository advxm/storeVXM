"""Semantic and traditional keyword search endpoints."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException, Request

from backend.app.config import get_settings
from backend.app.schemas.product import SearchRequest, SearchResponse
from backend.app.services.vector_search import VectorSearchUnavailable, semantic_search

router = APIRouter(prefix="/api/search", tags=["search"])


@router.post("/semantic", response_model=SearchResponse)
def search_semantic(body: SearchRequest) -> SearchResponse:
    try:
        results = semantic_search(body.query, body.limit, get_settings())
    except VectorSearchUnavailable as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return SearchResponse(mode="semantic", query=body.query, results=results)


@router.post("/keyword", response_model=SearchResponse)
def search_keyword(body: SearchRequest, request: Request) -> SearchResponse:
    results = request.app.state.keyword_index.search(body.query, body.limit)
    return SearchResponse(mode="keyword", query=body.query, results=results)
