const express = require('express');
const router = express.Router();
const Club = require('../models/Club');
const User = require('../models/User');
const Event = require('../models/Event');
const { protect, adminOnly, adminOrConvenor } = require('../middleware/authMiddleware');

// GET /api/clubs — All clubs (everyone)
router.get('/', protect, async (req, res) => {
  try {
    const clubs = await Club.find()
      .populate('members', 'name email')
      .populate('convenor', 'name email');
    res.json(clubs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/clubs — Create club (admin only)
router.post('/', protect, adminOnly, async (req, res) => {
  const { name, description } = req.body;
  try {
    const exists = await Club.findOne({ name });
    if (exists) return res.status(400).json({ message: 'Club already exists' });
    const club = await Club.create({ name, description });
    res.status(201).json(club);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/clubs/my/announcements — Announcements for logged-in user
router.get('/my/announcements', protect, async (req, res) => {
  try {
    if (req.user.role === 'student') {
      const clubs = await Club.find({ members: req.user._id }).select('name announcements');
      const announcements = clubs.flatMap((club) =>
        (club.announcements || []).map((announcement) => ({
          _id: announcement._id,
          title: announcement.title,
          message: announcement.message,
          createdAt: announcement.createdAt,
          club: { _id: club._id, name: club.name },
        }))
      );

      announcements.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json(announcements.slice(0, 20));
    }

    if (req.user.role === 'convenor') {
      if (!req.user.managingClub) return res.json([]);
      const club = await Club.findById(req.user.managingClub).select('name announcements');
      if (!club) return res.json([]);

      const announcements = (club.announcements || [])
        .map((announcement) => ({
          _id: announcement._id,
          title: announcement.title,
          message: announcement.message,
          createdAt: announcement.createdAt,
          club: { _id: club._id, name: club.name },
        }))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      return res.json(announcements);
    }

    return res.json([]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/clubs/my/announcements — Convenor posts to assigned club members
router.post('/my/announcements', protect, async (req, res) => {
  if (req.user.role !== 'convenor') {
    return res.status(403).json({ message: 'Only convenors can post announcements' });
  }

  const title = String(req.body.title || '').trim();
  const message = String(req.body.message || '').trim();

  if (!title || !message) return res.status(400).json({ message: 'Title and message are required' });
  if (title.length > 120) return res.status(400).json({ message: 'Title must be 120 characters or less' });
  if (message.length > 1000) return res.status(400).json({ message: 'Message must be 1000 characters or less' });
  if (!req.user.managingClub) return res.status(400).json({ message: 'No club assigned to you' });

  try {
    const club = await Club.findById(req.user.managingClub);
    if (!club) return res.status(404).json({ message: 'Club not found' });

    club.announcements.push({ title, message, createdBy: req.user._id });
    await club.save();

    const announcement = club.announcements[club.announcements.length - 1];
    res.status(201).json({
      _id: announcement._id,
      title: announcement.title,
      message: announcement.message,
      createdAt: announcement.createdAt,
      club: { _id: club._id, name: club.name },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/clubs/:id — Delete club (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) return res.status(404).json({ message: 'Club not found' });

    // Unassign convenor
    if (club.convenor) {
      await User.findByIdAndUpdate(club.convenor, { managingClub: null });
    }
    // Remove club from all members
    await User.updateMany({ clubsJoined: club._id }, { $pull: { clubsJoined: club._id } });

    // Delete all events under this club
    const events = await Event.find({ club: club._id });
    for (const ev of events) {
      await User.updateMany({ eventsRegistered: ev._id }, { $pull: { eventsRegistered: ev._id } });
      await Event.findByIdAndDelete(ev._id);
    }

    await Club.findByIdAndDelete(req.params.id);
    res.json({ message: 'Club and related events deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/clubs/:id/join — Student joins club
router.post('/:id/join', protect, async (req, res) => {
  if (req.user.role !== 'student')
    return res.status(403).json({ message: 'Only students can join clubs' });
  try {
    const club = await Club.findById(req.params.id);
    if (!club) return res.status(404).json({ message: 'Club not found' });
    if (club.members.includes(req.user._id))
      return res.status(400).json({ message: 'Already a member' });

    club.members.push(req.user._id);
    await club.save();
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { clubsJoined: club._id } });
    res.json({ message: `Joined ${club.name}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/clubs/:id/leave — Student leaves club
router.post('/:id/leave', protect, async (req, res) => {
  if (req.user.role !== 'student')
    return res.status(403).json({ message: 'Only students can leave clubs' });
  try {
    const club = await Club.findById(req.params.id);
    if (!club) return res.status(404).json({ message: 'Club not found' });

    await Club.findByIdAndUpdate(req.params.id, { $pull: { members: req.user._id } });
    await User.findByIdAndUpdate(req.user._id, { $pull: { clubsJoined: club._id } });

    const clubEvents = await Event.find({ club: club._id });
    const clubEventIds = clubEvents.map(e => e._id);
    for (const eid of clubEventIds) {
      await Event.findByIdAndUpdate(eid, { $pull: { participants: req.user._id } });
    }
    await User.findByIdAndUpdate(req.user._id, { $pull: { eventsRegistered: { $in: clubEventIds } } });

    res.json({ message: `Left ${club.name}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/clubs/:clubId/members/:memberId — Convenor removes a member
router.delete('/:clubId/members/:memberId', protect, adminOrConvenor, async (req, res) => {
  try {
    const club = await Club.findById(req.params.clubId);
    if (!club) return res.status(404).json({ message: 'Club not found' });

    // Convenor can only remove from their own club
    if (req.user.role === 'convenor') {
      if (String(club.convenor) !== String(req.user._id))
        return res.status(403).json({ message: 'You can only manage your own club' });
    }

    await Club.findByIdAndUpdate(req.params.clubId, { $pull: { members: req.params.memberId } });
    await User.findByIdAndUpdate(req.params.memberId, { $pull: { clubsJoined: club._id } });

    // Also unregister from club events
    const clubEvents = await Event.find({ club: club._id });
    const clubEventIds = clubEvents.map(e => e._id);
    for (const eid of clubEventIds) {
      await Event.findByIdAndUpdate(eid, { $pull: { participants: req.params.memberId } });
    }
    await User.findByIdAndUpdate(req.params.memberId, {
      $pull: { eventsRegistered: { $in: clubEventIds } },
    });

    res.json({ message: 'Member removed from club' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
