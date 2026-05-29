const express = require('express');
const router = express.Router();
const RegistrationRequest = require('../models/RegistrationRequest');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const {
  sendRegistrationReceived,
  sendStudentApproved,
  sendStudentRejected,
} = require('../config/mailer');

// Generate a random password
const generatePassword = (rollNumber) => {
  const suffix = Math.random().toString(36).slice(-4).toUpperCase();
  return `${rollNumber}@${suffix}`;
};

// ── POST /api/register-request ── Public: student submits request
router.post('/', async (req, res) => {
  const { name, email, rollNumber, department, year, phone } = req.body;
  if (!name || !email || !rollNumber || !department || !year)
    return res.status(400).json({ message: 'All required fields must be filled' });

  try {
    // Check if email already used in User or pending request
    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: 'An account with this email already exists' });

    const existingReq = await RegistrationRequest.findOne({ email });
    if (existingReq) {
      if (existingReq.status === 'pending')
        return res.status(400).json({ message: 'A registration request with this email is already pending' });
      if (existingReq.status === 'approved')
        return res.status(400).json({ message: 'This email is already approved. Please login.' });
      // If rejected, allow re-apply: delete old and create new
      await RegistrationRequest.findByIdAndDelete(existingReq._id);
    }

    const tempPassword = generatePassword(rollNumber);
    const request = await RegistrationRequest.create({
      name, email, rollNumber, department, year, phone, tempPassword,
    });

    // Send acknowledgement email
    await sendRegistrationReceived(email, name);

    res.status(201).json({
      message: 'Registration request submitted successfully! You will receive an email when approved.',
      requestId: request._id,
    });
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ message: 'This email or roll number is already registered' });
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/register-request ── Admin: get all requests
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const requests = await RegistrationRequest.find(filter).sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── PATCH /api/register-request/:id/approve ── Admin: approve
router.patch('/:id/approve', protect, adminOnly, async (req, res) => {
  try {
    const request = await RegistrationRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.status !== 'pending')
      return res.status(400).json({ message: `Request is already ${request.status}` });

    // Check email not taken
    const existing = await User.findOne({ email: request.email });
    if (existing) {
      request.status = 'rejected';
      request.rejectionReason = 'Email already has an account';
      await request.save();
      return res.status(400).json({ message: 'Email already has an account' });
    }

    // Create the student User
    const user = await User.create({
      name: request.name,
      email: request.email,
      password: request.tempPassword,
      role: 'student',
    });

    request.status = 'approved';
    await request.save();

    // Send approval email with credentials
    await sendStudentApproved(request.email, request.name, request.tempPassword);

    res.json({
      message: `${request.name} approved! Credentials sent to ${request.email}`,
      credentials: {
        email: request.email,
        password: request.tempPassword,
        name: request.name,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── PATCH /api/register-request/:id/reject ── Admin: reject
router.patch('/:id/reject', protect, adminOnly, async (req, res) => {
  const { reason } = req.body;
  try {
    const request = await RegistrationRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.status !== 'pending')
      return res.status(400).json({ message: `Request already ${request.status}` });

    request.status = 'rejected';
    request.rejectionReason = reason || 'Not approved by admin';
    await request.save();

    await sendStudentRejected(request.email, request.name, reason);

    res.json({ message: `${request.name}'s request rejected` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/register-request/counts ── Admin: pending count for badge
router.get('/counts', protect, adminOnly, async (req, res) => {
  try {
    const pending  = await RegistrationRequest.countDocuments({ status: 'pending' });
    const approved = await RegistrationRequest.countDocuments({ status: 'approved' });
    const rejected = await RegistrationRequest.countDocuments({ status: 'rejected' });
    res.json({ pending, approved, rejected });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;