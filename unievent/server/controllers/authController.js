const crypto = require('crypto');
const User = require('../models/User');
const VerificationToken = require('../models/VerificationToken');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendTokenCookie } = require('../utils/generateToken');
const { sendVerificationEmail } = require('../utils/sendEmail');

const VERIFICATION_TOKEN_TTL_HOURS = 24;

const generateVerificationCode = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

const createVerificationRecord = async (user) => {
  await VerificationToken.deleteMany({ user: user._id });

  const rawToken = crypto.randomBytes(32).toString('hex');
  const verificationCode = generateVerificationCode();
  const expiresAt = new Date(
    Date.now() + VERIFICATION_TOKEN_TTL_HOURS * 60 * 60 * 1000,
  );

  await VerificationToken.create({
    user: user._id,
    token: rawToken,
    code: verificationCode,
    expiresAt,
  });

  return verificationCode;
};

const sendVerificationCode = async (user) => {
  const verificationCode = await createVerificationRecord(user);

  await sendVerificationEmail({
    to: user.email,
    fullName: user.fullName,
    verificationCode,
  });
};

/**
 * Shared helper: creates a user, generates a verification code,
 * emails the code. Used by both user and organizer registration
 * endpoints - the only difference is the assigned role.
 */
const registerWithRole = async (req, res, role) => {
  const { fullName, email, password, phone, department } = req.body;

  if (!email || !password || !fullName || !phone) {
    throw new ApiError(
      400,
      'Please provide your full name, email, password, and phone number.',
    );
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    fullName,
    email,
    password,
    phone,
    department,
    role,
  });

  try {
    await sendVerificationCode(user);
  } catch (error) {
    console.error('Failed to send verification email:', error.message);
  }

  res.status(201).json({
    success: true,
    message:
      'Account created. Please check your email for your verification code before logging in.',
    data: {
      id: user._id,
      email: user.email,
      role: user.role,
    },
  });
};

// @route   POST /api/auth/register
// @access  Public - registers a standard attendee ("user")
const registerUser = asyncHandler(async (req, res) => {
  await registerWithRole(req, res, 'user');
});

// @route   POST /api/auth/organizer/register
// @access  Public - registers an event organizer
const registerOrganizer = asyncHandler(async (req, res) => {
  await registerWithRole(req, res, 'organizer');
});

// @route   POST /api/auth/verify-email or GET /api/auth/verify-email/:token
// @access  Public
const verifyEmail = asyncHandler(async (req, res) => {
  if (req.params.token) {
    const { token } = req.params;

    const verificationRecord = await VerificationToken.findOne({ token });

    if (!verificationRecord) {
      throw new ApiError(400, 'Invalid or expired verification link.');
    }

    if (verificationRecord.expiresAt < new Date()) {
      await VerificationToken.deleteOne({ _id: verificationRecord._id });
      throw new ApiError(
        400,
        'This verification link has expired. Please request a new one.',
      );
    }

    const user = await User.findById(verificationRecord.user);
    if (!user) {
      throw new ApiError(404, 'User account not found.');
    }

    user.isVerified = true;
    await user.save();
    await VerificationToken.deleteOne({ _id: verificationRecord._id });

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully. You can now log in.',
    });
  }

  const { email, code } = req.body;

  if (!email || !code) {
    throw new ApiError(400, 'Email and verification code are required.');
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new ApiError(400, 'Invalid email or verification code.');
  }

  if (user.isVerified) {
    return res.status(200).json({
      success: true,
      message: 'Email already verified. Please log in.',
    });
  }

  const verificationRecord = await VerificationToken.findOne({
    user: user._id,
    code,
  });

  if (!verificationRecord) {
    throw new ApiError(400, 'Invalid or expired verification code.');
  }

  if (verificationRecord.expiresAt < new Date()) {
    await VerificationToken.deleteOne({ _id: verificationRecord._id });
    throw new ApiError(
      400,
      'This verification code has expired. Please request a new one.',
    );
  }

  user.isVerified = true;
  await user.save();
  await VerificationToken.deleteOne({ _id: verificationRecord._id });

  res.status(200).json({
    success: true,
    message: 'Email verified successfully. You can now log in.',
  });
});

// @route   POST /api/auth/login
// @access  Public - single login page for both roles
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    '+password',
  );

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isVerified) {
    throw new ApiError(
      403,
      'Please verify your email before logging in. Check your inbox for the 6-digit verification code.',
    );
  }

  sendTokenCookie(res, user._id, user.role);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data: user.toSafeObject(),
  });
});

// @route   POST /api/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0),
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

// @route   GET /api/auth/me
// @access  Private - returns the currently authenticated user
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.user.toSafeObject(),
  });
});

// @route   POST /api/auth/resend-verification
// @access  Public - allows a user to request a new verification code
const resendVerification = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw new ApiError(400, 'Email is required.');
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  // Don't reveal whether the email exists, to avoid account enumeration
  if (!user || user.isVerified) {
    return res.status(200).json({
      success: true,
      message:
        'If an unverified account exists for this email, a new verification code has been sent.',
    });
  }

  try {
    await sendVerificationCode(user);
  } catch (error) {
    console.error('Failed to resend verification email:', error.message);
  }

  res.status(200).json({
    success: true,
    message:
      'If an unverified account exists for this email, a new verification code has been sent.',
  });
});

module.exports = {
  registerUser,
  registerOrganizer,
  verifyEmail,
  login,
  logout,
  getMe,
  resendVerification,
};
