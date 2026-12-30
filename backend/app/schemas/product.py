"""Pydantic request and response models for product and search endpoints."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class Product(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: int = Field(gt=0)
    name: str = Field(min_length=1)
    brand: str = Field(min_length=1)
    category: str = Field(min_length=1)
    price: float = Field(gt=0)
    description: str = Field(min_length=1)
    features: list[str] = Field(min_length=1)
    image: str = Field(min_length=1)


class CategoryList(BaseModel):
    categories: list[str]


class SearchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    query: str = Field(min_length=1, max_length=512)
    limit: int = Field(default=10, ge=1, le=100)

    @field_validator("query")
    @classmethod
    def strip_and_reject_blank_query(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("query must not be blank")
        return value


class SearchResult(Product):
    similarity: float | None = Field(default=None, ge=-1, le=1)


class SearchResponse(BaseModel):
    mode: Literal["semantic", "keyword"]
    query: str
    results: list[SearchResult]
