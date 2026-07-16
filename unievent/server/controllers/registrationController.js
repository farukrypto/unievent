const Registration = require("../models/Registration");
const Event = require("../models/Event");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");

// @route   POST /api/registrations/:eventId
// @access  Private (user) - registers the logged-in user for an event
// This is called from the "Confirm Registration" screen, after which
// the QR ticket is generated (the qrCode field is set by the model default).
const registerForEvent = asyncHandler(async (req, res) => {
  const { eventId } = req.params;

  const event = await Event.findById(eventId);
  if (!event) {
    throw new ApiError(404, "Event not found.");
  }

  if (event.date < new Date()) {
    throw new ApiError(400, "You cannot register for a past event.");
  }

  // Organizers register attendees via the door, not by registering themselves
  if (req.user.role !== "user") {
    throw new ApiError(403, "Only attendees can register for events.");
  }

  const existing = await Registration.findOne({
    user: req.user._id,
    event: eventId,
  });
  if (existing) {
    throw new ApiError(409, "You are already registered for this event.");
  }

  const registration = await Registration.create({
    user: req.user._id,
    event: eventId,
  });

  res.status(201).json({
    success: true,
    message: "Registration confirmed. Your QR ticket has been generated.",
    data: registration,
  });
});

// @route   GET /api/registrations/my-tickets
// @access  Private (user) - all tickets for the logged-in user, split by upcoming/past
const getMyTickets = asyncHandler(async (req, res) => {
  const registrations = await Registration.find({ user: req.user._id })
    .populate("event")
    .sort({ createdAt: -1 });

  const now = new Date();
  const upcoming = [];
  const past = [];

  for (const reg of registrations) {
    // Guard against a registration whose event was deleted
    if (!reg.event) continue;
    if (reg.event.date >= now) {
      upcoming.push(reg);
    } else {
      past.push(reg);
    }
  }

  res.status(200).json({
    success: true,
    data: { upcoming, past },
  });
});

// @route   GET /api/registrations/:eventId/attendees
// @access  Private (organizer who owns the event) - attendee list for Event Dashboard
const getEventAttendees = asyncHandler(async (req, res) => {
  const { eventId } = req.params;

  const event = await Event.findById(eventId);
  if (!event) {
    throw new ApiError(404, "Event not found.");
  }
  if (event.organizer.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to view these registrations.");
  }

  const attendees = await Registration.find({ event: eventId })
    .populate("user", "fullName email phone department")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: attendees.length,
    data: attendees,
  });
});

// @route   POST /api/registrations/scan
// @access  Private (organizer only) - validates a scanned QR code (UUID) and checks the ticket in
// Body: { qrCode: "<uuid>" }
//
// Response outcomes (all 200, distinguished by `result` field, so the
// scanner UI can render valid/invalid/already-checked-in states without
// treating expected scan outcomes as HTTP errors):
//   result: "valid"            -> check-in successful
//   result: "already-checked-in" -> ticket was already used
//   result: "invalid"          -> no matching ticket found
const scanTicket = asyncHandler(async (req, res) => {
  const { qrCode } = req.body;

  if (!qrCode) {
    throw new ApiError(400, "QR code value is required.");
  }

  const registration = await Registration.findOne({ qrCode }).populate("event").populate(
    "user",
    "fullName email"
  );

  if (!registration) {
    return res.status(200).json({
      success: true,
      result: "invalid",
      message: "Invalid ticket. This QR code does not match any registration.",
    });
  }

  // Ensure the scanning organizer owns the event this ticket belongs to,
  // so one organizer can't check attendees into someone else's event.
  if (registration.event.organizer.toString() !== req.user._id.toString()) {
    return res.status(200).json({
      success: true,
      result: "invalid",
      message: "This ticket does not belong to one of your events.",
    });
  }

  if (registration.status === "checked-in") {
    return res.status(200).json({
      success: true,
      result: "already-checked-in",
      message: "This ticket has already been checked in.",
      data: {
        attendeeName: registration.user.fullName,
        eventTitle: registration.event.title,
        checkedInAt: registration.checkedInAt,
      },
    });
  }

  registration.status = "checked-in";
  registration.checkedInAt = new Date();
  await registration.save();

  res.status(200).json({
    success: true,
    result: "valid",
    message: "Check-in successful.",
    data: {
      attendeeName: registration.user.fullName,
      eventTitle: registration.event.title,
      checkedInAt: registration.checkedInAt,
    },
  });
});

// @route   GET /api/registrations/ticket/:registrationId
// @access  Private (user) - fetches a single ticket, e.g. right after
// registering, to render the QR ticket confirmation screen.
const getTicketById = asyncHandler(async (req, res) => {
  const { registrationId } = req.params;

  const registration = await Registration.findById(registrationId).populate("event");

  if (!registration) {
    throw new ApiError(404, "Ticket not found.");
  }

  if (registration.user.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to view this ticket.");
  }

  res.status(200).json({
    success: true,
    data: registration,
  });
});

module.exports = {
  registerForEvent,
  getMyTickets,
  getEventAttendees,
  scanTicket,
  getTicketById,
};
