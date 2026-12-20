import json
from functools import lru_cache
from pathlib import Path

from schemas import CatalogueScheme

DATA_FILE = Path(__file__).resolve().parent / "data" / "scholarships.json"


@lru_cache(maxsize=1)
def load_scholarship_catalogue() -> list[CatalogueScheme]:
    raw_items = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    return [CatalogueScheme.model_validate(item) for item in raw_items]


def get_catalogue_by_id() -> dict[str, CatalogueScheme]:
    return {scheme.id: scheme for scheme in load_scholarship_catalogue()}
