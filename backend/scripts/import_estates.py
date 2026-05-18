import json
import os
import re
import sys

sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.models.building import Building
from app.models.building_block import BuildingBlock


JSON_PATH = "data/prh-estates.json"


def get_lang(item: dict, key: str, lang: str = "en", default: str | None = None):
    value = item.get(key)

    if isinstance(value, dict):
        return value.get(lang) or default

    if isinstance(value, str):
        return value

    return default


def clean_html_text(value: str | None) -> str | None:
    if not value:
        return value

    value = value.replace("<br>", "\n").replace("<br/>", "\n").replace("<br />", "\n")
    value = re.sub(r"<[^>]+>", "", value)
    value = value.replace("&nbsp;", " ")
    value = value.replace("\r", "")
    value = "\n".join(line.strip() for line in value.split("\n") if line.strip())

    return value.strip()


def parse_int(value: str | None) -> int | None:
    if not value:
        return None

    digits = re.sub(r"[^\d]", "", value)

    if not digits:
        return None

    return int(digits)


def extract_blocks(value: str | None) -> list[str]:
    if not value:
        return []

    value = clean_html_text(value)

    if not value:
        return []

    range_match = re.match(
        r"Block\s+(\d+)\s*-\s*Block\s+(\d+)",
        value,
        re.IGNORECASE,
    )

    if range_match:
        start = int(range_match.group(1))
        end = int(range_match.group(2))
        return [f"Block {i}" for i in range(start, end + 1)]

    return [line.strip() for line in value.split("\n") if line.strip()]


def save_blocks(db: Session, building: Building, item: dict):
    block_names_en = extract_blocks(get_lang(item, "Name of Block(s)", "en"))
    block_names_zh_hant = extract_blocks(get_lang(item, "Name of Block(s)", "zh-Hant"))
    block_names_zh_hans = extract_blocks(get_lang(item, "Name of Block(s)", "zh-Hans"))

    db.query(BuildingBlock).filter(
        BuildingBlock.building_id == building.id
    ).delete()

    for index, name_en in enumerate(block_names_en):
        block = BuildingBlock(
            building_id=building.id,
            name_en=name_en,
            name_zh_hant=block_names_zh_hant[index]
            if index < len(block_names_zh_hant)
            else None,
            name_zh_hans=block_names_zh_hans[index]
            if index < len(block_names_zh_hans)
            else None,
        )

        db.add(block)


def import_estates():
    db: Session = SessionLocal()

    with open(JSON_PATH, "r", encoding="utf-8") as f:
        estates = json.load(f)

    created = 0
    updated = 0
    skipped = 0

    for item in estates:
        try:
            name_en = get_lang(item, "Estate Name", "en")
            name_zh_hant = get_lang(item, "Estate Name", "zh-Hant")
            name_zh_hans = get_lang(item, "Estate Name", "zh-Hans")

            district_en = get_lang(item, "District Name", "en")
            district_zh_hant = get_lang(item, "District Name", "zh-Hant")

            region_en = get_lang(item, "Region Name", "en")
            region_zh_hant = get_lang(item, "Region Name", "zh-Hant")

            latitude = item.get("Estate Map Latitude")
            longitude = item.get("Estate Map Longitude")

            if not name_en or latitude is None or longitude is None:
                print(f"Skipping invalid row: {name_en}")
                skipped += 1
                continue

            estate_type_en = get_lang(item, "Type of Estate", "en")
            year_of_intake = get_lang(item, "Year of Intake", "en")
            block_types_en = get_lang(item, "Type(s) of Block(s)", "en")
            no_of_blocks = item.get("No. of Blocks")
            block_names_en = get_lang(item, "Name of Block(s)", "en")

            existing = (
                db.query(Building)
                .filter(Building.name_en == name_en)
                .first()
            )

            if existing:
                existing.name_zh_hant = name_zh_hant
                existing.name_zh_hans = name_zh_hans
                existing.district_en = district_en
                existing.district_zh_hant = district_zh_hant
                existing.region_en = region_en
                existing.region_zh_hant = region_zh_hant
                existing.latitude = latitude
                existing.longitude = longitude
                existing.estate_type_en = estate_type_en
                existing.year_of_intake = year_of_intake
                existing.block_types_en = clean_html_text(block_types_en)
                existing.number_of_blocks = parse_int(no_of_blocks)
                existing.block_names_en = clean_html_text(block_names_en)
                existing.source = "Hong Kong Housing Authority"

                save_blocks(db, existing, item)

                updated += 1
                print(f"Updated estate: {name_en}")
                continue

            building = Building(
                name_en=name_en,
                name_zh_hant=name_zh_hant,
                name_zh_hans=name_zh_hans,

                district_en=district_en,
                district_zh_hant=district_zh_hant,

                region_en=region_en,
                region_zh_hant=region_zh_hant,

                latitude=latitude,
                longitude=longitude,

                estate_type_en=estate_type_en,
                year_of_intake=year_of_intake,
                block_types_en=clean_html_text(block_types_en),
                number_of_blocks=parse_int(no_of_blocks),
                block_names_en=clean_html_text(block_names_en),

                risk_level="low",
                is_affected=False,

                source="Hong Kong Housing Authority",
            )

            db.add(building)
            db.flush()

            save_blocks(db, building, item)

            created += 1
            print(f"Created estate: {name_en}")

        except Exception as e:
            db.rollback()
            print("ERROR importing estate:")
            print(item.get("Estate Name", {}))
            print(e)
            skipped += 1

    db.commit()
    db.close()

    print("\nImport finished.")
    print(f"Created: {created}")
    print(f"Updated: {updated}")
    print(f"Skipped/Error: {skipped}")


if __name__ == "__main__":
    import_estates()