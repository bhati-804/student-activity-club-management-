const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { sendConvenorCredentials } = require('../config/mailer');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email }).populate('managingClub', 'name');
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid email or password' });

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      managingClub: user.managingClub || null,
      token: generateToken(user._id),
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/auth/register — Admin adds convenor (students come via registration requests)
router.post('/register', protect, adminOnly, async (req, res) => {
  const { name, email, password, role } = req.body;
  try {
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already in use' });

    // Only allow creating convenors this way; students go through approval flow
    const assignedRole = role === 'convenor' ? 'convenor' : 'student';
    const user = await User.create({ name, email, password, role: assignedRole });

    // Send credentials email to convenor
    if (assignedRole === 'convenor') {
      await sendConvenorCredentials(email, name, password, null);
    }

    res.status(201).json({
      _id: user._id, name: user.name, email: user.email, role: user.role,
      credentials: { email, password }, // return to show on screen
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('-password')
    .populate('managingClub', 'name description');
  res.json(user);
});

module.exports = router;