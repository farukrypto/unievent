const express = require('express');
const router = express.Router();

const {
  registerUser,
  registerOrganizer,
  verifyEmail,
  login,
  logout,
  getMe,
  resendVerification,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const {
  validateRegister,
  validateLogin,
} = require('../middleware/validateRequest');

// Public routes
router.post('/register', validateRegister(false), registerUser);
router.post('/organizer/register', validateRegister(true), registerOrganizer);
router.post('/verify-email', verifyEmail);
router.get('/verify-email/:token', verifyEmail);
router.post('/resend-verification', resendVerification);
router.post('/login', validateLogin, login);

// Private routes
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);

module.exports = router;
