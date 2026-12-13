var mongoose = require("mongoose");
const Schema = mongoose.Schema;

// One booking = qty tickets of one tier. Same fields as "tickets" in src/Data.js.
// _id is the booking number shown on the ticket, like "YW-480712".
const ticketSchema = new Schema({
  _id: {
    type: String,
    default: () => "YW-" + (100000 + Math.floor(Math.random() * 900000)),
  },
  userId: {
    type: String,
    default: null,
  },
  eventId: {
    type: String,
    required: true,
  },
  tierId: {
    type: String,
    required: true,
  },
  qty: {
    type: Number,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  fee: {
    type: Number,
    default: 0,
  },
  total: {
    type: Number,
    required: true,
  },
  payment: {
    type: String,
    required: false,
  },
  name: {
    type: String,
    required: false,
  },
  email: {
    type: String,
    required: false,
  },
  phone: {
    type: String,
    required: false,
  },
  status: {
    type: String,
    default: "confirmed",
  },
  checkedIn: {
    type: Boolean,
    default: false,
  },
  checkedInAt: {
    type: String,
    default: null,
  },
  date: {
    type: Date,
    default: Date.now,
  },
},
{ strict: false }, // also keep the extra fields the frontend sends
);

const Ticket = mongoose.model("Ticket", ticketSchema);
module.exports = Ticket;
