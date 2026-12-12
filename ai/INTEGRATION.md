# Integrating the AI into YallaWin

This guide shows exactly which files to add or change, and how to run everything. The AI server is already done (`ai/api.py`). What's left is to connect the React app to it now, and to Express once your friends build the backend.

## How the parts talk

```
 Terminal 1                Terminal 2                 Terminal 3
 React (Vite)              Express backend            AI server (FastAPI)
 localhost:5173            localhost:3000             localhost:8000
      |                         |                          |
      |  now:  fetch ---------------------------------->   |  /recommendations/:userId
      |                                                    |  /events/:id/similar
      |  later: fetch /api/ai/... -->  forwards  ------->  |  /interactions
      |                         |                          |
      +-------------------------+-------- MongoDB Atlas ---+
```

- **Now (no backend yet):** React calls the AI server directly at `http://localhost:8000`. CORS already allows `localhost:5173`.
- **Later (with Express):** React calls `/api/ai/...` on Express, and Express forwards the call to the AI server. You change only one line in `Data.js`.

The AI only knows the users and events stored in **Atlas**. While the front end still reads `Data.js`, the ids match because the seed was built from `Data.js`. A user who signed up only in the browser (localStorage) gets a 404, and the row simply hides.

## 1. Run the AI server

```bash
cd ai
.venv\Scripts\activate              # Windows (Mac/Linux: source .venv/bin/activate)
pip install -r requirements.txt     # once: adds fastapi + uvicorn
uvicorn api:app --reload --port 8000
```

Check it at:
- http://localhost:8000/health should show `{"status":"ok","database":"connected"}`
- http://localhost:8000/docs lets you try every route (for example `usr-sarra`, `evt-fabrika13`)
- http://localhost:8000/recommendations/usr-sarra

To test without Atlas, run `python tests/test_api.py`. It checks all routes on a fake database.

## 2. Connect the React app (YallaWin-Full-frontend)

Files to copy from `ai/integration/frontend/`:

| Copy this file | To |
| --- | --- |
| `ai.js` | `src/ai.js` |
| `ForYouRow.jsx` | `src/components/home/ForYouRow.jsx` |
| `SimilarEvents.jsx` | `src/components/event/SimilarEvents.jsx` |
| `for-you.css` | paste its content at the end of `src/styles/pages.css` |

Then make 5 small edits.

### 2a. `src/Data.js`: add the settings (section 1, App settings)

```js
/* AI server. Now: the Python server directly. With Express: "/api/ai". */
export const aiApiUrl = "http://localhost:8000";
export const recommendationsLimit = 6;
export const similarEventsLimit = 4;
```

### 2b. `src/pages/Home.jsx`: show "Picked for you"

Import it with the other home components:

```js
import ForYouRow from "../components/home/ForYouRow";
```

In the JSX, put it right **after `<WeekendList ...>` and before `<section className="all-events" ...>`**:

```jsx
<ForYouRow user={user} events={events} onToggleLike={like}></ForYouRow>
```

`like` is the function Home already passes to `EventGrid`. It sends visitors to the login page when nobody is signed in. If the new branch's Home names it differently, use whatever `EventGrid` receives as `onToggleLike`.

### 2c. `src/pages/EventDetails.jsx`: AI "You might also like"

The page already has a "You might also like" section that uses a list called `similar` (same category first). Keep that list as the fallback, and replace the whole section:

```jsx
<section className="detail-section">
  <h2>You might also like</h2>
  <EventGrid events={similar} ... ></EventGrid>
</section>
```

with:

```jsx
<SimilarEvents
  event={event}
  events={events}
  fallback={similar}
  user={user}
  onToggleLike={onToggleLike}
></SimilarEvents>
```

and add the import `import SimilarEvents from "../components/event/SimilarEvents";`.

The AI call lives inside its own component on purpose. EventDetails returns early when the event is not found, and React does not allow a `useState` or `useEffect` after an early return.

### 2d. `src/pages/EventDetails.jsx`: tell the AI about page views

