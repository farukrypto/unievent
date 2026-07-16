const express = require("express");
const router = express.Router();

const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getMyEvents,
  getEventStats,
  getOrganizerDashboardSummary,
} = require("../controllers/eventController");
const { protect, authorize } = require("../middleware/authMiddleware");
const { validateEvent } = require("../middleware/validateRequest");
const upload = require("../middleware/uploadMiddleware");

// --- Organizer-specific static routes MUST come before "/:id" ---
// otherwise Express would try to match "organizer" as an :id value.

// @access Private (organizer) - all events belonging to the logged-in organizer
router.get("/organizer/mine", protect, authorize("organizer"), getMyEvents);

// @access Private (organizer) - aggregate dashboard numbers
router.get(
  "/organizer/dashboard-summary",
  protect,
  authorize("organizer"),
  getOrganizerDashboardSummary
);

// --- Public routes ---
router.get("/", getEvents);
router.get("/:id", getEventById);

// --- Organizer CRUD on a specific event ---
router.post(
  "/",
  protect,
  authorize("organizer"),
  upload.single("image"),
  validateEvent(false),
  createEvent
);

router.put(
  "/:id",
  protect,
  authorize("organizer"),
  upload.single("image"),
  validateEvent(true),
  updateEvent
);

router.delete("/:id", protect, authorize("organizer"), deleteEvent);

router.get("/:id/stats", protect, authorize("organizer"), getEventStats);

module.exports = router;
