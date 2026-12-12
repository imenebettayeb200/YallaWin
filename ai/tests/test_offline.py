"""
python tests/test_offline.py: checks the seed, the data layer and the AI module
on a fake in-memory MongoDB (mongomock), so it runs without Atlas or internet.
"""
import pathlib
import sys

import mongomock

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "scripts"))

import seed_atlas  # noqa: E402
from yallawin_ai import db  # noqa: E402
from yallawin_ai.recommend import recommend_for_user, similar_events  # noqa: E402

client = mongomock.MongoClient(tz_aware=True)
database = client["yallawin_test"]
counts = seed_atlas.seed(database, reset=True, validators=False)  # mongomock does not check $jsonSchema
db.use_database(database)
print("seeded:", counts)

now = db.now()
problems = []

for user in db.list_users(role="user"):
    picks = recommend_for_user(user["_id"])
    booked = {t["eventId"] for t in db.list_tickets(user_id=user["_id"], exclude_status="cancelled")}
    print(f"\n{user['firstName']}:")
    for p in picks:
        e = db.get_event(p["eventId"])
        print(f"  {p['score']:>5}  {e['title']:<32} {e['category']:<10} {p['reason']}")
        if e["_id"] in booked:
            problems.append(f"{user['firstName']} got an event already booked: {e['title']}")
        if e["startsAt"] < now:
            problems.append(f"past event recommended: {e['title']}")
        if all(t["sold"] >= t["quantity"] for t in e["tiers"]):
            problems.append(f"sold-out event recommended: {e['title']}")
    if not picks:
        problems.append(f"no picks for {user['firstName']}")

first = db.list_events(status="published", starts_after=now, limit=1)[0]
print(f"\nsimilar to {first['title']}:", [p["eventId"] for p in similar_events(first["_id"])])

db.add_interaction("usr-sarra", "view", event_id=first["_id"])
assert db.list_interactions(user_id="usr-sarra", type="view")[0]["eventId"] == first["_id"]
assert database.eventEmbeddings.count_documents({}) > 0

print("\nOK" if not problems else "\nPROBLEMS:\n" + "\n".join(problems))
sys.exit(1 if problems else 0)
