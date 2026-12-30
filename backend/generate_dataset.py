"""Generate and validate SmartFind's reproducible synthetic product catalogue."""

from __future__ import annotations

import json
import math
import random
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parent.parent
OUTPUT_PATH = ROOT / "dataset" / "products.json"
SEED = 20261230
PRODUCTS_PER_CATEGORY = 100

BRANDS = [
    "Avenor", "Brightline", "Cinder", "Daymark", "Evertrail", "Fieldnote",
    "Glint", "Harborline", "Irispeak", "Juniper Labs", "Kestrel Works",
    "Lumaform", "Morrow", "Northstar Devices", "Openfield", "Pinecone Tech",
    "Quiet Current", "Rivermint", "Sonder Systems", "Tandem Audio",
]

CATEGORY_DATA: dict[str, dict[str, Any]] = {
    "Laptop": {
        "families": ["Atlas", "Boreal", "Cairn", "Drift", "Ember", "Fjord", "Grove", "Horizon", "Ion", "Juniper"],
        "uses": ["university work and coding projects", "travel between classes and a shared workspace", "spreadsheets, research and everyday multitasking", "editing photos after a full day of study", "a quiet home office with occasional gaming", "remote meetings and long writing sessions", "development work with several tools open", "creative assignments on the move"],
        "strengths": ["a responsive processor for compiling code", "a clear display with comfortable text rendering", "memory sized for many browser tabs and IDE windows", "a light chassis that is easy to carry", "a keyboard designed for long study sessions", "fast solid-state storage for projects and coursework", "a balanced graphics setup for design work", "a webcam and microphones tuned for online classes"],
        "details": ["battery life that can cover a lecture block", "a hinge that opens smoothly on a crowded desk", "ports for a monitor and common classroom accessories", "cool, steady performance during longer tasks", "a compact charger for a backpack", "a matte finish that reduces distracting reflections", "a sturdy build for a daily commute", "quick wake-up when a class or meeting starts"],
        "features": ["14-inch anti-glare display", "16 GB memory", "512 GB solid-state drive", "backlit keyboard", "Wi-Fi 6 connectivity", "1080p webcam", "USB-C charging", "fingerprint sign-in", "quiet dual-fan cooling", "all-day battery profile", "HDMI display output", "spill-resistant keyboard"],
        "price": (479, 1899), "image": "/images/products/laptop.svg",
    },
    "Smartphone": {
        "families": ["Aster", "Beacon", "Cove", "Dune", "Echo", "Flint", "Halo", "Indigo", "Lark", "Meridian"],
        "uses": ["everyday photography and maps", "work messages, calls and calendar alerts", "travel snapshots without carrying a separate camera", "streaming on a train and staying reachable", "a simple daily device with dependable battery life", "document scans and quick product photos", "navigation, podcasts and messaging on the go", "sharing clear portraits with family"],
        "strengths": ["a stabilized main camera for sharper low-light shots", "a bright screen that stays readable outside", "a battery tuned for a long day away from a charger", "a compact body that is comfortable to hold", "a smooth processor for switching between apps", "a wide camera that fits more into a group photo", "clear call audio in busy places", "generous storage for photos and offline media"],
        "details": ["fast charging for a short top-up", "reliable face or fingerprint unlocking", "water-resistant construction for daily mishaps", "stereo speakers for casual video", "dual-SIM support for separate work and travel lines", "night capture controls for evening scenes", "a grippy finish that feels secure", "navigation tools that stay responsive"],
        "features": ["6.4-inch OLED display", "50 MP stabilized main camera", "128 GB storage", "5G mobile connectivity", "wireless charging", "all-day battery", "water-resistant housing", "dual-SIM support", "stereo speakers", "fingerprint reader", "wide-angle camera", "fast USB-C charging"],
        "price": (189, 1299), "image": "/images/products/smartphone.svg",
    },
    "Tablet": {
        "families": ["Canvas", "Daylight", "Elm", "Folio", "Gallery", "Harbor", "Inkstone", "Journal", "Keystone", "Lumen"],
        "uses": ["reading articles and annotating lecture notes", "sketching ideas with a compatible pen", "following recipes or video lessons at home", "reviewing documents during a commute", "a shared family screen for books and learning apps", "light office work with an optional keyboard", "organizing research and handwritten notes", "watching downloaded shows while travelling"],
        "strengths": ["a crisp panel that keeps small text legible", "a responsive touch surface for handwriting", "a slim frame that slips into a tote", "enough battery for a day of classes", "stereo sound for lessons and films", "comfortable weight for extended reading", "room for notebooks, media and class files", "a bright display suited to indoor and outdoor use"],
        "details": ["a pen-ready surface for margin notes", "a kickstand case option for desk use", "split-screen support for notes beside a reading", "quick wireless networking for cloud documents", "a durable glass front for everyday handling", "a front camera positioned for video calls", "simple controls for family profiles", "a keyboard cover option for longer drafts"],
        "features": ["11-inch high-resolution display", "pen input support", "128 GB storage", "stereo speakers", "USB-C port", "Wi-Fi 6", "front video-call camera", "10-hour battery profile", "split-screen multitasking", "lightweight aluminum frame", "optional keyboard cover", "fast wake from sleep"],
        "price": (159, 1099), "image": "/images/products/tablet.svg",
    },
    "Headphones": {
        "families": ["Airloom", "Beacon Sound", "Cloudline", "Drift Audio", "Evening", "Farfield", "Hush", "Inlet", "Lowtide", "Mosaic"],
        "uses": ["long flights and noisy train rides", "focused study in a busy library", "remote meetings from a shared room", "podcasts during a daily walk", "music at a desk without disturbing others", "commuting with fewer background distractions", "switching between a laptop and phone", "comfortable listening through a long workday"],
        "strengths": ["active noise reduction for steady engine sounds", "soft ear cushions that stay comfortable for hours", "balanced tuning for speech, acoustic music and podcasts", "a lightweight frame that packs into a small bag", "clear microphones for calls in open offices", "quick device switching for a flexible routine", "a secure fit for walking and light exercise", "physical controls that are easy to find by touch"],
        "details": ["a fold-flat design for travel storage", "a transparency mode for hearing announcements", "low-latency wireless playback for video", "a wired option when battery runs low", "replaceable ear pads for long-term upkeep", "multipoint pairing for two active devices", "a protective carry pouch in the box", "a companion app with a simple equalizer"],
        "features": ["Bluetooth 5.3", "active noise reduction", "multipoint pairing", "USB-C charging", "fold-flat ear cups", "built-in call microphones", "transparency listening mode", "30-hour battery profile", "replaceable cushioned pads", "low-latency mode", "wired audio input", "carry pouch included"],
        "price": (39, 549), "image": "/images/products/headphones.svg",
    },
    "Accessories": {
        "families": ["Anchor", "Bridge", "Current", "Dockside", "Everyday", "Foundry", "Grid", "Handrail", "Interface", "Junction"],
        "uses": ["keeping a laptop setup tidy between home and campus", "charging a phone and tablet from one compact spot", "moving class files between devices", "making a small desk more comfortable", "packing the essentials for a work trip", "adding useful ports to a thin notebook", "keeping a phone powered through a long day", "organizing cables and devices in a shared workspace"],
        "strengths": ["a compact footprint that leaves desk space free", "durable materials for repeated packing and unpacking", "simple setup with common USB-C devices", "clear status indicators that are easy to understand", "a stable base that keeps equipment within reach", "a practical capacity for everyday files or charging", "a flexible layout for a changing workstation", "broad compatibility with modern electronics"],
        "details": ["a braided cable that resists everyday tangles", "pass-through charging while connected", "non-slip contact points for a steady setup", "a protective sleeve that fits into a backpack", "multiple ports for a display and storage", "a built-in stand angle suited to video calls", "over-current protection for connected gear", "a short cable that reduces desk clutter"],
        "features": ["USB-C connectivity", "compact travel design", "braided cable", "multi-device support", "status indicator", "non-slip base", "pass-through charging", "protective carry sleeve", "over-current protection", "adjustable viewing angle", "plug-and-play setup", "recycled aluminum housing"],
        "price": (12, 249), "image": "/images/products/accessories.svg",
    },
}


