var mongoose = require("mongoose");
const Schema = mongoose.Schema;

// One ticket tier inside an event (General admission, VIP...)
const tierSchema = new Schema(
  {
    id: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: false,
    },
    price: {
      type: Number,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    sold: {
      type: Number,
      default: 0,
    },
  },
  { _id: false, strict: false },
);

// Same fields as the "events" list in the frontend (src/Data.js).
// orgId is set for an organization's event, hostUserId for an event hosted by a user.
const eventSchema = new Schema({
  _id: {
    type: String,
    default: () => "evt-" + new mongoose.Types.ObjectId(),
  },
  orgId: {
    type: String,
    default: null,
  },
  hostUserId: {
    type: String,
    default: null,
  },
  featured: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: false,
  },
  image: {
    type: String,
    default: "",
  },
  imageFocus: {
    type: Number,
    default: 50,
  },
  date: {
    type: Date,
    required: false,
  },
  startTime: {
    type: String,
    required: false,
  },
  endTime: {
    type: String,
    required: false,
  },
  startsAt: {
    type: Date,
    required: false,
  },
  endsAt: {
    type: Date,
    required: false,
  },
  venue: {
    type: String,
    required: false,
  },
  address: {
    type: String,
    required: false,
  },
  lineup: {
    type: [String],
    default: [],
  },
  tiers: {
    type: [tierSchema],
    default: [],
  },
  status: {
    type: String,
    default: "published",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
},
{ strict: false }, // also keep the extra fields the frontend sends
);

const Event = mongoose.model("Event", eventSchema);
module.exports = Event;
