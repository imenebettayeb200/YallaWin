"""
recommend.py: the AI recommendation module.

It reads data ONLY through db.py. The backend calls:

    recommend_for_user(user_id, limit=6)  -> [{"eventId", "score", "reason"}]   GET /api/recommendations
    similar_events(event_id, limit=4)     -> [{"eventId", "score", "reason"}]   GET /api/events/<id>/similar

Method: content-based points (weights.py) + similarity of embeddings (embeddings.py).
"""
from collections import Counter
from datetime import timedelta

from . import db
from .embeddings import MODEL, average, cosine, embed_text, event_text, text_hash
from .weights import WEIGHTS as W


def is_bookable(event, now):
    if event.get("status") != "published":
        return False
    if not event.get("startsAt") or event["startsAt"] < now:
        return False
    return any(t["sold"] < t["quantity"] for t in event.get("tiers", []))


def popularity(event):
    tiers = event.get("tiers", [])
    capacity = sum(t["quantity"] for t in tiers)
    return sum(t["sold"] for t in tiers) / capacity if capacity else 0.0


def host_of(event):
    return event.get("orgId") or event.get("hostUserId")


def city_of(event):
    city = (event.get("venue") or "").split(",")[-1].strip()
    return city.lower() or None


def ensure_embeddings(events):
    """Makes sure every event has an up-to-date vector. Returns {event_id: vector}."""
    stored = {e["_id"]: e for e in db.list_event_embeddings(ids=[ev["_id"] for ev in events], model=MODEL)}
    vectors = {}
    for event in events:
        text = event_text(event)
        h = text_hash(text)
        saved = stored.get(event["_id"])
        if saved and saved.get("textHash") == h:
            vectors[event["_id"]] = saved["vector"]
        else:
            vector = embed_text(text)
            db.save_event_embedding(event["_id"], MODEL, vector, h)
            vectors[event["_id"]] = vector
    return vectors


def _profile(user):
    """Everything we know about one user's taste."""
    tickets = db.list_tickets(user_id=user["_id"], exclude_status="cancelled")
    reviews = db.list_reviews(user_id=user["_id"])
    views = db.list_interactions(user_id=user["_id"], type="view")
    likes = user.get("likes") or []

    past_ids = {t["eventId"] for t in tickets} | {r["eventId"] for r in reviews} | set(likes)
    past = {e["_id"]: e for e in db.list_events(ids=past_ids)} if past_ids else {}

    booked = [past[t["eventId"]] for t in tickets if t["eventId"] in past]
    loved = [past[r["eventId"]] for r in reviews if r["rating"] >= 4 and r["eventId"] in past]
    disliked = [past[r["eventId"]] for r in reviews if r["rating"] <= 2 and r["eventId"] in past]
    liked = [past[i] for i in likes if i in past]

    taste = {e["_id"]: e for e in booked + loved + liked}
    return {
        "booked_ids": {t["eventId"] for t in tickets},
        "liked_ids": set(likes),
        "viewed_ids": {v["eventId"] for v in views},
        "interests": set(user.get("interests") or []),
        "booked_categories": Counter(e["category"] for e in booked),
        "loved_categories": {e["category"]: e for e in loved},
        "disliked_categories": {e["category"] for e in disliked},
        "hosts": {host_of(e) for e in booked if host_of(e)},
        "artists": {a for e in booked for a in (e.get("lineup") or [])},
        "cities": {city_of(e) for e in booked if city_of(e)},
        "taste_events": list(taste.values()),
    }


def _host_names(events):
    names = {o["_id"]: o["name"] for o in db.list_organizations()}
    for user_id in {e.get("hostUserId") for e in events if e.get("hostUserId")}:
        u = db.get_user(user_id)
        if u:
            names[user_id] = u["firstName"]
    return names


def _score(event, me, similarity, host_names, now):
    parts = []  # (points, reason or None)

    def add(points, reason):
        if points:
            parts.append((points, reason))

    if event["_id"] in me["liked_ids"]:
        add(W["liked"], "You saved this event")
    if event["category"] in me["interests"]:
        add(W["interest"], f"Because you like {event['category']}")
    booked = me["booked_categories"].get(event["category"], 0)
    if booked:
        add(min(booked * W["booked_category"], W["booked_category_max"]),
            f"You often go to {event['category']} events")
    loved = me["loved_categories"].get(event["category"])
    if loved:
        add(W["loved_category"], f"You loved {loved['title']}")
    if event["category"] in me["disliked_categories"]:
        add(W["disliked_category"], None)
    host = host_of(event)
    if host and host in me["hosts"]:
        add(W["same_host"], f"From {host_names.get(host, 'a host')}, a host you went to")
    artist = next((a for a in event.get("lineup") or [] if a in me["artists"]), None)
    if artist:
        add(W["same_artist"], f"{artist} is playing again")
    city = city_of(event)
    if city and city in me["cities"]:
        add(W["same_city"], f"Near you in {event['venue'].split(',')[-1].strip()}")
    if event["_id"] in me["viewed_ids"]:
        add(W["viewed"], "You looked at this one")
    pop = popularity(event)
    add(round(pop * W["popularity_max"], 1), "Selling fast" if pop >= 0.8 else "Popular right now")
    if event["startsAt"] - now <= timedelta(days=7):
        add(W["this_week"], "This week")
    if similarity:
        add(round(similarity["value"] * W["similarity_max"], 1), f"Similar to {similarity['title']}")

    score = round(sum(p for p, _ in parts), 1)
    with_reason = sorted((p for p in parts if p[1]), key=lambda p: p[0], reverse=True)
    return {"eventId": event["_id"], "score": score,
            "reason": with_reason[0][1] if with_reason else "Upcoming on YallaWin"}


def recommend_for_user(user_id, limit=6, now=None):
    now = now or db.now()
    user = db.get_user(user_id)
    if not user:
        raise ValueError(f"No user {user_id}")

    me = _profile(user)
    upcoming = db.list_events(status="published", starts_after=now)
    candidates = [e for e in upcoming if is_bookable(e, now) and e["_id"] not in me["booked_ids"]]

    vectors = ensure_embeddings(candidates + me["taste_events"])
    taste = average([vectors.get(e["_id"]) for e in me["taste_events"]])
    host_names = _host_names(candidates)

    results = []
    for event in candidates:
        similarity = None
        if taste:
            closest = max(me["taste_events"], key=lambda past: cosine(vectors[event["_id"]], vectors[past["_id"]]))
            similarity = {"title": closest["title"], "value": max(0.0, cosine(vectors[event["_id"]], taste))}
        results.append(_score(event, me, similarity, host_names, now))

    results.sort(key=lambda r: r["score"], reverse=True)
    return results[:limit]


def similar_events(event_id, limit=4, now=None):
    now = now or db.now()
    event = db.get_event(event_id)
    if not event:
        raise ValueError(f"No event {event_id}")
    others = [e for e in db.list_events(status="published", starts_after=now)
              if e["_id"] != event_id and is_bookable(e, now)]
    vectors = ensure_embeddings([event] + others)

    results = []
    for other in others:
        score = cosine(vectors[event_id], vectors[other["_id"]]) * W["similarity_max"]
        reason = f"Similar to {event['title']}"
        if other["category"] == event["category"]:
            score += 1
            reason = f"Also {event['category']}"
        if host_of(other) and host_of(other) == host_of(event):
            score += 1
            reason = "Same host"
        results.append({"eventId": other["_id"], "score": round(score, 1), "reason": reason})

    results.sort(key=lambda r: r["score"], reverse=True)
    return results[:limit]
