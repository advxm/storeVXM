# Synthetic product catalogue

`products.json` is generated locally by `backend/generate_dataset.py`. All 500 products, brands, names and descriptions are fictional and authored for the SmartFind academic demonstration; this is not a downloaded catalogue. The `image` field points to a local category SVG. In the storefront, product art is rendered inline with a product-specific palette and model identifier so each fictional item has a distinct illustration.

Run from the repository root:

```powershell
python backend/generate_dataset.py
```

The script uses a fixed random seed, writes a reproducible JSON array, and validates unique integer IDs, all required fields, positive prices, the five allowed categories, 100 products per category, and non-duplicate descriptions before writing.