def make_description(name: str, category: str, spec: dict[str, Any], rng: random.Random) -> tuple[str, list[str]]:
    use = rng.choice(spec["uses"])
    strength = rng.choice(spec["strengths"])
    detail = rng.choice(spec["details"])
    selected_features = rng.sample(spec["features"], k=5)
    feature_a, feature_b, feature_c = selected_features[:3]

    openings = [
        f"Designed for {use}, the {name} brings {strength} to a dependable {category.lower()}.",
        f"The {name} suits people who need {use}; its standout is {strength}.",
        f"For {use}, the {name} combines {strength} with a thoughtful everyday layout.",
        f"Built around {use}, this {name} makes {strength} part of a practical daily setup.",
        f"The {name} is a versatile choice for {use}, with {strength} at its core.",
        f"Whether the day involves {use}, the {name} offers {strength} without a fussy setup.",
        f"Aimed at {use}, the {name} pairs {strength} with useful details for regular use.",
        f"The {name} keeps {use} straightforward by combining {strength} and considered controls.",
    ]
    middles = [
        f"It also has {detail}, which helps when plans change.",
        f"A useful extra is {detail}, making everyday use more convenient.",
        f"Another practical touch is {detail}.",
        f"For added flexibility, it comes with {detail}.",
        f"You also get {detail}, useful at home, in class or on the move.",
        "That detail can be useful at home, in class or while travelling.",
    ]
    endings = [
        f"The {feature_a}, {feature_b} and {feature_c} round out a capable package.",
        f"A mix of {feature_a}, {feature_b} and {feature_c} covers the essentials.",
        f"With {feature_a}, {feature_b} and {feature_c}, it is ready for a range of daily tasks.",
        f"Key hardware includes {feature_a}, plus {feature_b} and {feature_c} for extra convenience.",
        f"Its practical feature set includes {feature_a}, {feature_b} and {feature_c}.",
        f"The combination of {feature_a}, {feature_b} and {feature_c} makes it easy to fit into an existing setup.",
    ]
    description = " ".join((rng.choice(openings), rng.choice(middles), rng.choice(endings)))
    return description, selected_features


