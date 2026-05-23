const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Club = require('../models/Club');
const Event = require('../models/Event');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// @route   GET /api/students
// @desc    Get all students
// @access  Admin only
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('-password')
      .populate('clubsJoined', 'name')
      .populate('eventsRegistered', 'name');
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/students/:id
// @desc    Delete a student
// @access  Admin only
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Remove from clubs
    await Club.updateMany(
      { members: student._id },
      { $pull: { members: student._id } }
    );

    // Remove from events
    await Event.updateMany(
      { participants: student._id },
      { $pull: { participants: student._id } }
    );

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/students/stats
// @desc    Get dashboard stats
// @access  Protected
router.get('/stats/dashboard', protect, async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalClubs = await Club.countDocuments();
    const totalEvents = await Event.countDocuments();
    res.json({ totalStudents, totalClubs, totalEvents });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;