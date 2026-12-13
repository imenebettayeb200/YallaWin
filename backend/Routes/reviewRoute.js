const express = require("express");
const reviewRoute = express.Router();
const {
  getReviews,
  getOneReview,
  postReview,
  replyReview,
  deleteReview,
} = require("../Controllers/reviewController");
const isAuth = require("../Middleware/isAuth");
const isAutho = require("../Middleware/isAutho");

reviewRoute.get("/reviews", getReviews);
reviewRoute.get("/reviews/:id", getOneReview);
reviewRoute.post("/reviews", isAuth, isAutho(["user"]), postReview);
reviewRoute.put("/reviews/:id/reply", isAuth, isAutho(["user", "org"]), replyReview);
reviewRoute.delete("/reviews/:id", isAuth, isAutho(["admin"]), deleteReview);
module.exports = reviewRoute;
