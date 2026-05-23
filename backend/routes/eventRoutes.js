const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Club = require('../models/Club');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// @route   GET /api/events
// @desc    Get all events
// @access  Protected
router.get('/', protect, async (req, res) => {
  try {
    const events = await Event.find()
      .populate('club', 'name')
      .populate('participants', 'name email');
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/events
// @desc    Create an event
// @access  Admin only
router.post('/', protect, adminOnly, async (req, res) => {
  const { name, club, date, venue, description } = req.body;
  try {
    const clubExists = await Club.findById(club);
    if (!clubExists) return res.status(404).json({ message: 'Selected club not found' });

    const event = await Event.create({ name, club, date, venue, description });
    const populated = await event.populate('club', 'name');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/events/:id
// @desc    Delete an event
// @access  Admin only
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    // Remove event from all participants' eventsRegistered
    await User.updateMany(
      { eventsRegistered: event._id },
      { $pull: { eventsRegistered: event._id } }
    );

    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/events/:id/register
// @desc    Student registers for an event (must be a member of the event's club)
// @access  Student only
router.post('/:id/register', protect, async (req, res) => {
  if (req.user.role === 'admin') {
    return res.status(403).json({ message: 'Admins cannot register for events' });
  }
  try {
    const event = await Event.findById(req.params.id).populate('club');
    if (!event) return res.status(404).json({ message: 'Event not found' });

    // Check if student is a member of the club
    const student = await User.findById(req.user._id);
    const isMember = student.clubsJoined.some(
      (clubId) => clubId.toString() === event.club._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({
        message: `You must join "${event.club.name}" club before registering for this event`,
      });
    }

    // Check if already registered
    if (event.participants.includes(req.user._id)) {
      return res.status(400).json({ message: 'You are already registered for this event' });
    }

    event.participants.push(req.user._id);
    await event.save();

    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { eventsRegistered: event._id },
    });

    res.json({ message: `Successfully registered for ${event.name}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/events/:id/unregister
// @desc    Student unregisters from an event
// @access  Student only
router.post('/:id/unregister', protect, async (req, res) => {
  if (req.user.role === 'admin') {
    return res.status(403).json({ message: 'Admins cannot unregister from events' });
  }
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (!event.participants.includes(req.user._id)) {
      return res.status(400).json({ message: 'You are not registered for this event' });
    }

    await Event.findByIdAndUpdate(req.params.id, {
      $pull: { participants: req.user._id },
    });

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { eventsRegistered: event._id },
    });

    res.json({ message: `Successfully unregistered from ${event.name}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;