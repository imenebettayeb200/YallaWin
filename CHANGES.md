# YallaWin — update guide (search · ticket QR · real photos · cover editor)

This zip only holds the **files that changed**, in the same folders as the project.
Copy them over your project (same paths), then:

```bash
npm install        # adds the new library "qrcode-generator" (real QR codes)
npm run dev
```

`npm run build` passes with no errors.

> The demo data saved in your browser keeps working: old events automatically get
> their new photo the first time the app loads (see `withPhotos` in `App.jsx`).

---

## 1. Files to copy

### New files (3)
| File | What it is |
|---|---|
| `src/components/layout/NavSearch.jsx` | The working search box of the top bar, with live results |
| `src/components/home/SearchSummary.jsx` | "3 results for “jazz”" + *Clear search* above the grid |
| `src/components/booking/QrModal.jsx` | Full-screen QR code to scan at the entrance |

### Changed files (25)
| File | What changed |
|---|---|
| `package.json` / `package-lock.json` | + `qrcode-generator` |
| `src/Data.js` | Real photo for every event (`image` + `imageFocus`), `unsplash()` / `pexels()` helpers, `photoLibrary` (suggested photos by category), `searchResultsLimit` |
| `src/utils.js` | `coverStyle` (photo + fallback cover underneath + focus), `imageFocus`, `normalizeText`, `matchesSearch`, `searchScore`, `ticketQrValue`, `loadImageUrl` (checks a pasted link); uploads resized to 1400 px |
| `src/App.jsx` | `withPhotos()` gives photos to events saved before the update; `saveEvent` keeps `image` + `imageFocus` |
| `src/components/layout/Navbar.jsx` | Uses `NavSearch` on every page (prop `events`) |
| `src/pages/Home.jsx` | Search with `matchesSearch`, reads `/?q=...`, mobile search box, results summary |
| `src/pages/Checkout.jsx`, `EventDetails.jsx`, `GoingTo.jsx`, `HostEvent.jsx`, `MyEvents.jsx`, `Profile.jsx`, `BookingConfirmed.jsx` | Pass `events` to the Navbar so the search works everywhere (BookingConfirmed also: glow + QR hint) |
| `src/components/common/QrCode.jsx` | **Real scannable QR code** (was a fake drawing) |
| `src/components/booking/TicketCard.jsx` | New Figma ticket: white QR tile, italic serif title, tier chip, click → full-screen QR |
| `src/components/going/NextUpCard.jsx` | Figma "Next up" layout: photo, serif title, compact ticket, buttons |
| `src/components/going/BookingRow.jsx` | Photo, category tag, countdown, serif title |
| `src/components/common/EventThumb.jsx` | Falls back to the drawn cover if a photo can't load; uses `imageFocus` |
| `src/components/create-event/CoverUpload.jsx` | **Cover photo editor** (see §4) |
| `src/components/create-event/BasicsSection.jsx` | Passes `focus`, `category`, `onFocusChange` to CoverUpload |
| `src/components/create-event/EventForm.jsx` | New events start with `imageFocus: 50` |
| `src/styles/global.css` | Search dropdown + cover editor styles (end of file) |
| `src/styles/pages.css` | New ticket, QR popup, Next up, booking rows, search summary |
| `COMPONENTS_GUIDE.md` | Updated for every new/changed component |

---

## 2. Search bar
- Works on **every attendee page** (Home, Going To, My Events, event page, checkout, ticket, profile).
- Type → a list shows the 5 best **upcoming** events (photo, date, city, price).
- `↑` `↓` choose, `Enter` opens the event, `Enter` with nothing chosen → `/?q=text`
  (home page, scrolled to *All events*, with "N results for …" and *Clear search*). `Esc` closes.
- Press **`/`** anywhere to jump into the search box.
- Search ignores accents and capitals, and looks in the title, category, venue, address,
  description and lineup ("gammarth", "techno", "amine", "follamour" all work).
- On phones the top search is hidden, so the home page has its own search box above the filters.

## 3. Ticket & QR code (Figma style)
- Dark glass ticket: **white rounded QR tile** on the left, `YOUR TICKET` + tier,
  `#YW-4807 · 2 guests`, title in *Instrument Serif italic*, date and venue with icons.
- The QR code is **real** — it scans as `YALLAWIN:YW-4807:evt-fabrika13:2`
  (ticket number, event, guests). Tap it → full-screen code for the door.
- Cancelled tickets: greyed code with "CANCELLED".
- Going To: the *Next up* card follows the Figma layout (photo · serif title · ticket · buttons),
  and the list rows show photo, category, countdown and a serif title.

## 4. Event photos
- Every demo event now has a real photo (Unsplash / Pexels, free licences, loaded by link at 1600 px).
- If a link can't load (no internet), the colourful drawn cover shows underneath — nothing looks broken.
- To change a photo in the data: edit `image` in `Data.js` — any `https://` image link works,
  or `unsplash("1578736641330-3155e606cd40")` / `pexels("1708936")`.

