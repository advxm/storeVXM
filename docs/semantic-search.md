# How StoreVXM search works

## Product text and embeddings

Each catalogue record has a name, brand, category, description and feature list. The backend combines those fields into one labeled text string so the model can use both the product's identity and its intended uses.

Sentence Transformers loads `all-MiniLM-L6-v2`. Its encoder maps text to a vector of 384 numbers. Texts with related meaning tend to have vectors pointing in similar directions. The vector is a compact representation for comparing meaning; it is not a summary that a person can read directly.

Product vectors are created in batches by `backend/ingest.py` and stored in Qdrant with the product record as payload. The product vector is created during ingestion, not again for every search request. At request time the backend encodes only the user's query with the same model.

## Cosine similarity and Qdrant

Cosine similarity compares the angle between two vectors. A value closer to 1 means the vectors point in more similar directions; a value closer to 0 means less similarity, and negative values indicate opposite directions. The application normalizes vectors and configures the Qdrant `products` collection for cosine distance.

Each Qdrant point uses the numeric product ID, its 384-value vector and a payload containing the product fields. The payload lets the API return product details with the match score without rebuilding product embeddings.

## Semantic versus keyword retrieval

- **Semantic search** encodes the whole natural-language query and ranks product vectors by cosine similarity. It can connect different wording that expresses related needs, such as “long lectures” and “battery that lasts through classes.” The displayed percentage is the Qdrant cosine score converted to a percentage for the UI; it is a ranking score, not a probability that the product is correct.
- **Keyword search** indexes names, brands, categories, descriptions and features in SQLite FTS5. It matches query terms and orders matches using BM25, a lexical relevance function. This baseline does not use vectors and its rank is not displayed as a semantic similarity score.

Both routes return real results from the generated catalogue. The compare panel calls both methods with the same query so their different rankings can be inspected directly.
