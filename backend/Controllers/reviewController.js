const Review = require("../Models/Review");

// All reviews. Optional filter: /api/reviews?eventId=evt-fabrika12
const getReviews = async (request, response) => {
  const filter = {};
  if (request.query.eventId) filter.eventId = request.query.eventId;
  try {
    const reviews = await Review.find(filter).sort({ date: -1 });
    if (reviews && reviews.length > 0) {
      response.status(200).json({ reviews: reviews });
    } else {
      response.status(404).json({ msg: "No reviews found" });
    }
  } catch (error) {
    console.error(error);
    response.status(500).json({ msg: "Error on getting reviews" });
  }
};

const getOneReview = async (req, res) => {
  const id = req.params.id;
  try {
    const foundReview = await Review.findById(id);
    if (foundReview) {
      res.status(200).json({ review: foundReview });
    } else {
      res.status(404).json({ msg: "No review found with the given ID" });
    }
  } catch (error) {
    res.status(500).json({ msg: "Error on retrieving the review" });
  }
};

// Body: { eventId, authorName, rating, tags, text }
const postReview = async (request, response) => {
  const review = request.body;
  try {
    const foundReview = await Review.findOne({
      eventId: review.eventId,
      userId: request.user.id,
    });
    if (foundReview) {
      response
        .status(400)
        .json({ msg: "You already reviewed this event" });
    } else {
      const newReview = new Review({
        ...review,
        userId: request.user.id,
        reply: null,
      });
      await newReview.save();
      response
        .status(200)
        .json({ review: newReview, msg: "Review successfully added" });
    }
  } catch (error) {
    console.error(error);
    response.status(500).json({ msg: "Error on adding review" });
  }
};

// The host answers a review. Body: { text }
const replyReview = async (req, res) => {
  const id = req.params.id;
  try {
    await Review.findByIdAndUpdate(id, {
      reply: { text: req.body.text, date: new Date() },
    });
    res.status(200).json({ msg: "reply saved" });
  } catch (error) {
    res.status(500).json({ msg: "error on replying to review" });
  }
};

const deleteReview = async (req, res) => {
  const id = req.params.id;
  try {
    await Review.findByIdAndDelete(id);
    res.status(200).json({ msg: "delete done" });
  } catch (error) {
    res.status(500).json({ msg: "error on deleting review" });
  }
};

module.exports = {
  getReviews,
  getOneReview,
  postReview,
  replyReview,
  deleteReview,
};
