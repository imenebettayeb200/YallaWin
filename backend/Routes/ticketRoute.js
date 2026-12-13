const express = require("express");
const ticketRoute = express.Router();
const {
  getTickets,
  getUserTickets,
  getEventTickets,
  getOneTicket,
  postTicket,
  cancelTicket,
  putTicket,
  deleteTicket,
} = require("../Controllers/ticketController");
const isAuth = require("../Middleware/isAuth");
const isAutho = require("../Middleware/isAutho");

ticketRoute.get("/tickets", isAuth, isAutho(["admin"]), getTickets);
ticketRoute.get("/tickets/user/:userId", isAuth, isAutho(["user", "admin"]), getUserTickets);
ticketRoute.get("/tickets/event/:eventId", isAuth, isAutho(["user", "org", "admin"]), getEventTickets);
ticketRoute.get("/tickets/:id", isAuth, isAutho(["user", "org", "admin"]), getOneTicket);
ticketRoute.post("/tickets", isAuth, isAutho(["user"]), postTicket);
ticketRoute.put("/tickets/:id/cancel", isAuth, isAutho(["user", "org", "admin"]), cancelTicket);
ticketRoute.put("/tickets/:id", isAuth, isAutho(["user", "org", "admin"]), putTicket);
ticketRoute.delete("/tickets/:id", isAuth, isAutho(["admin"]), deleteTicket);
module.exports = ticketRoute;
