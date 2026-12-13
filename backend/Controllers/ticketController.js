const Ticket = require("../Models/Ticket");
const Event = require("../Models/Event");
const Setting = require("../Models/Setting");

// Admin: every booking
const getTickets = async (request, response) => {
  try {
    const tickets = await Ticket.find().sort({ date: -1 });
    if (tickets && tickets.length > 0) {
      response.status(200).json({ tickets: tickets });
    } else {
      response.status(404).json({ msg: "No tickets found" });
    }
  } catch (error) {
    console.error(error);
    response.status(500).json({ msg: "Error on getting tickets" });
  }
};

// "Going To": the bookings of one user
const getUserTickets = async (req, res) => {
  const userId = req.params.userId;
  try {
    const tickets = await Ticket.find({ userId: userId }).sort({ date: -1 });
    if (tickets && tickets.length > 0) {
      res.status(200).json({ tickets: tickets });
    } else {
      res.status(404).json({ msg: "No tickets found for this user" });
    }
  } catch (error) {
    res.status(500).json({ msg: "Error on getting the user's tickets" });
  }
};

// Organizer dashboard: the sales of one event
const getEventTickets = async (req, res) => {
  const eventId = req.params.eventId;
  try {
    const tickets = await Ticket.find({ eventId: eventId }).sort({ date: -1 });
    if (tickets && tickets.length > 0) {
      res.status(200).json({ tickets: tickets });
    } else {
      res.status(404).json({ msg: "No tickets found for this event" });
    }
  } catch (error) {
    res.status(500).json({ msg: "Error on getting the event's tickets" });
  }
};

const getOneTicket = async (req, res) => {
  const id = req.params.id;
  try {
    const foundTicket = await Ticket.findById(id);
    if (foundTicket) {
      res.status(200).json({ ticket: foundTicket });
    } else {
      res.status(404).json({ msg: "No ticket found with the given ID" });
    }
  } catch (error) {
    res.status(500).json({ msg: "Error on retrieving the ticket" });
  }
};

// Book tickets. Body: { eventId, tierId, qty, payment, name, email, phone }
// Same rules as bookTickets() in the frontend's App.jsx.
const postTicket = async (request, response) => {
  const booking = request.body;
  try {
    const foundEvent = await Event.findById(booking.eventId);
    if (!foundEvent) {
      return response
        .status(404)
        .json({ msg: "No event found with the given ID" });
    }
    const tier = foundEvent.tiers.find((elt) => elt.id == booking.tierId);
    if (!tier) {
      return response.status(404).json({ msg: "No ticket tier found" });
    }
    const settings = await Setting.findById("site");
    const serviceFee = settings ? settings.serviceFeePerTicket : 2;
    const maxTickets = settings ? settings.maxTicketsPerBooking : 10;
    const qty = Number(booking.qty);
    if (!qty || qty < 1 || qty > maxTickets) {
      return response
        .status(400)
        .json({ msg: `You can book between 1 and ${maxTickets} tickets` });
    }
    if (tier.sold + qty > tier.quantity) {
      return response.status(400).json({ msg: "Not enough tickets left" });
    }
    const fee = tier.price > 0 ? serviceFee * qty : 0;
    const newTicket = new Ticket({
      ...(booking._id ? { _id: booking._id } : {}),
      userId: request.user.id,
      eventId: foundEvent._id,
      tierId: tier.id,
      qty: qty,
      price: tier.price,
      fee: fee,
      total: tier.price * qty + fee,
      payment: booking.payment,
      name: booking.name,
      email: booking.email,
      phone: booking.phone,
      status: "confirmed",
    });
    await newTicket.save();
    tier.sold = tier.sold + qty;
    await foundEvent.save();
    response
      .status(200)
      .json({ ticket: newTicket, msg: "Booking confirmed" });
  } catch (error) {
    console.error(error);
    response.status(500).json({ msg: "Error on booking tickets" });
  }
};

// Cancel a booking and give the spots back
const cancelTicket = async (req, res) => {
  const id = req.params.id;
  try {
    const foundTicket = await Ticket.findById(id);
    if (!foundTicket) {
      return res.status(404).json({ msg: "No ticket found with the given ID" });
    }
    if (foundTicket.status === "cancelled") {
      return res.status(400).json({ msg: "Ticket already cancelled" });
    }
    foundTicket.status = "cancelled";
    await foundTicket.save();
    const foundEvent = await Event.findById(foundTicket.eventId);
    if (foundEvent) {
      const tier = foundEvent.tiers.find((elt) => elt.id == foundTicket.tierId);
      if (tier) {
        tier.sold = Math.max(0, tier.sold - foundTicket.qty);
        await foundEvent.save();
      }
    }
    res.status(200).json({ ticket: foundTicket, msg: "Booking cancelled" });
  } catch (error) {
    res.status(500).json({ msg: "error on cancelling ticket" });
  }
};

// Door check-in. Body: { checkedIn, checkedInAt }
const putTicket = async (req, res) => {
  const id = req.params.id;
  const ticket = req.body;
  try {
    await Ticket.findByIdAndUpdate(id, ticket);
    res.status(200).json({ msg: "update success" });
  } catch (error) {
    res.status(500).json({ msg: "error on updating ticket" });
  }
};

const deleteTicket = async (req, res) => {
  const id = req.params.id;
  try {
    await Ticket.findByIdAndDelete(id);
    res.status(200).json({ msg: "delete done" });
  } catch (error) {
    res.status(500).json({ msg: "error on deleting ticket" });
  }
};

module.exports = {
  getTickets,
  getUserTickets,
  getEventTickets,
  getOneTicket,
  postTicket,
  cancelTicket,
  putTicket,
  deleteTicket,
};
