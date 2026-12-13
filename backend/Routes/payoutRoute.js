const express = require("express");
const payoutRoute = express.Router();
const {
  getPayouts,
  postPayout,
  putPayout,
} = require("../Controllers/payoutController");
const isAuth = require("../Middleware/isAuth");
const isAutho = require("../Middleware/isAutho");

payoutRoute.get("/payouts", isAuth, isAutho(["org", "admin"]), getPayouts);
payoutRoute.post("/payouts", isAuth, isAutho(["org"]), postPayout);
payoutRoute.put("/payouts/:id", isAuth, isAutho(["admin"]), putPayout);
module.exports = payoutRoute;