Add the import `import { sendInteraction } from "../ai";`. Then, in the **existing** `useEffect` that runs when `id` changes (the one with `window.scrollTo(0, 0)`), add one line:

```js
useEffect(() => {
  window.scrollTo(0, 0);
  setQty(1);
  if (event) document.title = event.title + " · YallaWin";
  if (user && event) sendInteraction(user.id, "view", event.id);   /* new */
}, [id]);
```

### 2e. `src/App.jsx`: tell the AI about likes

Add the import `import { sendInteraction } from "./ai";`, then add one line in `toggleLike`:

```js
const toggleLike = (eventId) => {
  if (!user) return;
  const liked = user.likes.includes(eventId);
  const likes = liked ? user.likes.filter((id) => id !== eventId) : [...user.likes, eventId];
  updateUser(user.id, { likes: likes });
  sendInteraction(user.id, liked ? "unlike" : "like", eventId);   /* new */
};
```

Optional: in `src/components/layout/NavSearch.jsx`, when Enter opens the search results, call `sendInteraction(user.id, "search", null, text)`. That needs `user` passed down from Navbar.

### 2f. `COMPONENTS_GUIDE.md`: your rule

Add under `home/`:

```
| **ForYouRow** | "Picked for you": asks the AI server (src/ai.js) for the signed-in user's events and shows them with the reason under each. Hidden when signed out or if the AI server is off. State: `picks`, `failed`. |
```

Add under `event/`:

```
| **SimilarEvents** | "You might also like": the AI's similar events, or the old same-category list (`fallback`) until it answers or if it is off. State: `aiEvents`. |
```

Add one line about `src/ai.js`: `fetchRecommendations`, `fetchSimilarEvents`, `sendInteraction` (plain functions, no hooks).

All of this follows the class rules: only `useState` and `useEffect`, `function X(){}` with `export default`, settings in `Data.js`, double quotes.

## 3. When your friends build Express

1. They copy `ai/integration/express/ai.routes.js` to `server/routes/ai.routes.js`, and in `server.js` add:
   ```js
   import aiRoutes from "./routes/ai.routes.js";
   app.use(express.json());
   app.use("/api/ai", aiRoutes);
   ```
2. In the React project's `vite.config.js`, send `/api` to Express during development:
   ```js
   export default defineConfig({
     plugins: [react()],
     server: { proxy: { "/api": "http://localhost:3000" } },
   });
   ```
3. In `src/Data.js`, change one line: `export const aiApiUrl = "/api/ai";`

Nothing else changes. Not in React, and not in the AI. Once Express has login sessions, the recommendations route should take the user id from the session instead of the URL. There's a comment about that in the file.

## 4. Daily workflow: 3 terminals

| Terminal | Folder | Command | Port |
| --- | --- | --- | --- |
| 1. AI | `YallaWin/ai` | `.venv\Scripts\activate` then `uvicorn api:app --reload --port 8000` | 8000 |
| 2. Backend (when it exists) | the backend folder | `npm run dev` (or `node server.js`) | 3000 |
| 3. Front end | `YallaWin` | `npm run dev` | 5173 |

Until Express exists, you only need terminals 1 and 3. `--reload` restarts the AI server each time you save a Python file. Vite reloads React by itself.

## 5. If something does not show

| What you see | Why | Fix |
| --- | --- | --- |
| No "Picked for you" row | Not signed in, AI server off, or the user is not in Atlas | Sign in as `sarra@example.com`; check http://localhost:8000/health |
| Browser console: CORS error | The page is not on `localhost:5173` | Add its address to `ALLOWED_ORIGINS` in `ai/.env`, then restart uvicorn |
| `/health` gives 503 | Atlas not reachable | Check `MONGODB_URI` in `ai/.env`, and that your IP is in Atlas Network Access |
| Express gives 503 | uvicorn is not running | Start terminal 1 |
| Recommendations are past events | The seed dates are old | `npm run seed:build -- "../src/Data.js"` then `python scripts/seed_atlas.py --reset` |
