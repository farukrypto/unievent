const Event = require('../models/Event');
const Registration = require('../models/Registration');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { uploadImage, deleteImage } = require('../utils/cloudinary');

/**
 * Deletes an event's Cloudinary image by public ID.
 */
const deleteCloudinaryImage = async (publicId) => {
  if (!publicId) return;
  try {
    await deleteImage(publicId);
  } catch (error) {
    console.error('Failed to delete Cloudinary image:', error.message);
  }
};

// @route   GET /api/events
// @access  Public - lists upcoming events (used on landing page + user browse)
// Query params: ?past=true to fetch past events instead, ?search=keyword
const getEvents = asyncHandler(async (req, res) => {
  const { past, search } = req.query;
  const now = new Date();

  const filter =
    past === 'true' ? { date: { $lt: now } } : { date: { $gte: now } };

  if (search && search.trim()) {
    filter.$or = [
      { title: { $regex: search.trim(), $options: 'i' } },
      { venue: { $regex: search.trim(), $options: 'i' } },
    ];
  }

  const events = await Event.find(filter)
    .sort({ date: past === 'true' ? -1 : 1 })
    .populate('organizer', 'fullName department');

  res.status(200).json({
    success: true,
    count: events.length,
    data: events,
  });
});

// @route   GET /api/events/:id
// @access  Public - single event details page
const getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id).populate(
    'organizer',
    'fullName department email',
  );

  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }

  res.status(200).json({
    success: true,
    data: event,
  });
});

// @route   POST /api/events
// @access  Private (organizer only)
const createEvent = asyncHandler(async (req, res) => {
  const { title, description, venue, date, time } = req.body;

  const eventData = {
    organizer: req.user._id,
    title,
    description,
    venue,
    date,
    time,
  };

  if (req.file) {
    const uploadResult = await uploadImage(req.file.buffer, 'unievent/events');
    eventData.image = uploadResult.secure_url;
    eventData.imagePublicId = uploadResult.public_id;
  }

  const event = await Event.create(eventData);

  res.status(201).json({
    success: true,
    message: 'Event created successfully.',
    data: event,
  });
});

/**
 * Shared helper: fetches an event and verifies the requesting user
 * is its organizer. Throws appropriate errors otherwise.
 */
const getOwnedEventOrThrow = async (eventId, userId) => {
  const event = await Event.findById(eventId);

  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }

  if (event.organizer.toString() !== userId.toString()) {
    throw new ApiError(403, 'You are not authorized to modify this event.');
  }

  return event;
};

// @route   PUT /api/events/:id
// @access  Private (organizer who owns the event)
const updateEvent = asyncHandler(async (req, res) => {
  const event = await getOwnedEventOrThrow(req.params.id, req.user._id);

  const { title, description, venue, date, time } = req.body;

  if (title !== undefined) event.title = title;
  if (description !== undefined) event.description = description;
  if (venue !== undefined) event.venue = venue;
  if (date !== undefined) event.date = date;
  if (time !== undefined) event.time = time;

  // Replace image if a new one was uploaded
  if (req.file) {
    const uploadResult = await uploadImage(req.file.buffer, 'unievent/events');
    await deleteCloudinaryImage(event.imagePublicId);
    event.image = uploadResult.secure_url;
    event.imagePublicId = uploadResult.public_id;
  }

  await event.save();

  res.status(200).json({
    success: true,
    message: 'Event updated successfully.',
    data: event,
  });
});

// @route   DELETE /api/events/:id
// @access  Private (organizer who owns the event)
const deleteEvent = asyncHandler(async (req, res) => {
  const event = await getOwnedEventOrThrow(req.params.id, req.user._id);

  // Clean up dependent registrations and the Cloudinary image so we don't
  // leave orphaned data behind.
  await Registration.deleteMany({ event: event._id });
  await deleteCloudinaryImage(event.imagePublicId);
  await event.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Event deleted successfully.',
  });
});

// @route   GET /api/events/organizer/mine
// @access  Private (organizer only) - events created by the logged-in organizer
const getMyEvents = asyncHandler(async (req, res) => {
  const events = await Event.find({ organizer: req.user._id }).sort({
    date: 1,
  });

  res.status(200).json({
    success: true,
    count: events.length,
    data: events,
  });
});

// @route   GET /api/events/:id/stats
// @access  Private (organizer who owns the event) - dashboard numbers for one event
const getEventStats = asyncHandler(async (req, res) => {
  const event = await getOwnedEventOrThrow(req.params.id, req.user._id);

  const [totalRegistrations, checkedIn] = await Promise.all([
    Registration.countDocuments({ event: event._id }),
    Registration.countDocuments({ event: event._id, status: 'checked-in' }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      eventId: event._id,
      totalRegistrations,
      checkedIn,
      pendingCheckIn: totalRegistrations - checkedIn,
    },
  });
});

// @route   GET /api/events/organizer/dashboard-summary
// @access  Private (organizer only) - aggregate numbers across all their events
const getOrganizerDashboardSummary = asyncHandler(async (req, res) => {
  const events = await Event.find({ organizer: req.user._id }).sort({
    date: 1,
  });
  const eventIds = events.map((e) => e._id);

  const [totalRegistrations, checkedIn] = await Promise.all([
    Registration.countDocuments({ event: { $in: eventIds } }),
    Registration.countDocuments({
      event: { $in: eventIds },
      status: 'checked-in',
    }),
  ]);

  const now = new Date();
  const upcomingCount = events.filter((e) => e.date >= now).length;

  res.status(200).json({
    success: true,
    data: {
      totalEvents: events.length,
      upcomingEvents: upcomingCount,
      totalRegistrations,
      checkedIn,
      pendingCheckIn: totalRegistrations - checkedIn,
      recentEvents: events.slice(0, 5),
    },
  });
});

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getMyEvents,
  getEventStats,
  getOrganizerDashboardSummary,
};
