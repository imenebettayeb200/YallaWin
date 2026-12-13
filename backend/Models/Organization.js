var mongoose = require("mongoose");
const Schema = mongoose.Schema;

// Same fields as the "organizations" list in the frontend (src/Data.js).
const organizationSchema = new Schema({
  _id: {
    type: String,
    default: () => "org-" + new mongoose.Types.ObjectId(),
  },
  organizationId: {
    type: String,
    default: null,
  },
  name: {
    type: String,
    required: true,
  },
  ownerId: {
    type: String,
    required: false,
  },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected", "suspended"],
    default: "pending",
  },
  verified: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String,
    required: false,
  },
  city: {
    type: String,
    required: false,
  },
  website: {
    type: String,
    required: false,
  },
  instagram: {
    type: String,
    required: false,
  },
  bio: {
    type: String,
    required: false,
  },
  contactEmail: {
    type: String,
    required: false,
  },
  phone: {
    type: String,
    required: false,
  },
  address: {
    type: String,
    required: false,
  },
  postcode: {
    type: String,
    required: false,
  },
  logo: {
    type: String,
    default: "",
  },
  cover: {
    type: String,
    default: "",
  },
  eventTypes: {
    type: [String],
    default: [],
  },
  bank: {
    holder: String,
    name: String,
    rib: String,
  },
  payoutSchedule: {
    type: String,
    default: "event",
  },
  documents: {
    type: Object,
    default: {},
  },
  reviewDueAt: {
    type: Date,
    default: null,
  },
  approvedAt: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
},
{ strict: false }, // also keep the extra fields the frontend sends
);

const Organization = mongoose.model("Organization", organizationSchema);
module.exports = Organization;
