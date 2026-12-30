"""Product catalogue and category endpoints."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query, Request

from backend.app.schemas.product import CategoryList, Product

router = APIRouter(prefix="/api", tags=["products"])


@router.get("/products", response_model=list[Product])
def list_products(
    request: Request,
    category: str | None = Query(default=None, min_length=1),
    min_price: float | None = Query(default=None, gt=0),
    max_price: float | None = Query(default=None, gt=0),
    offset: int = Query(default=0, ge=0),
    limit: int = Query(default=500, ge=1, le=500),
) -> list[dict]:
    """Return the generated catalogue with optional category and price filters."""
    if min_price is not None and max_price is not None and min_price > max_price:
        raise HTTPException(status_code=422, detail="min_price must not exceed max_price")
    products = request.app.state.products
    if category is not None:
        products = [p for p in products if p["category"].casefold() == category.casefold()]
    if min_price is not None:
        products = [p for p in products if p["price"] >= min_price]
    if max_price is not None:
        products = [p for p in products if p["price"] <= max_price]
    return products[offset : offset + limit]


@router.get("/products/{product_id}", response_model=Product)
def get_product(product_id: int, request: Request) -> dict:
    if product_id < 1:
        raise HTTPException(status_code=404, detail="Product not found")
    product = request.app.state.products_by_id.get(product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@router.get("/categories", response_model=CategoryList)
def list_categories(request: Request) -> CategoryList:
    categories = sorted({product["category"] for product in request.app.state.products})
    return CategoryList(categories=categories)
