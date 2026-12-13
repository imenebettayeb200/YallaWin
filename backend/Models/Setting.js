var mongoose = require("mongoose");
const Schema = mongoose.Schema;

// One document only, with _id "site": the admin's site settings (siteSettings in src/Data.js).
const settingSchema = new Schema({
  _id: {
    type: String,
    default: "site",
  },
  appName: {
    type: String,
    default: "YallaWin",
  },
  announcementOn: {
    type: Boolean,
    default: false,
  },
  announcement: {
    type: String,
    default: "",
  },
  serviceFeePerTicket: {
    type: Number,
    default: 2,
  },
  platformFeeRate: {
    type: Number,
    default: 0.05,
  },
  maxTicketsPerBooking: {
    type: Number,
    default: 10,
  },
},
{ strict: false }, // also keep the extra fields the frontend sends
);

const Setting = mongoose.model("Setting", settingSchema);
module.exports = Setting;
