"""
db.py: the ONLY place that talks to MongoDB.

The AI code (recommend.py) imports these functions and never writes a MongoDB query itself.
If a collection or field changes, you fix it here and nothing else changes.

Connection: MONGODB_URI and MONGODB_DB come from the .env file (see .env.example).
Every function returns plain dicts, exactly as stored in MongoDB:
"_id" is a string ("usr-sarra", "evt-fabrika13"), dates are timezone-aware datetimes (UTC).
"""
import os
from datetime import datetime, timezone

from bson import ObjectId
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

_client = None
_db = None


def get_db():
    """Opens the connection once and reuses it."""
    global _client, _db
    if _db is None:
        uri = os.getenv("MONGODB_URI")
        if not uri:
            raise RuntimeError("MONGODB_URI is missing. Copy .env.example to .env and fill it in.")
        _client = MongoClient(uri, tz_aware=True)
        _db = _client[os.getenv("MONGODB_DB", "yallawin")]
    return _db


def use_database(database):
    """Tests only: use another database object (for example a mongomock one)."""
    global _db
    _db = database


def close():
    global _client, _db
    if _client is not None:
        _client.close()
    _client = None
    _db = None


def now():
    return datetime.now(timezone.utc)


def new_id(prefix):
    """New _id in the same style as the seed: "<prefix>-<24 hex characters>"."""
    return f"{prefix}-{ObjectId()}"


# ----------------------------- settings -----------------------------

def get_settings():
    return get_db().settings.find_one({"_id": "site"})


# ------------------------------- users ------------------------------

def get_user(user_id):
    return get_db().users.find_one({"_id": user_id})


def get_user_by_email(email):
    return get_db().users.find_one({"email": email.strip().lower()})


def list_users(role=None, status=None):
    query = {}
    if role:
        query["role"] = role
    if status:
        query["status"] = status
    return list(get_db().users.find(query).sort("createdAt", 1))


# --------------------------- organizations --------------------------

def get_organization(org_id):
    return get_db().organizations.find_one({"_id": org_id})


def list_organizations(status=None):
    query = {"status": status} if status else {}
    return list(get_db().organizations.find(query).sort("createdAt", 1))


# ------------------------------- events -----------------------------

def get_event(event_id):
    return get_db().events.find_one({"_id": event_id})


def list_events(status=None, starts_after=None, starts_before=None, ids=None,
                org_id=None, host_user_id=None, category=None, limit=0):
    """Events sorted by start time. starts_after / starts_before compare with startsAt."""
    query = {}
    if status:
        query["status"] = status
    if ids is not None:
        query["_id"] = {"$in": list(ids)}
    if org_id:
        query["orgId"] = org_id
    if host_user_id:
        query["hostUserId"] = host_user_id
    if category:
        query["category"] = category
    if starts_after or starts_before:
        query["startsAt"] = {}
        if starts_after:
            query["startsAt"]["$gte"] = starts_after
        if starts_before:
            query["startsAt"]["$lte"] = starts_before
    return list(get_db().events.find(query).sort("startsAt", 1).limit(limit))


# ------------------------------ tickets -----------------------------

def list_tickets(user_id=None, event_id=None, event_ids=None, status=None, exclude_status=None):
    """One ticket document = one booking (qty tickets of one tier), newest first."""
    query = {}
    if user_id:
        query["userId"] = user_id
    if event_id:
        query["eventId"] = event_id
    if event_ids is not None:
        query["eventId"] = {"$in": list(event_ids)}
    if status:
        query["status"] = status
    if exclude_status:
        query["status"] = {"$ne": exclude_status}
    return list(get_db().tickets.find(query).sort("date", -1))


# ------------------------------ reviews -----------------------------

def list_reviews(user_id=None, event_id=None, event_ids=None, min_rating=None, max_rating=None):
    query = {}
    if user_id:
        query["userId"] = user_id
    if event_id:
        query["eventId"] = event_id
    if event_ids is not None:
        query["eventId"] = {"$in": list(event_ids)}
    if min_rating or max_rating:
        query["rating"] = {}
        if min_rating:
            query["rating"]["$gte"] = min_rating
        if max_rating:
            query["rating"]["$lte"] = max_rating
    return list(get_db().reviews.find(query).sort("date", -1))


# ---------------------------- interactions --------------------------

INTERACTION_TYPES = ("view", "click", "like", "unlike", "search", "book")


def add_interaction(user_id, type, event_id=None, query=None):
    if type not in INTERACTION_TYPES:
        raise ValueError(f"Unknown interaction type {type!r}")
    doc = {"_id": new_id("int"), "userId": user_id, "eventId": event_id, "type": type,
           "query": query, "source": "app", "createdAt": now()}
    get_db().interactions.insert_one(doc)
    return doc


def list_interactions(user_id=None, event_id=None, type=None, since=None):
    query = {}
    if user_id:
        query["userId"] = user_id
    if event_id:
        query["eventId"] = event_id
    if type:
        query["type"] = type
    if since:
        query["createdAt"] = {"$gte": since}
    return list(get_db().interactions.find(query).sort("createdAt", -1))


# -------------------------- event embeddings ------------------------

def save_event_embedding(event_id, model, vector, text_hash):
    """One document per event (_id = the event's _id). Written by the AI module only."""
    get_db().eventEmbeddings.update_one(
        {"_id": event_id},
        {"$set": {"model": model, "vector": list(vector), "dimensions": len(vector),
                  "textHash": text_hash, "updatedAt": now()}},
        upsert=True,
    )


def list_event_embeddings(ids=None, model=None):
    query = {}
    if ids is not None:
        query["_id"] = {"$in": list(ids)}
    if model:
        query["model"] = model
    return list(get_db().eventEmbeddings.find(query))
