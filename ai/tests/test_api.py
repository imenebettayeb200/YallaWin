"""python tests/test_api.py: calls every API route on a fake in-memory MongoDB (no Atlas needed)."""
import pathlib
import sys

import mongomock
from fastapi.testclient import TestClient

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "scripts"))

import seed_atlas  # noqa: E402
from yallawin_ai import db  # noqa: E402
from api import app  # noqa: E402

database = mongomock.MongoClient(tz_aware=True)["yallawin_test"]
seed_atlas.seed(database, reset=True, validators=False)
db.use_database(database)
client = TestClient(app)


def check(label, response, status):
    ok = response.status_code == status
    print(f"{'ok ' if ok else 'BAD'} {label}: {response.status_code} {str(response.json())[:110]}")
    return ok


results = [
    check("health", client.get("/health"), 200),
    check("recommendations", client.get("/recommendations/usr-sarra?limit=3"), 200),
    check("recommendations unknown user", client.get("/recommendations/usr-nobody"), 404),
    check("limit too big", client.get("/recommendations/usr-sarra?limit=99"), 422),
    check("similar", client.get("/events/evt-fabrika13/similar"), 200),
    check("similar unknown event", client.get("/events/evt-nope/similar"), 404),
    check("interaction", client.post("/interactions", json={"userId": "usr-ines", "type": "view", "eventId": "evt-aisummit"}), 201),
    check("interaction bad type", client.post("/interactions", json={"userId": "usr-ines", "type": "dance", "eventId": "evt-aisummit"}), 422),
    check("interaction search", client.post("/interactions", json={"userId": "usr-ines", "type": "search", "query": "jazz"}), 201),
]
cors = client.get("/health", headers={"Origin": "http://localhost:5173"})
results.append(cors.headers.get("access-control-allow-origin") == "http://localhost:5173")
print("ok " if results[-1] else "BAD", "CORS for localhost:5173")
print("\nALL OK" if all(results) else "\nSOME CHECKS FAILED")
sys.exit(0 if all(results) else 1)
