import { useState, useEffect } from 'react';
import { getDashboardStats } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ icon, label, value, color, delay }) => (
  <div className="card animate-in" style={{
    animationDelay: delay,
    position: 'relative',
    overflow: 'hidden',
  }}>
    <div style={{
      position: 'absolute', top: 0, right: 0,
      width: '80px', height: '80px',
      background: `radial-gradient(circle at top right, ${color}20, transparent 70%)`,
      pointerEvents: 'none',
    }} />
    <div style={{ fontSize: '1.8rem', marginBottom: '12px' }}>{icon}</div>
    <div style={{
      fontSize: '2.5rem', fontWeight: 800,
      fontFamily: 'var(--font-mono)',
      color: color,
      lineHeight: 1,
      marginBottom: '6px',
    }}>
      {value === null ? <span className="spinner" style={{ width: 28, height: 28, borderTopColor: color }} /> : value}
    </div>
    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
      {label}
    </div>
  </div>
);

export default function DashboardPage() {
  const { userInfo } = useAuth();
  const [stats, setStats] = useState({ totalStudents: null, totalClubs: null, totalEvents: null });

  useEffect(() => {
    getDashboardStats()
      .then(({ data }) => setStats(data))
      .catch(() => setStats({ totalStudents: 0, totalClubs: 0, totalEvents: 0 }));
  }, []);

  const isAdmin = userInfo?.role === 'admin';

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          {isAdmin ? '⚙️ Admin Dashboard' : '🏠 Dashboard'}
        </h1>
        <p className="page-subtitle">
          {isAdmin
            ? 'Manage students, clubs, and events'
            : `Welcome back, ${userInfo?.name}! Here's what's happening on campus.`}
        </p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <StatCard
          icon="👥"
          label="Total Students"
          value={stats.totalStudents}
          color="var(--accent)"
          delay="0ms"
        />
        <StatCard
          icon="🏛️"
          label="Total Clubs"
          value={stats.totalClubs}
          color="var(--accent2)"
          delay="80ms"
        />
        <StatCard
          icon="📅"
          label="Total Events"
          value={stats.totalEvents}
          color="var(--success)"
          delay="160ms"
        />
      </div>

      {/* Welcome Card */}
      <div className="card" style={{
        background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(139,92,246,0.1))',
        border: '1px solid rgba(59,130,246,0.2)',
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
          <div style={{
            width: '52px', height: '52px', flexShrink: 0,
            background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
            borderRadius: '14px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '24px',
          }}>
            {isAdmin ? '👑' : '🎒'}
          </div>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '6px' }}>
              {isAdmin ? 'Admin Control Panel' : 'Your Campus Portal'}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.7 }}>
              {isAdmin ? (
                <>Use the sidebar to manage <strong>Students</strong>, create and delete <strong>Clubs</strong>, and organize <strong>Events</strong>. You can view members in each club and participants in each event.</>
              ) : (
                <>Browse available <strong>Clubs</strong> and join the ones you're interested in. Once you're a member, you can <strong>Register for Events</strong> organized by that club. Track your activity in <strong>My Participation</strong>.</>
              )}
            </p>
            {!isAdmin && (
              <div className="alert alert-info" style={{ marginTop: '12px', marginBottom: 0 }}>
                💡 <strong>Tip:</strong> You must join a club before you can register for its events.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}