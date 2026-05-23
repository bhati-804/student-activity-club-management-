const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

// @route   GET /api/participation
// @desc    Get logged-in student's clubs and events
// @access  Student only
router.get('/', protect, async (req, res) => {
  if (req.user.role === 'admin') {
    return res.status(403).json({ message: 'Admins do not have a participation page' });
  }
  try {
    const student = await User.findById(req.user._id)
      .select('-password')
      .populate('clubsJoined', 'name description')
      .populate({
        path: 'eventsRegistered',
        populate: { path: 'club', select: 'name' },
      });

    res.json({
      clubsJoined: student.clubsJoined,
      eventsRegistered: student.eventsRegistered,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;