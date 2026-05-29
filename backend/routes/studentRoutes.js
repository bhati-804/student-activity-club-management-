const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Club = require('../models/Club');
const Event = require('../models/Event');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { sendConvenorAssigned } = require('../config/mailer');

// GET /api/students
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('-password')
      .populate('clubsJoined', 'name')
      .populate('eventsRegistered', 'name');
    res.json(students);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/students/convenors
router.get('/convenors', protect, adminOnly, async (req, res) => {
  try {
    const convenors = await User.find({ role: 'convenor' })
      .select('-password')
      .populate('managingClub', 'name');
    res.json(convenors);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/students/stats/dashboard
router.get('/stats/dashboard', protect, async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalClubs    = await Club.countDocuments();
    const totalEvents   = await Event.countDocuments();
    res.json({ totalStudents, totalClubs, totalEvents });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/students/:id
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.role === 'convenor') {
      await Club.findByIdAndUpdate(user.managingClub, { convenor: null });
    }
    if (user.role === 'student') {
      await Club.updateMany({ members: user._id }, { $pull: { members: user._id } });
      await Event.updateMany({ participants: user._id }, { $pull: { participants: user._id } });
    }
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PATCH /api/students/:id/assign-convenor
router.patch('/:id/assign-convenor', protect, adminOnly, async (req, res) => {
  const { clubId } = req.body;
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'convenor')
      return res.status(404).json({ message: 'Convenor not found' });

    const club = await Club.findById(clubId);
    if (!club) return res.status(404).json({ message: 'Club not found' });

    // Remove previous assignments
    if (club.convenor) await User.findByIdAndUpdate(club.convenor, { managingClub: null });
    if (user.managingClub) await Club.findByIdAndUpdate(user.managingClub, { convenor: null });

    club.convenor = user._id;
    await club.save();
    user.managingClub = club._id;
    await user.save();

    // Notify convenor by email
    await sendConvenorAssigned(user.email, user.name, club.name);

    const updated = await User.findById(user._id).select('-password').populate('managingClub', 'name');
    res.json({ message: `${user.name} assigned as convenor of ${club.name}`, user: updated });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PATCH /api/students/:id/unassign-convenor
router.patch('/:id/unassign-convenor', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'convenor')
      return res.status(404).json({ message: 'Convenor not found' });

    if (user.managingClub) {
      await Club.findByIdAndUpdate(user.managingClub, { convenor: null });
      user.managingClub = null;
      await user.save();
    }
    res.json({ message: `${user.name} unassigned` });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;