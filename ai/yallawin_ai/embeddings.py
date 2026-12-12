"""
embeddings.py: turns an event into a vector of numbers so that events about the
same thing have close vectors (cosine similarity near 1).

MODEL "lite-hash-256" is a small word-counting model: offline, free, no API key.
It is enough to show the idea. To use a real model later (for example
sentence-transformers or an embeddings API), change embed_text() and MODEL only:
every stored vector with the old model name is then recomputed automatically.
"""
import hashlib
import math
import re
import unicodedata

MODEL = "lite-hash-256"
DIMENSIONS = 256

STOPWORDS = set(
    ("a an and are as at be by for from in into is it of on or the to with your you our we this that "
     "le la les de des du un une et en au aux pour sur avec dans").split()
)


def event_text(event):
    parts = [event.get("title"), event.get("category"), event.get("category"), event.get("description"),
             " ".join(event.get("lineup") or []), event.get("venue")]
    return " ".join(p for p in parts if p)


def text_hash(text):
    return hashlib.sha1(text.encode("utf-8")).hexdigest()


def _words(text):
    text = unicodedata.normalize("NFD", text)
    text = "".join(c for c in text if unicodedata.category(c) != "Mn").lower()
    return [w for w in re.split(r"[^a-z0-9]+", text) if len(w) > 2 and w not in STOPWORDS]


def _bucket(word):
    return int.from_bytes(hashlib.md5(word.encode("utf-8")).digest()[:4], "big") % DIMENSIONS


def embed_text(text):
    vector = [0.0] * DIMENSIONS
    for word in _words(text):
        vector[_bucket(word)] += 1.0
    return normalize(vector)


def normalize(vector):
    length = math.sqrt(sum(v * v for v in vector)) or 1.0
    return [v / length for v in vector]


def cosine(a, b):
    return sum(x * y for x, y in zip(a, b))  # both vectors are normalized


def average(vectors):
    vectors = [v for v in vectors if v]
    if not vectors:
        return None
    return normalize([sum(column) for column in zip(*vectors)])
