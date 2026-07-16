const ApiError = require("../utils/ApiError");

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

/**
 * Validates registration payload for both user and organizer signup.
 * Organizer signup additionally requires a department field.
 */
const validateRegister = (requireDepartment = false) => {
  return (req, res, next) => {
    const { fullName, email, password, phone, department } = req.body;
    const errors = [];

    if (!fullName || fullName.trim().length < 2) {
      errors.push("Full name must be at least 2 characters.");
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      errors.push("A valid email address is required.");
    }
    if (!password || password.length < 8) {
      errors.push("Password must be at least 8 characters.");
    }
    if (!phone || phone.trim().length < 6) {
      errors.push("A valid phone number is required.");
    }
    if (requireDepartment && (!department || department.trim().length < 2)) {
      errors.push("Department is required for organizer registration.");
    }

    if (errors.length > 0) {
      throw new ApiError(400, errors.join(" "));
    }

    next();
  };
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push("A valid email address is required.");
  }
  if (!password) {
    errors.push("Password is required.");
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors.join(" "));
  }

  next();
};

/**
 * Validates event creation/update payload.
 * partial=true allows validating only the fields present (used for PATCH-style updates).
 */
const validateEvent = (partial = false) => {
  return (req, res, next) => {
    const { title, description, venue, date, time } = req.body;
    const errors = [];

    const has = (field) => req.body[field] !== undefined;

    if ((!partial || has("title")) && (!title || title.trim().length < 3)) {
      errors.push("Title must be at least 3 characters.");
    }
    if (
      (!partial || has("description")) &&
      (!description || description.trim().length < 10)
    ) {
      errors.push("Description must be at least 10 characters.");
    }
    if ((!partial || has("venue")) && (!venue || venue.trim().length < 2)) {
      errors.push("Venue is required.");
    }
    if (!partial || has("date")) {
      if (!date || isNaN(Date.parse(date))) {
        errors.push("A valid event date is required.");
      } else if (new Date(date) < new Date(new Date().toDateString())) {
        errors.push("Event date cannot be in the past.");
      }
    }
    if ((!partial || has("time")) && (!time || !/^([01]\d|2[0-3]):([0-5]\d)$/.test(time))) {
      errors.push("Time must be in HH:mm format.");
    }

    if (errors.length > 0) {
      throw new ApiError(400, errors.join(" "));
    }

    next();
  };
};

module.exports = { validateRegister, validateLogin, validateEvent };
