"""Backend settings loaded from environment variables and backend/.env."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[2]
load_dotenv(ROOT / "backend" / ".env")


def _csv_env(name: str, default: str) -> tuple[str, ...]:
    value = os.getenv(name, default)
    return tuple(item.strip() for item in value.split(",") if item.strip())


@dataclass(frozen=True)
class Settings:
    qdrant_url: str
    qdrant_api_key: str | None
    qdrant_collection: str
    cors_origins: tuple[str, ...]
    dataset_path: Path


def get_settings() -> Settings:
    api_key = os.getenv("QDRANT_API_KEY", "").strip() or None
    return Settings(
        qdrant_url=os.getenv("QDRANT_URL", "").strip(),
        qdrant_api_key=api_key,
        qdrant_collection=os.getenv("QDRANT_COLLECTION", "products").strip() or "products",
        cors_origins=_csv_env(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173",
        ),
        dataset_path=ROOT / "dataset" / "products.json",
    )
