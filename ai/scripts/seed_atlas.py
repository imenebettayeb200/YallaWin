"""
seed_atlas.py: fills your MongoDB Atlas database with the demo data in ./seed.

    python scripts/seed_atlas.py           # first time: creates collections, rules, indexes, data
    python scripts/seed_atlas.py --reset   # deletes everything and starts again from ./seed

It reads MONGODB_URI and MONGODB_DB from .env.
"""
import argparse
import pathlib
import sys

from bson import json_util
from pymongo.errors import OperationFailure

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from yallawin_ai import db  # noqa: E402
from yallawin_ai.schema import INDEXES, VALIDATORS  # noqa: E402

SEED_DIR = ROOT / "seed"


def load_seed(name):
    path = SEED_DIR / f"{name}.json"
    if not path.exists():
        return []
    return json_util.loads(path.read_text(encoding="utf-8"))


def seed(database, reset=False, validators=True):
    existing = set(database.list_collection_names())
    for name, validator in VALIDATORS.items():
        if reset and name in existing:
            database.drop_collection(name)
            existing.discard(name)
        if name not in existing:
            if validators:
                database.create_collection(name, validator=validator, validationLevel="moderate")
            else:
                database.create_collection(name)
        elif validators:
            try:
                database.command("collMod", name, validator=validator, validationLevel="moderate")
            except OperationFailure:
                print(f"  {name:<16} rules not updated (your database user cannot change them); use --reset")

    for collection, keys, options in INDEXES:
        database[collection].create_index(keys, **options)

    counts = {}
    for name in VALIDATORS:
        rows = load_seed(name)
        if not rows:
            counts[name] = database[name].count_documents({})
            continue
        if database[name].count_documents({}) and not reset:
            print(f"  {name:<16} already has data, skipped (use --reset to reload)")
            counts[name] = database[name].count_documents({})
            continue
        database[name].insert_many(rows)
        counts[name] = len(rows)
    return counts


def main():
    parser = argparse.ArgumentParser(description="Load ./seed into MongoDB Atlas")
    parser.add_argument("--reset", action="store_true", help="drop every YallaWin collection first")
    args = parser.parse_args()

    database = db.get_db()
    print(f"Seeding database '{database.name}'...")
    for name, count in seed(database, reset=args.reset).items():
        print(f"  {name:<16} {count} documents")
    db.close()
    print("Done.")


if __name__ == "__main__":
    main()
