var mongoose = require("mongoose");
const Schema = mongoose.Schema;

// Same fields as the "users" list in the frontend (src/Data.js).
// _id is a text id like "usr-sarra", the same style as Data.js and the AI database.
const userSchema = new Schema({
  _id: {
    type: String,
    default: () => "usr-" + new mongoose.Types.ObjectId(),
  },
  role: {
    type: String,
    enum: ["user", "org", "admin"],
    default: "user",
  },
  firstName: {
    type: String,
    required: true,
  },
  lastName: {
    type: String,
    required: false,
  },
  email: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  username: {
    type: String,
    required: false,
  },
  birthDate: {
    type: String,
    required: false,
  },
  city: {
    type: String,
    required: false,
  },
  bio: {
    type: String,
    required: false,
  },
  photo: {
    type: String,
    default: "",
  },
  phone: {
    type: String,
    default: "",
  },
  phoneVerified: {
    type: Boolean,
    default: false,
  },
  interests: {
    type: [String],
    default: [],
  },
  likes: {
    type: [String],
    default: [],
  },
  orgId: {
    type: String,
    default: null,
  },
  status: {
    type: String,
    default: "active",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
},
{ strict: false }, // also keep the extra fields the frontend sends
);

const User = mongoose.model("User", userSchema);
module.exports = User;
