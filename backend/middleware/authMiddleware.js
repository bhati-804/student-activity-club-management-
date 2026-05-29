const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      if (!req.user) return res.status(401).json({ message: 'User not found' });
      next();
    } catch {
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// Only Super Admin
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  res.status(403).json({ message: 'Access denied: Super Admin only' });
};

// Super Admin OR Convenor
const adminOrConvenor = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'convenor')) return next();
  res.status(403).json({ message: 'Access denied: Admin or Convenor only' });
};

module.exports = { protect, adminOnly, adminOrConvenor };
