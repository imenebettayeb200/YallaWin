/*
 * server/routes/ai.routes.js — for the Node/Express backend.
 * Express forwards the AI calls to the Python AI server (uvicorn, port 8000).
 * The browser only talks to Express, so there is no CORS problem and the AI server stays private.
 *
 * In server.js:
 *   import aiRoutes from "./routes/ai.routes.js";
 *   app.use(express.json());
 *   app.use("/api/ai", aiRoutes);
 *
 * Needs Node 18 or newer (fetch is built in). AI_URL in the backend's .env (default below).
 */
import express from "express";

const router = express.Router();
const AI_URL = process.env.AI_URL || "http://localhost:8000";

/* Sends the request to the AI server and gives back exactly what it answered. */
async function forward(res, path, options) {
  try {
    const response = await fetch(AI_URL + path, options);
    res.status(response.status).json(await response.json());
  } catch (error) {
    res.status(503).json({ detail: "AI server not reachable. Is uvicorn running on port 8000?" });
  }
}

/* GET /api/ai/recommendations/:userId?limit=6
   When you add login sessions, take the id from the session instead (req.user.id),
   so nobody can ask for someone else's recommendations. */
router.get("/recommendations/:userId", (req, res) => {
  const limit = Number(req.query.limit) || 6;
  forward(res, "/recommendations/" + encodeURIComponent(req.params.userId) + "?limit=" + limit);
});

/* GET /api/ai/events/:eventId/similar?limit=4 */
router.get("/events/:eventId/similar", (req, res) => {
  const limit = Number(req.query.limit) || 4;
  forward(res, "/events/" + encodeURIComponent(req.params.eventId) + "/similar?limit=" + limit);
});

/* POST /api/ai/interactions  { userId, type, eventId, query } */
router.post("/interactions", (req, res) => {
  forward(res, "/interactions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req.body),
  });
});

export default router;

/*
 * Logging from the backend's own routes (optional, more reliable than the browser):
 * after a booking is saved in POST /api/tickets, tell the AI too:
 *
 *   fetch(AI_URL + "/interactions", {
 *     method: "POST",
 *     headers: { "Content-Type": "application/json" },
 *     body: JSON.stringify({ userId: ticket.userId, type: "book", eventId: ticket.eventId }),
 *   }).catch(() => {});
 */
