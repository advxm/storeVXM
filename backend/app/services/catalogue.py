"""Load the generated product catalogue for API and keyword search use."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any


def load_catalogue(dataset_path: Path) -> list[dict[str, Any]]:
    if not dataset_path.is_file():
        raise FileNotFoundError(
            f"Product catalogue not found at {dataset_path}. "
            "Run python backend/generate_dataset.py first."
        )
    try:
        products = json.loads(dataset_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        raise ValueError(f"Product catalogue JSON is invalid: {exc}") from exc
    if not isinstance(products, list):
        raise ValueError("Product catalogue must be a JSON array")

    required = {"id", "name", "brand", "category", "price", "description", "features", "image"}
    seen_ids: set[int] = set()
    for index, product in enumerate(products, start=1):
        if not isinstance(product, dict):
            raise ValueError(f"Catalogue entry {index} must be an object")
        missing = required - product.keys()
        if missing:
            raise ValueError(f"Catalogue entry {index} is missing fields: {', '.join(sorted(missing))}")
        product_id = product["id"]
        if not isinstance(product_id, int) or product_id <= 0 or product_id in seen_ids:
            raise ValueError(f"Catalogue entry {index} has an invalid or duplicate ID")
        seen_ids.add(product_id)
    return products
