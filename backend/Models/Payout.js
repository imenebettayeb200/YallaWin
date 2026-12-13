var mongoose = require("mongoose");
const Schema = mongoose.Schema;

// Same fields as "payouts" in src/Data.js.
const payoutSchema = new Schema({
  _id: {
    type: String,
    default: () => "pay-" + new mongoose.Types.ObjectId(),
  },
  orgId: {
    type: String,
    required: true,
  },
  eventIds: {
    type: [String],
    default: [],
  },
  gross: {
    type: Number,
    required: true,
  },
  fee: {
    type: Number,
    default: 0,
  },
  net: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    default: "pending",
  },
  date: {
    type: Date,
    default: Date.now,
  },
},
{ strict: false }, // also keep the extra fields the frontend sends
);

const Payout = mongoose.model("Payout", payoutSchema);
module.exports = Payout;
