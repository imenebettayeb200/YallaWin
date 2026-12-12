# YallaWin database + AI module

Everything for the MongoDB Atlas database and the Python recommendation module.

| Path | What it is |
| --- | --- |
| `SCHEMA.md` | All 9 collections, their fields and the rules (read this first) |
| `seed/*.json` | Demo data, one file per collection (MongoDB Extended JSON) |
| `scripts/seed_atlas.py` | Loads `seed/` into Atlas with the rules and indexes |
| `scripts/build-seed.mjs` | Rebuilds `seed/` from the front end's `src/Data.js` (Node) |
| `yallawin_ai/db.py` | The ONLY code that talks to MongoDB |
| `yallawin_ai/schema.py` | Validation rules and indexes |
| `yallawin_ai/recommend.py` | The recommendations: `recommend_for_user`, `similar_events` |
| `yallawin_ai/embeddings.py`, `weights.py` | Event vectors and the points table |
| `api.py` | The AI web server (FastAPI): `uvicorn api:app --reload --port 8000` |
| `INTEGRATION.md` | Where to plug it into React and Express, and the 3-terminal workflow |
| `integration/` | Ready-to-copy React and Express files |
| `demo.py` | Prints everyone's recommendations from Atlas |
| `tests/test_offline.py`, `tests/test_api.py` | Run everything on a fake in-memory MongoDB (no Atlas needed) |

## 1. Create the Atlas database (once, about 10 minutes)

1. Sign in at [cloud.mongodb.com](https://cloud.mongodb.com) and create a project called **YallaWin**.
2. **Create a cluster** and pick **Free** (formerly called M0). Pick a region close to Tunisia, for example Frankfurt or Paris.
3. In the security step, **create a database user** (username + password). Save the password. For a class project, give it the default "read and write" rights.
4. **Add your IP address** to the IP access list ("Add My Current IP Address"). Each teammate adds theirs, or for the class demo only you can allow `0.0.0.0/0` (anyone with the password can connect, so remove it afterwards).
5. On the cluster, click **Connect > Drivers > Python** and copy the connection string.
6. Invite your teammates to the project (Project > Access Manager), so everyone uses the same database.

Steps from the [Atlas free cluster guide](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/); button names can move a little.

## 2. Connect and load the data

```bash
python -m venv .venv
.venv\Scripts\activate            # Windows  (Mac/Linux: source .venv/bin/activate)
pip install -r requirements.txt

copy .env.example .env             # then paste your connection string in .env (password included)
python scripts/seed_atlas.py       # creates the collections, rules, indexes and loads seed/
python demo.py                     # prints the recommendations, straight from Atlas
```

`.env` holds the password: it is in `.gitignore`, never commit it. Each teammate makes their own.

`python scripts/seed_atlas.py --reset` deletes everything and reloads the demo data.

Prefer the command line? `mongoimport --uri "<connection string>" --db yallawin --collection events --jsonArray --file seed/events.json` (one per file) loads the same data, without the rules and indexes.

## 3. When Data.js changes

The demo dates are relative to the day the seed was built ("in 3 days"). To refresh them, or after a teammate changes `Data.js`:

```bash
npm install
npm run seed:build -- "<path to YallaWin>/src/Data.js"
python scripts/seed_atlas.py --reset
```

## 4. How the backend uses the AI

The AI never needs to change when the backend is built. It reads Atlas through `db.py`, and the backend only calls two functions:

```python
from yallawin_ai.recommend import recommend_for_user, similar_events

recommend_for_user("usr-sarra", limit=6)   # -> [{"eventId": "evt-aisummit", "score": 5.7, "reason": "Because you like Tech"}, ...]
similar_events("evt-fabrika13", limit=4)
```

- **Python backend (Flask or FastAPI):** import them directly in `GET /api/recommendations` and `GET /api/events/<id>/similar`.
- **Node backend:** run this module as a small Python service exposing those two routes, and call it from Node.

The backend should also save what users do, so the AI learns from it: `db.add_interaction(user_id, "view", event_id=...)`.

## 5. Test without Atlas

```bash
python tests/test_offline.py
```

It loads the seed into a fake in-memory MongoDB and checks that nobody is recommended a past, sold-out or already-booked event.
