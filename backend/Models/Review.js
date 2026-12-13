var mongoose = require("mongoose");
const Schema = mongoose.Schema;

// Same fields as "reviews" in src/Data.js. reply = the host's public answer.
const reviewSchema = new Schema({
  _id: {
    type: String,
    default: () => "rev-" + new mongoose.Types.ObjectId(),
  },
  eventId: {
    type: String,
    required: true,
  },
  userId: {
    type: String,
    default: null,
  },
  authorName: {
    type: String,
    required: true,
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: true,
  },
  tags: {
    type: [String],
    default: [],
  },
  text: {
    type: String,
    required: false,
  },
  reply: {
    type: Object,
    default: null,
  },
  date: {
    type: Date,
    default: Date.now,
  },
},
{ strict: false }, // also keep the extra fields the frontend sends
);

const Review = mongoose.model("Review", reviewSchema);
module.exports = Review;
