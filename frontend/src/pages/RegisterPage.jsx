'EOF'
import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from '../utils/toast';
import { submitRegistration } from '../utils/api';

const departments = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Chemical Engineering',
  'Biotechnology',
  'MBA', 'MCA', 'Other',
];
const years = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate'];

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', rollNumber: '', department: '', year: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.rollNumber || !form.department || !form.year) {
      toast.error('Please fill all required fields'); return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      toast.error('Please enter a valid email address'); return;
    }
    setLoading(true);
    try {
      await submitRegistration(form);
      setSubmitted(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed. Please try again.');
    } finally { setLoading(false); }
  };

  if (submitted) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="animate-in" style={{ textAlign: 'center', maxWidth: '440px' }}>
        <div style={{ width: '80px', height: '80px', background: 'linear-gradient(135deg, var(--success), #16a34a)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '36px', margin: '0 auto 24px', boxShadow: '0 8px 32px rgba(34,197,94,0.3)' }}>✓</div>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '12px' }}>Request Submitted!</h1>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '24px' }}>
          Your registration request has been submitted successfully. The Admin will review your request and you will receive an <strong>email notification</strong> once it's approved.
        </p>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '20px', marginBottom: '24px', textAlign: 'left' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>What Happens Next</div>
          {[
            { icon: '📧', text: 'You\'ll get an email confirming your request was received' },
            { icon: '⏳', text: 'Admin reviews your details (usually within 24 hours)' },
            { icon: '✅', text: 'On approval, your login credentials are emailed to you' },
            { icon: '🎓', text: 'Login and start joining clubs and events!' },
          ].map((s, i) => (
            <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '10px' }}>
              <span style={{ fontSize: '1rem', flexShrink: 0 }}>{s.icon}</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{s.text}</span>
            </div>
          ))}
        </div>
        <Link to="/login" className="btn btn-primary btn-full" style={{ display: 'flex', justifyContent: 'center', textDecoration: 'none' }}>
          ← Back to Login
        </Link>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: '-200px', right: '-200px', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(34,197,94,0.07) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-200px', left: '-200px', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(59,130,246,0.07) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div className="animate-in" style={{ width: '100%', maxWidth: '500px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ width: '60px', height: '60px', background: 'linear-gradient(135deg, var(--success), #16a34a)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', margin: '0 auto 14px', boxShadow: '0 8px 24px rgba(34,197,94,0.3)' }}>🎓</div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Student Registration</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '4px' }}>Campus Hub — Request an Account</p>
        </div>

        <div className="card" style={{ padding: '28px' }}>
          {/* Info banner */}
          <div style={{ background: 'var(--accent-glow)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: '8px', padding: '12px 14px', marginBottom: '22px', fontSize: '0.82rem', color: '#93c5fd', lineHeight: 1.6 }}>
            ℹ️ Fill the form below to request a student account. After Admin approval, your <strong>login credentials will be emailed</strong> to you.
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group" style={{ gridColumn: '1/-1', marginBottom: 0 }}>
                <label className="form-label">Full Name <span style={{ color: 'var(--danger)' }}>*</span></label>
                <input className="form-input" placeholder="e.g. Rahul Sharma" value={form.name} onChange={set('name')} />
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1', marginBottom: 0 }}>
                <label className="form-label">Email Address <span style={{ color: 'var(--danger)' }}>*</span></label>
                <input type="email" className="form-input" placeholder="your.email@gmail.com" value={form.email} onChange={set('email')} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Roll Number <span style={{ color: 'var(--danger)' }}>*</span></label>
                <input className="form-input" placeholder="e.g. CS21001" value={form.rollNumber} onChange={set('rollNumber')} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Phone Number</label>
                <input type="tel" className="form-input" placeholder="10-digit number" value={form.phone} onChange={set('phone')} />
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1', marginBottom: 0 }}>
                <label className="form-label">Department <span style={{ color: 'var(--danger)' }}>*</span></label>
                <select className="form-input" value={form.department} onChange={set('department')}>
                  <option value="">-- Select Department --</option>
                  {departments.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1', marginBottom: '6px' }}>
                <label className="form-label">Year of Study <span style={{ color: 'var(--danger)' }}>*</span></label>
                <select className="form-input" value={form.year} onChange={set('year')}>
                  <option value="">-- Select Year --</option>
                  {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-success btn-full" disabled={loading} style={{ marginTop: '16px' }}>
              {loading ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, borderTopColor: 'white' }} /> Submitting...</> : '→ Submit Registration Request'}
            </button>
          </form>
        </div>

        <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>Sign In →</Link>
        </div>
      </div>
    </div>
  );
}
