#!/usr/bin/env python3
"""Build a same-origin static PoE2 unique-item price catalogue for GitHub Pages."""
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen
import json
import sys

BASE = "https://poe.ninja/poe2/api/economy"
USER_AGENT = "POE2-Market-Watch-KR/3.0 (GitHub Pages static catalogue)"
CATEGORIES = [
    ("UniqueWeapons", "고유 무기"),
    ("UniqueArmours", "고유 방어구"),
    ("UniqueAccessories", "고유 장신구"),
    ("UniqueFlasks", "고유 플라스크"),
    ("UniqueCharms", "고유 부적"),
    ("UniqueJewels", "고유 주얼"),
    ("UniqueSanctumRelics", "고유 유물"),
    ("UniqueTablets", "고유 서판"),
    ("PrecursorTablets", "선구자 서판"),
]
FIELDS = (
    "id", "itemId", "detailsId", "name", "baseType", "variant", "category",
    "primaryValue", "listingCount", "corrupted", "levelRequired", "limitedTo",
    "radius", "implicitModifiers", "explicitModifiers", "grantedSkillModifiers",
    "propertyModifiers", "requirementModifiers", "utilityModifiers",
    "flavourText", "icon", "sparkLine",
)

def fetch_json(url):
    req = Request(url, headers={
        "Accept": "application/json",
        "User-Agent": USER_AGENT,
    })
    with urlopen(req, timeout=35) as response:
        if response.status != 200:
            raise RuntimeError(f"HTTP {response.status}")
        return json.loads(response.read().decode("utf-8"))

def main():
    leagues = fetch_json(BASE + "/leagues")
    if not isinstance(leagues, list) or not leagues:
        raise RuntimeError("PoE.Ninja returned no active leagues")
    league = leagues[0]
    league_id = league.get("id")
    if not league_id:
        raise RuntimeError("Active league has no id")

    all_items = []
    category_results = []
    errors = []
    for category, label in CATEGORIES:
        query = urlencode({"league": league_id, "type": category})
        url = BASE + "/stash/current/item/overview?" + query
        try:
            payload = fetch_json(url)
            lines = payload.get("lines") or []
            count = 0
            for line in lines:
                if not line.get("name"):
                    continue
                item = {key: line[key] for key in FIELDS if key in line}
                item["categoryKey"] = category
                item["categoryLabel"] = label
                all_items.append(item)
                count += 1
            category_results.append({"key": category, "label": label, "count": count})
        except Exception as exc:
            errors.append({"key": category, "label": label, "error": str(exc)})
            category_results.append({"key": category, "label": label, "count": 0, "error": str(exc)})

    if not all_items:
        raise RuntimeError("All item categories failed; refusing to publish an empty catalogue")

    all_items.sort(key=lambda x: (
        (x.get("name") or "").casefold(),
        x.get("categoryKey") or "",
        str(x.get("variant") or ""),
    ))
    output = {
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "source": "PoE.Ninja public PoE2 economy API",
        "league": {"id": league_id, "name": league.get("name") or league_id},
        "categoryCount": len(CATEGORIES),
        "categories": category_results,
        "errors": errors,
        "itemCount": len(all_items),
        "items": all_items,
    }
    path = Path("data/market.json")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(output, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Saved {len(all_items)} items for league {league_id} to {path}")
    if errors:
        print("Some categories failed: " + json.dumps(errors, ensure_ascii=False))
    if len(all_items) < 20:
        raise RuntimeError(f"Unexpectedly small catalogue ({len(all_items)} items)")

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise
