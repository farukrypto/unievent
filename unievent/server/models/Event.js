const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
    },
    image: {
      type: String, // Cloudinary URL for the uploaded event image
      default: null,
    },
    imagePublicId: {
      type: String,
      default: null,
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    time: {
      type: String, // stored as "HH:mm" string for simple display
      required: [true, 'Event time is required'],
    },
  },
  { timestamps: true },
);

// Index to make "upcoming events" queries fast and sorted
eventSchema.index({ date: 1 });

// Virtual: is this event in the past?
eventSchema.virtual('isPast').get(function () {
  return this.date < new Date();
});

eventSchema.set('toJSON', { virtuals: true });
eventSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Event', eventSchema);
