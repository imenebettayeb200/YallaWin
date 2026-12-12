"""
schema.py: the rules MongoDB Atlas checks on every insert/update ($jsonSchema validators)
and the indexes that keep queries fast. Used by scripts/seed_atlas.py.
Keep it in step with SCHEMA.md.
"""
from pymongo import ASCENDING, DESCENDING

STR = {"bsonType": "string"}
STR_OR_NULL = {"bsonType": ["string", "null"]}
DATE = {"bsonType": "date"}
DATE_OR_NULL = {"bsonType": ["date", "null"]}
NUM = {"bsonType": ["int", "long", "double", "decimal"]}
BOOL = {"bsonType": "bool"}
STR_LIST = {"bsonType": "array", "items": STR}


def _schema(required, properties):
    # additionalProperties stays open: the front end can add fields without breaking the database.
    return {"$jsonSchema": {"bsonType": "object", "required": required, "properties": properties}}


VALIDATORS = {
    "users": _schema(
        ["_id", "role", "firstName", "email", "passwordHash", "status", "createdAt"],
        {
            "_id": STR,
            "role": {"enum": ["user", "org", "admin"]},
            "firstName": STR, "lastName": STR,
            "email": STR, "passwordHash": STR_OR_NULL,
            "phone": STR, "phoneVerified": BOOL,
            "interests": STR_LIST, "likes": STR_LIST,
            "orgId": STR_OR_NULL,
            "status": {"enum": ["active", "suspended", "deleted"]},
            "createdAt": DATE,
        },
    ),
    "organizations": _schema(
        ["_id", "name", "ownerId", "status", "createdAt"],
        {
            "_id": STR, "organizationId": STR_OR_NULL, "name": STR, "ownerId": STR,
            "status": {"enum": ["pending", "approved", "rejected", "suspended"]},
            "verified": BOOL, "reviewDueAt": DATE_OR_NULL,
            "type": STR, "city": STR, "website": STR, "bio": STR, "contactEmail": STR,
            "eventTypes": STR_LIST, "createdAt": DATE,
        },
    ),
    "events": _schema(
        ["_id", "title", "category", "date", "startsAt", "tiers", "status", "createdAt"],
        {
            "_id": STR, "orgId": STR_OR_NULL, "hostUserId": STR_OR_NULL,
            "title": STR, "category": STR, "description": STR, "image": STR,
            "date": DATE, "startTime": STR, "endTime": STR,
            "startsAt": DATE, "endsAt": DATE_OR_NULL,
            "venue": STR, "address": STR, "lineup": STR_LIST,
            "tiers": {
                "bsonType": "array",
                "items": {
                    "bsonType": "object",
                    "required": ["id", "name", "price", "quantity", "sold"],
                    "properties": {"id": STR, "name": STR, "price": NUM, "quantity": NUM, "sold": NUM},
                },
            },
            "status": STR, "createdAt": DATE,
        },
    ),
    "tickets": _schema(
        ["_id", "eventId", "tierId", "qty", "total", "status", "date"],
        {
            "_id": STR, "userId": STR_OR_NULL, "eventId": STR, "tierId": STR,
            "qty": NUM, "price": NUM, "fee": NUM, "total": NUM,
            "payment": STR, "status": STR, "date": DATE,
        },
    ),
    "reviews": _schema(
        ["_id", "eventId", "rating", "date"],
        {
            "_id": STR, "eventId": STR, "userId": STR_OR_NULL, "authorName": STR,
            "rating": {"bsonType": ["int", "long", "double"], "minimum": 1, "maximum": 5},
            "tags": STR_LIST, "text": STR, "date": DATE,
        },
    ),
    "payouts": _schema(
        ["_id", "orgId", "net", "status", "date"],
        {"_id": STR, "orgId": STR, "eventIds": STR_LIST, "gross": NUM, "fee": NUM, "net": NUM,
         "status": STR, "date": DATE},
    ),
    "settings": _schema(["_id"], {"_id": STR}),
    "interactions": _schema(
        ["_id", "userId", "type", "createdAt"],
        {"_id": STR, "userId": STR, "eventId": STR_OR_NULL,
         "type": {"enum": ["view", "click", "like", "unlike", "search", "book"]},
         "query": STR_OR_NULL, "source": STR, "createdAt": DATE},
    ),
    "eventEmbeddings": _schema(
        ["_id", "model", "vector", "textHash", "updatedAt"],
        {"_id": STR, "model": STR, "vector": {"bsonType": "array"}, "dimensions": NUM,
         "textHash": STR, "updatedAt": DATE},
    ),
}

# (collection, keys, options)
INDEXES = [
    ("users", [("email", ASCENDING)], {"unique": True}),
    ("users", [("role", ASCENDING)], {}),
    ("organizations", [("organizationId", ASCENDING)], {"unique": True, "partialFilterExpression": {"organizationId": {"$type": "string"}}}),
    ("events", [("status", ASCENDING), ("startsAt", ASCENDING)], {}),
    ("events", [("orgId", ASCENDING)], {}),
    ("events", [("hostUserId", ASCENDING)], {}),
    ("tickets", [("userId", ASCENDING), ("date", DESCENDING)], {}),
    ("tickets", [("eventId", ASCENDING)], {}),
    ("reviews", [("eventId", ASCENDING), ("date", DESCENDING)], {}),
    ("reviews", [("userId", ASCENDING)], {}),
    ("payouts", [("orgId", ASCENDING)], {}),
    ("interactions", [("userId", ASCENDING), ("createdAt", DESCENDING)], {}),
    ("interactions", [("eventId", ASCENDING)], {}),
    ("eventEmbeddings", [("model", ASCENDING)], {}),
]
