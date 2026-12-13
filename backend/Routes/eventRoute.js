const express = require("express");
const eventRoute = express.Router();
const {
  getEvents,
  getOneEvent,
  postEvent,
  putEvent,
  deleteEvent,
} = require("../Controllers/eventController");
const isAuth = require("../Middleware/isAuth");
const isAutho = require("../Middleware/isAutho");

eventRoute.get("/events", getEvents);
eventRoute.get("/events/:id", getOneEvent);
eventRoute.post("/events", isAuth, isAutho(["user", "org", "admin"]), postEvent);
eventRoute.put("/events/:id", isAuth, isAutho(["user", "org", "admin"]), putEvent);
eventRoute.delete("/events/:id", isAuth, isAutho(["user", "org", "admin"]), deleteEvent);
module.exports = eventRoute;
