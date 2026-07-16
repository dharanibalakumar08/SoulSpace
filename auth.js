const passport = require('passport');
const { UnauthorizedError } = require('../utils/errors');

/**
 * Middleware to protect routes — requires valid JWT
 */
const protect = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user) => {
    if (err) return next(err);
    if (!user) return res.status(401).json({ error: 'Unauthorized: Invalid or expired token' });
    req.user = user;
    next();
  })(req, res, next);
};

/**
 * Optional auth — attach user if token exists, but don't block
 */
const optionalAuth = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user) => {
    if (user) req.user = user;
    next();
  })(req, res, next);
};

/**
 * Admin-only middleware
 */
const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Admin access required' });
  }
  next();
};

module.exports = { protect, optionalAuth, adminOnly };
