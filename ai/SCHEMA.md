# YallaWin MongoDB schema

Database name: `yallawin` (set by `MONGODB_DB`). There are 9 collections. The first 6 copy the lists in the front end's `src/Data.js` one for one, so the React app and the database use the same field names. The rules MongoDB checks on every write are in `yallawin_ai/schema.py`, and the seed data in `seed/` passes them.

## Conventions (the same everywhere)

| Rule | Example | Why |
| --- | --- | --- |
| `_id` is a **string** with a prefix, not an ObjectId | `"usr-sarra"`, `"evt-fabrika13"`, `"YW-4807"` | Same ids as Data.js, so the front end and every reference keep working |
| New documents: `<prefix>-<ObjectId hex>` | `"evt-6759c0f2a1b2c3d4e5f60718"` | Unique, sortable, and the same style. Use `db.new_id("evt")` |
| References are the other document's `_id` | `tickets.eventId = "evt-fabrika13"` | Simple to read and to `$lookup` |
| Day-only dates are a Date at **midnight UTC** | `"date": {"$date": "2026-12-15T00:00:00Z"}` | Sorting and range queries work; read the day with UTC getters |
| Moments are real Dates (UTC in the database) | `events.startsAt` = 20:00 Tunis = `19:00Z` | Tunisia is UTC+1 all year |
| Passwords are never stored, only `passwordHash` (bcrypt) | `"$2a$10$..."` | Verify with `bcrypt.checkpw` in Python or `bcrypt.compare` in Node |
| Money is a number in TND | `price: 45` | |
| Small lists that belong to one document are **embedded** | `events.tiers`, `reviews.reply`, `users.interests` | Read in one query |
| Lists that grow without limit get **their own collection** | `tickets`, `reviews`, `interactions` | A document must stay under 16 MB |

## Collections

### users
Attendees, organization accounts and admins.

| Field | Type | Notes |
| --- | --- | --- |
| `_id` | string | `usr-...` |
| `role` | `"user"` \| `"org"` \| `"admin"` | |
| `firstName`, `lastName` | string | |
| `email` | string | lowercase, **unique index** |
| `passwordHash` | string | bcrypt |
| `phone`, `phoneVerified` | string, bool | |
| `interests` | string[] | categories picked at sign-up (AI signal) |
| `likes` | string[] | saved event `_id`s (AI signal) |
| `orgId` | string \| null | for `role: "org"` |
| `status` | `"active"` \| `"suspended"` \| `"deleted"` | |
| `createdAt` | Date | |

### organizations
| Field | Type | Notes |
| --- | --- | --- |
| `_id` | string | `org-...` |
| `organizationId` | string | the public sign-in id `ORG-FOLLAMOUR-2041`, unique |
| `name`, `ownerId` | string | `ownerId` = a `users._id` |
| `status` | `"pending"` \| `"approved"` \| `"rejected"` \| `"suspended"` | |
| `verified` | bool | badge |
| `type`, `city`, `website`, `bio`, `contactEmail` | string | |
| `eventTypes` | string[] | |
| `bank` | object | `{ holder, name }` |
| `documents` | object | `{ rne, adminId, venuePermit, logo }`, each `{ name, size }` |
| `reviewDueAt`, `createdAt` | Date \| null, Date | |

### events
| Field | Type | Notes |
| --- | --- | --- |
| `_id` | string | `evt-...` |
| `orgId` / `hostUserId` | string \| null | exactly one is set |
| `title`, `category`, `description`, `image` | string | `image` = URL or `""` |
| `date` | Date | the day (midnight UTC) |
| `startTime`, `endTime` | string | `"20:00"`, kept for the front end |
| `startsAt`, `endsAt` | Date | real moments; `endsAt` is the next day when the party ends after midnight |
| `venue`, `address` | string | |
| `lineup` | string[] | artists or speakers |
| `tiers` | array | `{ id, name, description, price, quantity, sold }` |
| `status` | string | `"published"`, `"draft"`, ... |
| `createdAt` | Date | |

Index: `{ status: 1, startsAt: 1 }` (the "upcoming events" query).

### tickets
One document = one booking of `qty` tickets of one tier. Same name as in Data.js.

| Field | Type | Notes |
| --- | --- | --- |
| `_id` | string | `YW-4807` (booking number), or `S-...` for sales history with `userId: null` |
| `userId` | string \| null | |
| `eventId`, `tierId` | string | |
| `qty`, `price`, `fee`, `total` | number | |
| `payment` | string | `card`, `d17`, ... |
| `name`, `email`, `phone` | string | buyer details at checkout |
| `status` | string | `confirmed`, `cancelled`, ... |
| `date` | Date | booking day |

### reviews
| Field | Type | Notes |
| --- | --- | --- |
| `_id` | string | `rev-...` |
| `eventId` | string | |
| `userId` | string \| null | null for imported reviews |
| `authorName` | string | |
| `rating` | number 1 to 5 | |
| `tags` | string[] | `"Great music"`, ... |
| `text` | string | |
| `reply` | object \| null | `{ text, date }` from the host |
| `date` | Date | |

### payouts
`_id`, `orgId`, `eventIds` (string[]), `gross`, `fee`, `net`, `status`, `date`.

### settings
One document, `_id: "site"`: `appName`, `categories`, `platformFeeRate`, `serviceFeePerTicket`, `maxTicketsPerBooking`, plus the admin's site settings.

### interactions (new, for the AI)
What people do in the app that is not a booking. The backend writes one with `db.add_interaction(...)`.

| Field | Type | Notes |
| --- | --- | --- |
| `_id` | string | `int-...` |
| `userId` | string | |
| `eventId` | string \| null | null for a search |
| `type` | `"view"` \| `"click"` \| `"like"` \| `"unlike"` \| `"search"` \| `"book"` | |
| `query` | string \| null | the search text |
| `source` | string | `"app"`, or `"seed"` for demo rows |
| `createdAt` | Date | |

### eventEmbeddings (new, written by the AI only)
| Field | Type | Notes |
| --- | --- | --- |
| `_id` | string | the event's `_id` |
| `model` | string | `"lite-hash-256"` today |
| `vector` | number[] | normalized |
| `dimensions` | number | |
| `textHash` | string | when the event's text changes, the vector is recomputed |
| `updatedAt` | Date | |

Later, with many events, you can add an Atlas Vector Search index on `vector` and let Atlas find similar events.

## Who writes what

| Collection | Written by | Read by the AI |
| --- | --- | --- |
| users, organizations, events, tickets, reviews, payouts, settings | backend (your friends) | yes, read-only |
| interactions | backend, when the app reports a view, click, like or search | yes |
| eventEmbeddings | AI module only | yes |
