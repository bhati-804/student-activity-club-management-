const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Club = require('../models/Club');
const User = require('../models/User');
const { protect, adminOnly, adminOrConvenor } = require('../middleware/authMiddleware');

// GET /api/events — All events
router.get('/', protect, async (req, res) => {
  try {
    const events = await Event.find()
      .populate('club', 'name')
      .populate('participants', 'name email');
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/events — Create event (admin or convenor of that club)
router.post('/', protect, adminOrConvenor, async (req, res) => {
  const { name, club, date, venue, description } = req.body;
  try {
    const clubDoc = await Club.findById(club);
    if (!clubDoc) return res.status(404).json({ message: 'Club not found' });

    // Convenor can only create events for their club
    if (req.user.role === 'convenor') {
      if (String(req.user.managingClub) !== String(clubDoc._id))
        return res.status(403).json({ message: 'You can only create events for your club' });
    }

    const event = await Event.create({ name, club, date, venue, description });
    const populated = await event.populate('club', 'name');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/events/:id — Delete event (admin or convenor of that club)
router.delete('/:id', protect, adminOrConvenor, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('club');
    if (!event) return res.status(404).json({ message: 'Event not found' });

    // Convenor can only delete events from their club
    if (req.user.role === 'convenor') {
      if (String(req.user.managingClub) !== String(event.club._id))
        return res.status(403).json({ message: 'You can only delete events from your club' });
    }

    await User.updateMany({ eventsRegistered: event._id }, { $pull: { eventsRegistered: event._id } });
    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/events/:id/register — Student registers (must be club member)
router.post('/:id/register', protect, async (req, res) => {
  if (req.user.role !== 'student')
    return res.status(403).json({ message: 'Only students can register for events' });
  try {
    const event = await Event.findById(req.params.id).populate('club');
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const student = await User.findById(req.user._id);
    const isMember = student.clubsJoined.some(
      cid => String(cid) === String(event.club._id)
    );
    if (!isMember)
      return res.status(403).json({
        message: `Join "${event.club.name}" club first to register for this event`,
      });

    if (event.participants.includes(req.user._id))
      return res.status(400).json({ message: 'Already registered' });

    event.participants.push(req.user._id);
    await event.save();
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { eventsRegistered: event._id } });
    res.json({ message: `Registered for ${event.name}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/events/:id/unregister
router.post('/:id/unregister', protect, async (req, res) => {
  if (req.user.role !== 'student')
    return res.status(403).json({ message: 'Only students can unregister' });
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    await Event.findByIdAndUpdate(req.params.id, { $pull: { participants: req.user._id } });
    await User.findByIdAndUpdate(req.user._id, { $pull: { eventsRegistered: event._id } });
    res.json({ message: `Unregistered from ${event.name}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;