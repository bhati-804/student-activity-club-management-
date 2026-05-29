import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from '../utils/toast';
import { login } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const demos = [
  { label: '👑 Super Admin', email: 'admin@college.com',  password: 'admin123',   color: '#f97316' },
  { label: '🎯 Convenor',    email: 'amit@college.com',   password: 'conv123',    color: '#8b5cf6' },
  { label: '🎒 Student',     email: 'rahul@student.com',  password: 'student123', color: '#3b82f6' },
];

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error('Please fill in all fields'); return; }
    setLoading(true);
    try {
      const { data } = await login(form);
      loginUser(data);
      toast.success(`Welcome, ${data.name}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: '-200px', left: '-200px', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-200px', right: '-200px', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div className="animate-in" style={{ width: '100%', maxWidth: '420px' }}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ width: '64px', height: '64px', background: 'linear-gradient(135deg, var(--accent), var(--accent2))', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', margin: '0 auto 14px', boxShadow: '0 8px 32px rgba(59,130,246,0.3)' }}>🎓</div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.5px' }}>Campus Hub</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '4px' }}>Student Club Management System</p>
        </div>

        <div className="card" style={{ padding: '28px' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '20px' }}>Sign In to Continue</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-input" placeholder="you@college.com" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label className="form-label">Password</label>
              <input type="password" className="form-input" placeholder="••••••••" value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Signing in...</> : '→ Sign In'}
            </button>
          </form>
        </div>

        {/* Register link for students */}
        <div style={{ marginTop: '12px', background: 'linear-gradient(135deg, rgba(34,197,94,0.08), rgba(59,130,246,0.08))', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 'var(--radius)', padding: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '10px' }}>
            🎒 New student? Request an account below
          </div>
          <Link to="/register" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--success)', color: 'white', textDecoration: 'none', padding: '9px 20px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600, transition: 'all 0.2s' }}>
            📝 Register as Student
          </Link>
        </div>

        {/* Demo logins */}
        <div style={{ marginTop: '12px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '16px' }}>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, marginBottom: '10px' }}>Quick Demo Login</div>
          <div style={{ display: 'flex', gap: '6px' }}>
            {demos.map((d) => (
              <button key={d.label} onClick={() => setForm({ email: d.email, password: d.password })}
                className="btn btn-outline btn-sm" style={{ flex: 1, justifyContent: 'center', fontSize: '0.72rem', borderColor: d.color, color: d.color }}>
                {d.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
