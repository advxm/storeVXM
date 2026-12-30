"""A small SQLite FTS5 lexical baseline for keyword search comparisons."""

from __future__ import annotations

import re
import sqlite3
from threading import Lock
from typing import Any


class KeywordSearchIndex:
    """Build an in-memory full-text index once when the API starts."""

    def __init__(self, products: list[dict[str, Any]]) -> None:
        self._connection = sqlite3.connect(":memory:", check_same_thread=False)
        self._lock = Lock()
        try:
            self._connection.execute(
                "CREATE VIRTUAL TABLE product_fts USING fts5(name, brand, category, description, features)"
            )
        except sqlite3.OperationalError as exc:
            raise RuntimeError("This Python SQLite build must include the FTS5 extension") from exc

        with self._connection:
            self._connection.executemany(
                "INSERT INTO product_fts(rowid, name, brand, category, description, features) "
                "VALUES (?, ?, ?, ?, ?, ?)",
                [
                    (
                        product["id"],
                        product["name"],
                        product["brand"],
                        product["category"],
                        product["description"],
                        " ".join(product["features"]),
                    )
                    for product in products
                ],
            )
        self._products_by_id = {product["id"]: product for product in products}

    def search(self, query: str, limit: int) -> list[dict[str, Any]]:
        """Find lexical matches with SQLite FTS5's BM25 ranking."""
        terms = re.findall(r"[^\W_]+", query, flags=re.UNICODE)
        if not terms:
            return []
        # Quoted individual tokens make user punctuation inert; OR lets the
        # baseline retrieve partial matches and FTS5 BM25 ranks the results.
        match_expression = " OR ".join(f'"{term}"' for term in terms)
        with self._lock:
            rows = self._connection.execute(
                "SELECT rowid FROM product_fts WHERE product_fts MATCH ? "
                "ORDER BY bm25(product_fts) ASC LIMIT ?",
                (match_expression, limit),
            ).fetchall()
        return [self._products_by_id[int(row[0])] for row in rows]

    def close(self) -> None:
        with self._lock:
            self._connection.close()
