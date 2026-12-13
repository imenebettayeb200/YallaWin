const Event = require("../Models/Event");

// All events. Optional filters in the URL: /api/events?orgId=org-follamour&category=Music
const getEvents = async (request, response) => {
  const filter = {};
  if (request.query.orgId) filter.orgId = request.query.orgId;
  if (request.query.hostUserId) filter.hostUserId = request.query.hostUserId;
  if (request.query.category) filter.category = request.query.category;
  if (request.query.status) filter.status = request.query.status;
  try {
    const events = await Event.find(filter).sort({ date: 1 });
    if (events && events.length > 0) {
      response.status(200).json({ events: events });
    } else {
      response.status(404).json({ msg: "No events found" });
    }
  } catch (error) {
    console.error(error);
    response.status(500).json({ msg: "Error on getting events" });
  }
};

const getOneEvent = async (req, res) => {
  const id = req.params.id;
  try {
    const foundEvent = await Event.findById(id);
    if (foundEvent) {
      res.status(200).json({ event: foundEvent });
    } else {
      res.status(404).json({ msg: "No event found with the given ID" });
    }
  } catch (error) {
    res.status(500).json({ msg: "Error on retrieving the event" });
  }
};

// An organization creates an event (orgId), or a user hosts one (hostUserId)
const postEvent = async (request, response) => {
  const event = request.body;
  try {
    if (request.user.role === "user") {
      event.hostUserId = request.user.id;
      event.orgId = null;
    }
    const newEvent = new Event(event);
    await newEvent.save();
    response
      .status(200)
      .json({ event: newEvent, msg: "Event successfully added" });
  } catch (error) {
    console.error(error);
    response.status(500).json({ msg: "Error on adding event" });
  }
};

const putEvent = async (req, res) => {
  const id = req.params.id;
  const event = req.body;
  try {
    await Event.findByIdAndUpdate(id, event);
    res.status(200).json({ msg: "update success" });
  } catch (error) {
    res.status(500).json({ msg: "error on updating event" });
  }
};

const deleteEvent = async (req, res) => {
  const id = req.params.id;
  try {
    await Event.findByIdAndDelete(id);
    res.status(200).json({ msg: "delete done" });
  } catch (error) {
    res.status(500).json({ msg: "error on deleting event" });
  }
};

module.exports = {
  getEvents,
  getOneEvent,
  postEvent,
  putEvent,
  deleteEvent,
};
