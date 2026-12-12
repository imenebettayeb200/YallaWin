/*
 * src/ai.js: the 3 calls the React app makes to the AI.
 * Plain functions (no hooks), used inside useEffect in the components.
 *
 * aiApiUrl comes from Data.js:
 *   now (no Express yet):   "http://localhost:8000"   -> straight to the Python AI server
 *   later (with Express):   "/api/ai"                 -> Express forwards to the AI server
 * Nothing else changes when you switch.
 */
import { aiApiUrl } from "./Data";

/* "Picked for you": [{ eventId, score, reason }] */
export function fetchRecommendations(userId, limit) {
  return fetch(aiApiUrl + "/recommendations/" + userId + "?limit=" + limit).then((response) => {
    if (!response.ok) throw new Error("AI server answered " + response.status);
    return response.json();
  });
}

/* "You may also like": [{ eventId, score, reason }] */
export function fetchSimilarEvents(eventId, limit) {
  return fetch(aiApiUrl + "/events/" + eventId + "/similar?limit=" + limit).then((response) => {
    if (!response.ok) throw new Error("AI server answered " + response.status);
    return response.json();
  });
}

/* Tells the AI what the user did: "view", "click", "like", "unlike", "search".
   Fire and forget: if the AI server is off, the app keeps working. */
export function sendInteraction(userId, type, eventId, query) {
  if (!userId) return;
  fetch(aiApiUrl + "/interactions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId: userId, type: type, eventId: eventId || null, query: query || null }),
  }).catch(() => {});
}
