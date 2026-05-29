import { useState, useEffect } from 'react';
import { getDashboardStats } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ icon, label, value, color, delay }) => (
  <div className="card animate-in" style={{ animationDelay: delay, position: 'relative', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', top: 0, right: 0, width: '80px', height: '80px', background: `radial-gradient(circle at top right, ${color}20, transparent 70%)`, pointerEvents: 'none' }} />
    <div style={{ fontSize: '1.8rem', marginBottom: '12px' }}>{icon}</div>
    <div style={{ fontSize: '2.5rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color, lineHeight: 1, marginBottom: '6px' }}>
      {value === null ? <span className="spinner" style={{ width: 28, height: 28, borderTopColor: color }} /> : value}
    </div>
    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</div>
  </div>
);

const roleInfo = {
  admin: {
    icon: '👑', title: 'Super Admin Dashboard', subtitle: 'Manage students, convenors, clubs and events',
    color: '#f97316',
    tips: [
      { icon: '👥', text: 'Add students and convenors from the Students and Convenors pages' },
      { icon: '🎯', text: 'Assign a convenor to each club so they can manage it' },
      { icon: '🏛️', text: 'Create clubs and delete them with all related data' },
      { icon: '📅', text: 'Create events for any club, or let convenors handle it' },
    ],
  },
  convenor: {
    icon: '🎯', title: 'Convenor Dashboard', subtitle: 'Manage your club and its events',
    color: '#8b5cf6',
    tips: [
      { icon: '🏛️', text: 'Visit My Club to view your club members' },
      { icon: '📅', text: 'Add or delete events for your club only' },
      { icon: '👤', text: 'Remove members from your club if needed' },
      { icon: '⚠️', text: 'You cannot manage other clubs or their events' },
    ],
  },
  student: {
    icon: '🎒', title: 'Student Dashboard', subtitle: 'Explore clubs and events on campus',
    color: '#3b82f6',
    tips: [
      { icon: '🏛️', text: 'Join clubs you are interested in' },
      { icon: '📅', text: 'Register for events — but join the club first!' },
      { icon: '🎯', text: 'Track your activity in My Participation' },
    ],
  },
};

export default function DashboardPage() {
  const { userInfo } = useAuth();
  const [stats, setStats] = useState({ totalStudents: null, totalClubs: null, totalEvents: null });
  const role = userInfo?.role || 'student';
  const info = roleInfo[role];

  useEffect(() => {
    getDashboardStats().then(({ data }) => setStats(data)).catch(() => setStats({ totalStudents: 0, totalClubs: 0, totalEvents: 0 }));
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{info.icon} {info.title}</h1>
        <p className="page-subtitle">{info.subtitle}</p>
      </div>

      <div className="stats-grid">
        <StatCard icon="👥" label="Total Students"  value={stats.totalStudents} color="var(--accent)"  delay="0ms" />
        <StatCard icon="🏛️" label="Total Clubs"    value={stats.totalClubs}    color="var(--accent2)" delay="80ms" />
        <StatCard icon="📅" label="Total Events"   value={stats.totalEvents}   color="var(--success)" delay="160ms" />
      </div>

      <div className="card" style={{ background: `linear-gradient(135deg, ${info.color}10, rgba(139,92,246,0.08))`, border: `1px solid ${info.color}30` }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
          <div style={{ width: '52px', height: '52px', flexShrink: 0, background: `linear-gradient(135deg, ${info.color}, var(--accent2))`, borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>{info.icon}</div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '12px' }}>Quick Guide — {role === 'admin' ? 'Super Admin' : role === 'convenor' ? 'Convenor' : 'Student'}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px,1fr))', gap: '8px' }}>
              {info.tips.map((t, i) => (
                <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', background: 'rgba(255,255,255,0.04)', borderRadius: '8px', padding: '10px 12px', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <span style={{ fontSize: '1rem', flexShrink: 0 }}>{t.icon}</span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{t.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};