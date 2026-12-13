# YallaWin — Backend (Express + MongoDB)

Built with the same structure as the course's **Backend Part 5** project:
`index.js` · `Configuration/connectDB.js` · `Models/` · `Controllers/` · `Routes/` · `Middleware/isAuth.js` + `isAutho.js`.

## Run it
```bash
cd backend
npm install
# create a file named .env (copy .env.example) and put your MongoDB Atlas URL in URL=
npm start            # nodemon index.js  ->  http://localhost:8088
```
`.env` is in `.gitignore`, so the Atlas password is never pushed to GitHub.

## Collections (same field names as `src/Data.js`)
| Model | Collection | `_id` looks like |
|---|---|---|
| User | users | `usr-...` (roles: `user`, `org`, `admin`) |
| Organization | organizations | `org-...` |
| Event | events | `evt-...` (ticket tiers are inside the event) |
| Ticket | tickets | `YW-123456` (booking number) |
| Review | reviews | `rev-...` |
| Payout | payouts | `pay-...` |
| Setting | settings | `site` (one document) |

Ids are text, like in `Data.js` and in the AI database (`ai/SCHEMA.md`), so the front end and the AI use the same ids.

## Sign in (like the course)
`POST /api/signIn` with `{ email, password }` returns `{ user, token }`.
`email` can also be an organization ID (`ORG-FOLLAMOUR-2041`).
Save the token in `localStorage` and send it on protected routes:
```js
axios.get(url, { headers: { Authorization: `Bearer ${token}` } })
```
The token holds `{ id, role }` (read it with `jwtDecode`, like `UserRole.jsx` in the course).

## Routes (all start with `/api`)
🔒 = needs a token · roles allowed in brackets

| Method | Route | Who | What |
|---|---|---|---|
| POST | `/users` | everyone | Sign up |
| POST | `/signIn` | everyone | Sign in, returns the token |
| GET | `/users` | 🔒 admin | All users |
| GET | `/users/:id` | 🔒 user, org, admin | One user (profile) |
| PUT | `/users/:id` | 🔒 user, org, admin | Update profile / admin suspends (`{ status: "suspended" }`) |
| DELETE | `/users/:id` | 🔒 user, org, admin | Delete a user (users can only delete their own account) |
| GET | `/organizations` | everyone | All organizations |
| GET | `/organizations/:id` | everyone | One organization |
| POST | `/organizations` | everyone | Apply as an organization (starts `pending`) |
| PUT | `/organizations/:id` | 🔒 org, admin | Update organization settings |
| PUT | `/organizations/:id/status` | 🔒 admin | `{ status: "approved" \| "rejected" \| "suspended" }` |
| DELETE | `/organizations/:id` | 🔒 admin | Delete |
| GET | `/events` | everyone | All events. Filters: `?orgId=` `?hostUserId=` `?category=` `?status=` |
| GET | `/events/:id` | everyone | One event |
| POST | `/events` | 🔒 user, org, admin | Create (a `user` becomes the host: `hostUserId`) |
| PUT | `/events/:id` | 🔒 user, org, admin | Edit |
| DELETE | `/events/:id` | 🔒 user, org, admin | Delete |
| POST | `/tickets` | 🔒 user | Book: `{ eventId, tierId, qty, payment, name, email, phone }` |
| GET | `/tickets/user/:userId` | 🔒 user, admin | "Going To" list |
| GET | `/tickets/event/:eventId` | 🔒 user, org, admin | Sales of one event |
| GET | `/tickets/:id` | 🔒 user, org, admin | One ticket |
| PUT | `/tickets/:id/cancel` | 🔒 user, org, admin | Cancel, spots go back to the tier |
| PUT | `/tickets/:id` | 🔒 user, org, admin | Door check-in: `{ checkedIn, checkedInAt }` |
| GET | `/tickets` | 🔒 admin | All bookings |
| DELETE | `/tickets/:id` | 🔒 admin | Delete |
| GET | `/reviews` | everyone | All reviews. Filter: `?eventId=` |
| GET | `/reviews/:id` | everyone | One review |
| POST | `/reviews` | 🔒 user | `{ eventId, authorName, rating, tags, text }` (one per event) |
| PUT | `/reviews/:id/reply` | 🔒 user, org | Host answers: `{ text }` |
| DELETE | `/reviews/:id` | 🔒 admin | Delete |
| GET | `/payouts` | 🔒 org, admin | Filter: `?orgId=` |
| POST | `/payouts` | 🔒 org | `{ orgId, eventIds, gross }` (5% platform fee taken) |
| PUT | `/payouts/:id` | 🔒 admin | `{ status: "paid" }` (new payouts start as `processing`) |
| GET | `/settings` | everyone | Site settings (fees, announcement) |
| PUT | `/settings` | 🔒 admin | Update |

## Same rules as the front end
- Booking fee = `serviceFeePerTicket × qty` (2 TND by default, 0 for free tiers), total = `price × qty + fee` — same as `bookTickets()` in `App.jsx`.
- Max 10 tickets per booking, and never more than the tickets left in the tier.
- Payout fee = `gross × platformFeeRate` (5%).
- A suspended account cannot sign in.

## Connected to the frontend
`src/api.js` (axios, like the course) does every call. `src/App.jsx` loads the lists from the API when the backend is running and sends each change (booking, review, event, admin action...) with `send()`.
If the backend is not running, the frontend uses the demo data of `Data.js` like before.
- The frontend's own ids are kept (`evt-...`, `YW-1234`), so the links stay the same.
- The schemas use `{ strict: false }` so the extra fields the pages save (`twoStep`, `salesOpen`, `checkedIn`...) are not lost.
- Photos uploaded in the pages are sent as text, so `express.json` accepts up to 10 MB.
- With the backend, new organizations are approved by the admin (`/admin/organizations`), not by the demo timer.
- "Forgot password" still only works with the demo data (the backend has no reset route).

## Notes for the team
- Like the course code, passwords are compared in plain text (`password` field). The AI seed (`ai/scripts/seed_atlas.py`) writes `passwordHash` instead, so seeded users can't sign in through this backend until we agree on one way.
- MongoDB returns `_id`; `api.js` turns it into `id` for the pages.
