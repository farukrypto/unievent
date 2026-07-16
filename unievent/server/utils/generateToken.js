const jwt = require("jsonwebtoken");

/**
 * Signs a JWT containing the user's id and role.
 */
const signToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

/**
 * Signs a JWT and sets it as an HTTP-only cookie on the response.
 * HTTP-only prevents client-side JS from reading the token (XSS protection).
 */
const sendTokenCookie = (res, userId, role) => {
  const token = signToken(userId, role);

  const cookieExpiresDays = Number(process.env.JWT_COOKIE_EXPIRES_DAYS) || 7;

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    expires: new Date(Date.now() + cookieExpiresDays * 24 * 60 * 60 * 1000),
  });

  return token;
};

module.exports = { signToken, sendTokenCookie };
