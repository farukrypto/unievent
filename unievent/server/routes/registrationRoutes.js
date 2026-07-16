const express = require("express");
const router = express.Router();

const {
  registerForEvent,
  getMyTickets,
  getEventAttendees,
  scanTicket,
  getTicketById,
} = require("../controllers/registrationController");
const { protect, authorize } = require("../middleware/authMiddleware");

// --- Static routes before any "/:param" routes ---

// @access Private (user) - the logged-in user's own tickets
router.get("/my-tickets", protect, authorize("user"), getMyTickets);

// @access Private (organizer) - scan and check in a QR ticket
router.post("/scan", protect, authorize("organizer"), scanTicket);

// @access Private (user) - fetch a single ticket by registration id
router.get("/ticket/:registrationId", protect, authorize("user"), getTicketById);

// --- Param routes ---

// @access Private (user) - register for a specific event
router.post("/:eventId", protect, authorize("user"), registerForEvent);

// @access Private (organizer) - view attendees for a specific event
router.get(
  "/:eventId/attendees",
  protect,
  authorize("organizer"),
  getEventAttendees
);

module.exports = router;
