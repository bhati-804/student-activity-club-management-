const express = require('express');
const router = express.Router();
const Club = require('../models/Club');
const User = require('../models/User');
const Event = require('../models/Event');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// @route   GET /api/clubs
// @desc    Get all clubs
// @access  Protected
router.get('/', protect, async (req, res) => {
  try {
    const clubs = await Club.find().populate('members', 'name email');
    res.json(clubs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/clubs
// @desc    Create a club
// @access  Admin only
router.post('/', protect, adminOnly, async (req, res) => {
  const { name, description } = req.body;
  try {
    const existingClub = await Club.findOne({ name });
    if (existingClub) {
      return res.status(400).json({ message: 'Club with this name already exists' });
    }
    const club = await Club.create({ name, description });
    res.status(201).json(club);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/clubs/:id
// @desc    Delete a club
// @access  Admin only
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) return res.status(404).json({ message: 'Club not found' });

    // Remove club from all members' clubsJoined
    await User.updateMany(
      { clubsJoined: club._id },
      { $pull: { clubsJoined: club._id } }
    );

    // Delete all events under this club and remove from participants' eventsRegistered
    const events = await Event.find({ club: club._id });
    for (const event of events) {
      await User.updateMany(
        { eventsRegistered: event._id },
        { $pull: { eventsRegistered: event._id } }
      );
      await Event.findByIdAndDelete(event._id);
    }

    await Club.findByIdAndDelete(req.params.id);
    res.json({ message: 'Club and related events deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/clubs/:id/join
// @desc    Student joins a club
// @access  Student only
router.post('/:id/join', protect, async (req, res) => {
  if (req.user.role === 'admin') {
    return res.status(403).json({ message: 'Admins cannot join clubs' });
  }
  try {
    const club = await Club.findById(req.params.id);
    if (!club) return res.status(404).json({ message: 'Club not found' });

    // Check if already a member
    if (club.members.includes(req.user._id)) {
      return res.status(400).json({ message: 'You have already joined this club' });
    }

    club.members.push(req.user._id);
    await club.save();

    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { clubsJoined: club._id },
    });

    res.json({ message: `Successfully joined ${club.name}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/clubs/:id/leave
// @desc    Student leaves a club
// @access  Student only
router.post('/:id/leave', protect, async (req, res) => {
  if (req.user.role === 'admin') {
    return res.status(403).json({ message: 'Admins cannot leave clubs' });
  }
  try {
    const club = await Club.findById(req.params.id);
    if (!club) return res.status(404).json({ message: 'Club not found' });

    if (!club.members.includes(req.user._id)) {
      return res.status(400).json({ message: 'You are not a member of this club' });
    }

    // Remove from club members
    await Club.findByIdAndUpdate(req.params.id, {
      $pull: { members: req.user._id },
    });

    // Remove from user's clubsJoined
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { clubsJoined: club._id },
    });

    // Also un-register from all events of this club
    const clubEvents = await Event.find({ club: club._id });
    const clubEventIds = clubEvents.map(e => e._id);

    for (const eventId of clubEventIds) {
      await Event.findByIdAndUpdate(eventId, {
        $pull: { participants: req.user._id },
      });
    }

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { eventsRegistered: { $in: clubEventIds } },
    });

    res.json({ message: `Successfully left ${club.name}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;