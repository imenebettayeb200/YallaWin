"""
api.py: the AI module as a small web server (FastAPI).

Run it (from the ai/ folder, with the virtual environment active):

    uvicorn api:app --reload --port 8000

Then open http://localhost:8000/docs to try every route in the browser.

Routes:
    GET  /health                               is the server up, can it reach Atlas?
    GET  /recommendations/{user_id}?limit=6    "Picked for you"
    GET  /events/{event_id}/similar?limit=4    "You may also like"
    POST /interactions                         save a view / click / like / search

It only uses db.py and recommend.py, so it reads the same Atlas database as everything else.
"""
import os
from typing import Literal, Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from yallawin_ai import db
from yallawin_ai.recommend import recommend_for_user, similar_events

app = FastAPI(title="YallaWin AI", version="1.0.0")

# Who may call this server from a browser: the Vite dev server (React) by default.
# Add more with ALLOWED_ORIGINS in .env, comma-separated.
origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in origins if o.strip()],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


class Pick(BaseModel):
    eventId: str
    score: float
    reason: str


class InteractionIn(BaseModel):
    userId: str
    type: Literal["view", "click", "like", "unlike", "search", "book"]
    eventId: Optional[str] = None
    query: Optional[str] = None


class InteractionOut(InteractionIn):
    id: str
    createdAt: str


@app.get("/health")
def health():
    try:
        db.get_db().command("ping")
        return {"status": "ok", "database": "connected"}
    except Exception as error:  # the server runs, but Atlas is not reachable
        raise HTTPException(status_code=503, detail=f"Database not reachable: {error}")


@app.get("/recommendations/{user_id}", response_model=list[Pick])
def recommendations(user_id: str, limit: int = Query(6, ge=1, le=20)):
    if not db.get_user(user_id):
        raise HTTPException(status_code=404, detail=f"No user {user_id}")
    return recommend_for_user(user_id, limit=limit)


@app.get("/events/{event_id}/similar", response_model=list[Pick])
def similar(event_id: str, limit: int = Query(4, ge=1, le=20)):
    if not db.get_event(event_id):
        raise HTTPException(status_code=404, detail=f"No event {event_id}")
    return similar_events(event_id, limit=limit)


@app.post("/interactions", response_model=InteractionOut, status_code=201)
def add_interaction(body: InteractionIn):
    if not db.get_user(body.userId):
        raise HTTPException(status_code=404, detail=f"No user {body.userId}")
    if body.eventId and not db.get_event(body.eventId):
        raise HTTPException(status_code=404, detail=f"No event {body.eventId}")
    if body.type != "search" and not body.eventId:
        raise HTTPException(status_code=422, detail="eventId is required for this type")
    doc = db.add_interaction(body.userId, body.type, event_id=body.eventId, query=body.query)
    return {**body.model_dump(), "id": doc["_id"], "createdAt": doc["createdAt"].isoformat()}
