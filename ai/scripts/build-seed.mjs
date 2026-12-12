/*
 * build-seed.mjs: turns the front end's src/Data.js into MongoDB seed files.
 *
 *   node scripts/build-seed.mjs "<path to YallaWin>/src/Data.js"
 *
 * Writes one file per collection in ./seed, in MongoDB Extended JSON
 * (mongoimport-ready, --jsonArray). Run it again whenever Data.js changes:
 * Data.js stays the single source of the demo data.
 *
 * Rules (also written in SCHEMA.md):
 *  - "id" becomes "_id" and keeps its value ("usr-sarra", "evt-fabrika13"...),
 *    so every reference (userId, eventId, orgId...) keeps working unchanged.
 *  - "password" is replaced by "passwordHash" (bcrypt). Plain passwords never go in the database.
 *  - Every "YYYY-MM-DD" string becomes a Date at midnight UTC ({"$date": "...T00:00:00Z"}).
 *  - Events also get startsAt / endsAt (Tunisia time, UTC+1).
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import { EJSON } from "bson";

const here = path.dirname(fileURLToPath(import.meta.url));
const seedDir = path.join(here, "..", "seed");
const dataPath = process.argv[2];

if (!dataPath || !fs.existsSync(dataPath)) {
  console.error('Usage: node scripts/build-seed.mjs "<path to YallaWin>/src/Data.js"');
  process.exit(1);
}

// Data.js is an ES module; copy it with a .mjs name so Node can import it anywhere.
const tmpFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "yw-")), "Data.mjs");
fs.copyFileSync(dataPath, tmpFile);
const Data = await import(pathToFileURL(tmpFile).href);

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const TUNIS = "+01:00";

function toDates(value) {
  if (Array.isArray(value)) return value.map(toDates);
  if (value && typeof value === "object") {
    const out = {};
    for (const [key, v] of Object.entries(value)) out[key] = toDates(v);
    return out;
  }
  if (typeof value === "string" && DAY.test(value)) return new Date(value + "T00:00:00Z") // date-only = midnight UTC (MongoDB convention);
  return value;
}

function withId(row) {
  const { id, ...rest } = row;
  return { _id: id, ...rest };
}

function eventTimes(event) {
  if (!event.date || !event.startTime) return {};
  const startsAt = new Date(event.date + "T" + event.startTime + ":00" + TUNIS);
  let endsAt = null;
  if (event.endTime) {
    endsAt = new Date(event.date + "T" + event.endTime + ":00" + TUNIS);
    if (endsAt <= startsAt) endsAt = new Date(endsAt.getTime() + 24 * 60 * 60 * 1000); // ends after midnight
  }
  return { startsAt, endsAt };
}

const users = Data.users.map((user) => {
  const { password, ...rest } = user;
  return toDates({
    ...withId(rest),
    passwordHash: password ? bcrypt.hashSync(password, 10) : null,
    status: user.status || "active",
  });
});

const organizations = Data.organizations.map((org) => toDates(withId(org)));

const events = Data.events.map((event) => ({ ...toDates(withId(event)), ...eventTimes(event) }));

const tickets = Data.tickets.map((ticket) => toDates(withId(ticket)));

const reviews = Data.reviews.map((review) => toDates(withId(review)));

const payouts = (Data.payouts || []).map((payout) => toDates(withId(payout)));

// One document with the site-wide settings the admin can change (and the AI needs: categories).
const settings = [
  toDates({
    _id: "site",
    appName: Data.appName,
    categories: Data.categories,
    platformFeeRate: Data.platformFeeRate,
    serviceFeePerTicket: Data.serviceFeePerTicket,
    maxTicketsPerBooking: Data.maxTicketsPerBooking,
    ...(Data.siteSettings || {}),
  }),
];

// Demo interactions so the AI has some "views" to learn from:
// each real booking is preceded by a view of the event page one day before.
const interactions = [];
for (const ticket of Data.tickets) {
  if (!ticket.userId || ticket.status === "cancelled") continue;
  const bookedAt = new Date(ticket.date + "T12:00:00" + TUNIS);
  interactions.push({
    _id: "int-" + ticket.id + "-view",
    userId: ticket.userId,
    eventId: ticket.eventId,
    type: "view",
    source: "seed",
    createdAt: new Date(bookedAt.getTime() - 24 * 60 * 60 * 1000),
  });
}

const collections = { users, organizations, events, tickets, reviews, payouts, settings, interactions };

fs.mkdirSync(seedDir, { recursive: true });
for (const [name, rows] of Object.entries(collections)) {
  const text = EJSON.stringify(rows, null, 2, { relaxed: true });
  fs.writeFileSync(path.join(seedDir, name + ".json"), text + "\n");
  console.log(name.padEnd(14), rows.length, "documents");
}
fs.writeFileSync(
  path.join(seedDir, "_built.json"),
  JSON.stringify({ builtAt: new Date().toISOString(), from: path.basename(dataPath) }, null, 2) + "\n"
);
console.log("Seed written to", seedDir);
