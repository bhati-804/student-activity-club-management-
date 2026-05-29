const nodemailer = require('nodemailer');

// Create reusable transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Verify connection on startup (optional, won't crash if email not configured)
transporter.verify((error) => {
  if (error) {
    console.warn('⚠️  Email not configured:', error.message);
    console.warn('   Set EMAIL_USER and EMAIL_PASS in .env to enable emails.');
  } else {
    console.log('✅ Email service ready');
  }
});

const college = () => process.env.COLLEGE_NAME || 'Your College';
const appUrl  = () => process.env.APP_URL || 'http://localhost:3000';

// ── Base HTML template ────────────────────────────────────────
const baseTemplate = (title, body) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; background:#f0f4f8; padding:20px; }
    .container { max-width:560px; margin:0 auto; }
    .header { background:linear-gradient(135deg,#1a3a5c,#2563ab); border-radius:12px 12px 0 0; padding:28px 32px; text-align:center; }
    .header-icon { font-size:36px; margin-bottom:8px; }
    .header h1 { color:white; font-size:20px; font-weight:700; }
    .header p  { color:rgba(255,255,255,0.75); font-size:13px; margin-top:4px; }
    .body { background:white; padding:32px; }
    .body p { color:#374151; font-size:14px; line-height:1.7; margin-bottom:12px; }
    .creds-box { background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:20px 24px; margin:20px 0; }
    .creds-box .label { font-size:11px; font-weight:700; color:#94a3b8; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:12px; }
    .cred-row { display:flex; align-items:center; gap:12px; margin-bottom:10px; }
    .cred-row:last-child { margin-bottom:0; }
    .cred-key { font-size:13px; color:#64748b; width:80px; flex-shrink:0; }
    .cred-val { font-size:14px; font-weight:700; color:#1e293b; font-family:monospace; background:#e8f4fd; padding:4px 10px; border-radius:6px; }
    .btn { display:inline-block; background:linear-gradient(135deg,#2563ab,#7c3aed); color:white!important; text-decoration:none; padding:12px 28px; border-radius:8px; font-size:14px; font-weight:600; margin:16px 0; }
    .warning-box { background:#fffbeb; border:1px solid #fcd34d; border-radius:8px; padding:12px 16px; margin:16px 0; font-size:13px; color:#92400e; }
    .success-box { background:#f0fdf4; border:1px solid #86efac; border-radius:8px; padding:12px 16px; margin:16px 0; font-size:13px; color:#166534; }
    .info-box  { background:#eff6ff; border:1px solid #93c5fd; border-radius:8px; padding:12px 16px; margin:16px 0; font-size:13px; color:#1e40af; }
    .perms { list-style:none; }
    .perms li { font-size:13px; color:#374151; padding:6px 0; border-bottom:1px solid #f1f5f9; display:flex; align-items:center; gap:8px; }
    .perms li:last-child { border-bottom:none; }
    .footer { background:#f8fafc; border-top:1px solid #e2e8f0; border-radius:0 0 12px 12px; padding:18px 32px; text-align:center; }
    .footer p { font-size:12px; color:#94a3b8; }
  </style>
</head>
<body>
<div class="container">
  <div class="header">
    <div class="header-icon">🎓</div>
    <h1>Campus Hub</h1>
    <p>${college()} — Student Club Management</p>
  </div>
  <div class="body">
    <h2 style="font-size:18px;color:#1e293b;margin-bottom:16px;">${title}</h2>
    ${body}
    <p style="margin-top:20px;">
      <a href="${appUrl()}" class="btn">→ Open Campus Hub</a>
    </p>
  </div>
  <div class="footer">
    <p>This is an automated email from Campus Hub, ${college()}.</p>
    <p style="margin-top:4px;">Do not reply to this email.</p>
  </div>
</div>
</body>
</html>`;

// ── Send helpers ─────────────────────────────────────────────
const sendMail = async (to, subject, html) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS ||
      process.env.EMAIL_USER === 'your_gmail@gmail.com') {
    console.log(`📧 [EMAIL SKIPPED - not configured]\n   To: ${to}\n   Subject: ${subject}`);
    return { skipped: true };
  }
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || `Campus Hub <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`📧 Email sent to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error(`📧 Email failed to ${to}:`, err.message);
    return { error: err.message };
  }
};

// ── Email Templates ──────────────────────────────────────────

// 1. Student registration request submitted (to student)
const sendRegistrationReceived = async (to, name) => {
  const html = baseTemplate('Registration Request Received', `
    <p>Hi <strong>${name}</strong>,</p>
    <p>Your registration request for <strong>Campus Hub</strong> has been received successfully.</p>
    <div class="info-box">⏳ Your request is currently <strong>pending approval</strong> from the Admin. You will receive another email once your account is approved.</div>
    <p>Once approved, you will be able to:</p>
    <ul class="perms">
      <li>🏛️ Browse and join clubs</li>
      <li>📅 Register for events</li>
      <li>🎯 Track your participation</li>
    </ul>
  `);
  return sendMail(to, 'Registration Request Received — Campus Hub', html);
};

// 2. Student approved — send credentials
const sendStudentApproved = async (to, name, password) => {
  const html = baseTemplate('🎉 Your Account Has Been Approved!', `
    <p>Hi <strong>${name}</strong>,</p>
    <p>Great news! Your registration request has been <strong>approved</strong> by the Admin. Your Campus Hub account is now active.</p>
    <div class="creds-box">
      <div class="label">Your Login Credentials</div>
      <div class="cred-row"><span class="cred-key">Email</span><span class="cred-val">${to}</span></div>
      <div class="cred-row"><span class="cred-key">Password</span><span class="cred-val">${password}</span></div>
      <div class="cred-row"><span class="cred-key">Role</span><span class="cred-val">Student</span></div>
    </div>
    <div class="warning-box">⚠️ Please change your password after your first login for security.</div>
    <p>You can now log in and start joining clubs and registering for events!</p>
  `);
  return sendMail(to, 'Account Approved — Your Campus Hub Credentials', html);
};

// 3. Student rejected
const sendStudentRejected = async (to, name, reason) => {
  const html = baseTemplate('Registration Request Update', `
    <p>Hi <strong>${name}</strong>,</p>
    <p>We regret to inform you that your registration request for Campus Hub has been <strong>reviewed and not approved</strong> at this time.</p>
    ${reason ? `<div class="warning-box">📝 Reason: ${reason}</div>` : ''}
    <p>If you believe this is a mistake, please contact the Student Affairs Office or your department coordinator.</p>
  `);
  return sendMail(to, 'Registration Request Update — Campus Hub', html);
};

// 4. Convenor account created — send credentials
const sendConvenorCredentials = async (to, name, password, clubName) => {
  const html = baseTemplate('🎯 You Have Been Appointed as Club Convenor', `
    <p>Hi <strong>${name}</strong>,</p>
    <p>Congratulations! You have been appointed as the <strong>Convenor of ${clubName || 'your club'}</strong> on Campus Hub for the academic year ${new Date().getFullYear()}-${new Date().getFullYear() + 1}.</p>
    <div class="creds-box">
      <div class="label">Your Login Credentials</div>
      <div class="cred-row"><span class="cred-key">Email</span><span class="cred-val">${to}</span></div>
      <div class="cred-row"><span class="cred-key">Password</span><span class="cred-val">${password}</span></div>
      <div class="cred-row"><span class="cred-key">Role</span><span class="cred-val">Convenor</span></div>
      ${clubName ? `<div class="cred-row"><span class="cred-key">Club</span><span class="cred-val">${clubName}</span></div>` : ''}
    </div>
    <div class="warning-box">⚠️ Please change your password after your first login.</div>
    <p>As a Convenor, you can:</p>
    <ul class="perms">
      <li>📅 Add and delete events for your club</li>
      <li>👥 View all your club members</li>
      <li>✕ Remove members from your club</li>
      <li>🔒 You can only manage your own club</li>
    </ul>
    <div class="success-box">✅ Your club dashboard is ready. Log in to get started!</div>
  `);
  return sendMail(to, `You Are Now Convenor of ${clubName || 'Your Club'} — Campus Hub`, html);
};

// 5. Convenor assigned to a new club
const sendConvenorAssigned = async (to, name, clubName) => {
  const html = baseTemplate(`🏛️ Club Assignment: ${clubName}`, `
    <p>Hi <strong>${name}</strong>,</p>
    <p>You have been assigned as the Convenor of <strong>${clubName}</strong> on Campus Hub.</p>
    <div class="success-box">✅ You can now manage <strong>${clubName}</strong> — add events, view members, and more from your "My Club" page.</div>
  `);
  return sendMail(to, `Club Assignment Update — ${clubName}`, html);
};

module.exports = {
  sendRegistrationReceived,
  sendStudentApproved,
  sendStudentRejected,
  sendConvenorCredentials,
  sendConvenorAssigned,
};