def generate_products() -> list[dict[str, Any]]:
    rng = random.Random(SEED)
    products: list[dict[str, Any]] = []

    for category, spec in CATEGORY_DATA.items():
        for index in range(PRODUCTS_PER_CATEGORY):
            family = spec["families"][index % len(spec["families"])]
            brand = BRANDS[(index * 7 + list(CATEGORY_DATA).index(category) * 3) % len(BRANDS)]
            tier = ["Core", "Plus", "Studio", "Travel", "Everyday"][index % 5]
            name = f"{brand} {family} {index + 1:03d} {tier}"
            description, features = make_description(name, category, spec, rng)
            low, high = spec["price"]
            price = round(rng.uniform(low, high), 2)
            products.append({
                "id": len(products) + 1,
                "name": name,
                "brand": brand,
                "category": category,
                "price": price,
                "description": description,
                "features": features,
                "image": spec["image"],
            })

    validate_products(products)
    return products


def validate_products(products: list[dict[str, Any]]) -> None:
    expected_categories = set(CATEGORY_DATA)
    required_fields = {"id", "name", "brand", "category", "price", "description", "features", "image"}
    if len(products) != PRODUCTS_PER_CATEGORY * len(CATEGORY_DATA):
        raise ValueError(f"Expected 500 products, found {len(products)}")

    ids: set[int] = set()
    counts = {category: 0 for category in expected_categories}
    descriptions: set[str] = set()
    for position, product in enumerate(products, start=1):
        missing = required_fields - product.keys()
        if missing:
            raise ValueError(f"Product at position {position} is missing fields: {sorted(missing)}")
        product_id = product["id"]
        if not isinstance(product_id, int) or product_id <= 0 or product_id in ids:
            raise ValueError(f"Product ID must be a unique integer; invalid ID: {product_id!r}")
        ids.add(product_id)
        category = product["category"]
        if category not in expected_categories:
            raise ValueError(f"Unexpected category {category!r} on product {product_id}")
        counts[category] += 1
        if (
            not isinstance(product["price"], (int, float))
            or isinstance(product["price"], bool)
            or not math.isfinite(product["price"])
            or product["price"] <= 0
        ):
            raise ValueError(f"Invalid price on product {product_id}: {product['price']!r}")
        for field in ("name", "brand", "description", "image"):
            if not isinstance(product[field], str) or not product[field].strip():
                raise ValueError(f"Product {product_id} has an empty or invalid {field}")
        if not isinstance(product["features"], list) or not product["features"] or not all(isinstance(x, str) and x.strip() for x in product["features"]):
            raise ValueError(f"Product {product_id} must have a non-empty list of feature strings")
        if product["description"] in descriptions:
            raise ValueError(f"Duplicate description found on product {product_id}")
        descriptions.add(product["description"])

    wrong_counts = {category: count for category, count in counts.items() if count != PRODUCTS_PER_CATEGORY}
    if wrong_counts:
        raise ValueError(f"Expected 100 products per category; got {wrong_counts}")


def main() -> None:
    products = generate_products()
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(json.dumps(products, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Validated and wrote {len(products)} synthetic products to {OUTPUT_PATH}")
    for category in CATEGORY_DATA:
        print(f"  {category}: {sum(product['category'] == category for product in products)}")


if __name__ == "__main__":
    main()