## 5. Editing the photo when creating / editing an event
In *Create event* (organizations) and *Host your own event* (users), the **Cover photo** block lets you:
1. **Upload** (click or drag a JPG / PNG / WebP, max 10 MB),
2. **Pick a suggested photo** for the chosen category (`photoLibrary` in `Data.js`),
3. **Paste an image link** → *Use link* (the app checks it really is an image, at least 400 px wide),
4. Once there is a photo: **Change**, **Remove**, or drag a new photo on it,
5. **Photo position** slider: choose which part of the photo stays visible (top / centre / bottom).
   It is saved as `imageFocus` and used by every card, the event page and the live preview.

## 6. Rules respected (Agent.md)
Only `useState` / `useEffect` (no `useRef`, no custom hooks) · every effect that adds a listener
or timer removes it in its cleanup · one component per file · new data in `Data.js` ·
CSS variables, no inline colours except data-driven ones · `COMPONENTS_GUIDE.md` updated.

---

# Update 2 — date strip + admin role (green dashboard)

## Sort by date (home page)
A Pathé-style strip above *All events*: **All dates · ‹ · Today · Tomorrow · MON 30 NOV · TUE 01 DEC … · › · Calendar**.
- Click a day → only that day's events (the title becomes "Events on Wednesday, 2 December"); click it again → all dates.
- Days with no event are dimmed; days with events show a small count.
- Arrows scroll the strip; **Calendar** opens a date picker for any later date.
- Works together with the search, categories, Free, City and Sort.

## Admin role
Sign in on the normal page with **admin@yallawin.tn / Admin2026** (or the *Admin* demo button) → `/admin`.
The admin dashboard has its own **green "Control room" theme** (`src/styles/admin.css`), separate from the blue organization dashboard.

| Page | What the admin can do |
|---|---|
| Control room | Whole-platform numbers (sales, YallaWin earnings, members, organizations), ticket sales chart, "Needs your attention" queue, revenue by category, activity log |
| Users | Every member with role/status; click a row for all their details; suspend / reactivate / delete |
| Organizations | Full profile + documents; approve & verify, reject, give/remove badge, suspend, reactivate |
| Events | Every event of every host; ★ pin to home Top picks, hide/publish, open, delete |
| Bookings | Every ticket; search by #, name, email, event; refund before the event |
| Reviews | Moderation; filter 1–2 stars / no reply; remove |
| Payouts | Requests from organizers; mark as paid |
| Site settings | Home page announcement (on/off + text), fees used at checkout and in payouts, admin profile, password, reset demo data |

Suspended accounts and suspended/rejected organizations can't sign in. New demo data: the admin, 2 attendees (one suspended), a pending organization (Medina Beats Collective) and a payout to pay.

Old browser data keeps working: the new accounts are added automatically when the app loads.

---

# Update 3 — organizer screens + user profile (from the Figma)

**Organizer (sign in as Foll'Amour)**
- **Click an event** → `/org/events/:id`: hero with photo and serif title, Edit event / Share / Public page,
  Tickets sold · Revenue · Starts in · Checked in, **Performance** (page views, conversion, saved, shares, tickets per booking,
  cancellations), tickets sold per day, payment methods, **attendees** (search + Export list as CSV),
  **Event day** with *Scan tickets* (type `YW-4807` or the QR text — real check-in, refuses double scans),
  **Ticket sales** switch (pauses booking on the public page), **Quick actions**: message attendees, duplicate, cancel (refunds everyone).
- **Edit event** → `/org/events/:id/edit`. Drafts open as **"Finish your draft"**.
- **Events › Drafts** → cards with "Ready to publish" %, checklist, *Continue drafting*, and *Start a new event*.
- **Events › Past** → cards with attendance, revenue, rating and **Report** → `/org/events/:id/report`:
  numbers, performance, sales per day, payment methods, **On the night** (arrivals per hour), **payout**, **reviews**, *Export report* (print / PDF), *Run it again*.
- **Settings → "Organization profile"**: left menu, Logo & cover (upload), details (OrganizationID read-only, type, about, website, Instagram, event types),
  contact & location (verified badges, default venue capacity → pre-fills new events), verification (documents, legal name, hidden tax ID),
  payouts (bank, hidden RIB with *Change*, schedule), security (password + **two-step switch**), **Deactivate organization**. Discard / Save changes.

**Attendee (sign in as Sarra)** — **"Your profile"**: photo upload, personal info (username, date of birth, city, bio),
contact details (verified badges, verify phone), interests, payouts (identity verified, holder, bank, RIB, schedule),
security (password + two-step), **Delete account**. Discard / Save changes.

Page views and shares are simulated for the demo (a real app would count them on the server); everything else comes from the data.
