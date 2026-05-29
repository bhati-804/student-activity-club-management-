import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMyAnnouncements, getRequestCounts } from '../utils/api';

const adminNav = [
  { to: '/dashboard',   icon: '⊞',  label: 'Dashboard' },
  { to: '/approvals',   icon: '📋', label: 'Approvals', badge: true },
  { to: '/students',    icon: '👥', label: 'Students' },
  { to: '/convenors',   icon: '🎯', label: 'Convenors' },
  { to: '/clubs',       icon: '🏛️', label: 'Clubs' },
  { to: '/events',      icon: '📅', label: 'Events' },
];
const convenorNav = [
  { to: '/dashboard',   icon: '⊞',  label: 'Dashboard' },
  { to: '/my-club',     icon: '🏛️', label: 'My Club' },
  { to: '/announcements', icon: '📢', label: 'Announcement' },
  { to: '/events',      icon: '📅', label: 'Events' },
];
const studentNav = [
  { to: '/dashboard',    icon: '⊞',  label: 'Dashboard' },
  { to: '/clubs',        icon: '🏛️', label: 'Clubs' },
  { to: '/events',       icon: '📅', label: 'Events' },
  { to: '/announcements',icon: '📢', label: 'Announcements', announcementBadge: true },
  { to: '/participation',icon: '🎯', label: 'My Participation' },
];

const roleColors = {
  admin:    { from: '#ef4444', to: '#f97316', badge: 'badge-yellow', label: 'Super Admin' },
  convenor: { from: '#8b5cf6', to: '#6366f1', badge: 'badge-purple', label: 'Convenor' },
  student:  { from: '#3b82f6', to: '#8b5cf6', badge: 'badge-blue',   label: 'Student' },
};

export default function Layout({ children }) {
  const { userInfo, logoutUser } = useAuth();
  const navigate = useNavigate();
  const [pendingCount, setPendingCount] = useState(0);
  const [announcementQueue, setAnnouncementQueue] = useState([]);
  const nav = userInfo?.role === 'admin' ? adminNav : userInfo?.role === 'convenor' ? convenorNav : studentNav;
  const rc  = roleColors[userInfo?.role] || roleColors.student;

  useEffect(() => {
    if (userInfo?.role === 'admin') {
      getRequestCounts().then(({ data }) => setPendingCount(data.pending)).catch(() => {});
      const interval = setInterval(() => {
        getRequestCounts().then(({ data }) => setPendingCount(data.pending)).catch(() => {});
      }, 30000); // refresh every 30s
      return () => clearInterval(interval);
    }
  }, [userInfo]);

  useEffect(() => {
    if (userInfo?.role !== 'student') {
      setAnnouncementQueue([]);
      return;
    }

    const storageKey = `dismissedAnnouncements:${userInfo._id}`;
    const loadAnnouncements = async () => {
      try {
        const dismissed = JSON.parse(localStorage.getItem(storageKey) || '[]');
        const dismissedSet = new Set(dismissed);
        const { data } = await getMyAnnouncements();
        setAnnouncementQueue((data || []).filter((item) => !dismissedSet.has(String(item._id))));
      } catch {}
    };

    loadAnnouncements();
    const interval = setInterval(loadAnnouncements, 30000);
    window.addEventListener('announcementsRead', loadAnnouncements);
    window.addEventListener('storage', loadAnnouncements);

    return () => {
      clearInterval(interval);
      window.removeEventListener('announcementsRead', loadAnnouncements);
      window.removeEventListener('storage', loadAnnouncements);
    };
  }, [userInfo]);

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <aside style={{ width: '240px', flexShrink: 0, background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column' }}>
        {/* Logo */}
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg, var(--accent), var(--accent2))', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', flexShrink: 0 }}>🎓</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', lineHeight: 1.2 }}>Campus Hub</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Club Manager</div>
            </div>
          </div>
        </div>

        {/* User info */}
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '38px', height: '38px', background: `linear-gradient(135deg, ${rc.from}, ${rc.to})`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem', color: 'white', flexShrink: 0 }}>
              {userInfo?.name?.charAt(0).toUpperCase()}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{userInfo?.name}</div>
              <span className={`badge ${rc.badge}`} style={{ fontSize: '0.65rem', padding: '2px 8px' }}>{rc.label}</span>
            </div>
          </div>
          {userInfo?.role === 'convenor' && (
            <div style={{ marginTop: '8px', background: userInfo.managingClub ? 'var(--accent2-glow)' : 'rgba(245,158,11,0.1)', border: `1px solid ${userInfo.managingClub ? 'rgba(139,92,246,0.3)' : 'rgba(245,158,11,0.3)'}`, borderRadius: '6px', padding: '6px 10px', fontSize: '0.74rem', color: userInfo.managingClub ? 'var(--accent2)' : 'var(--warning)' }}>
              {userInfo.managingClub ? `🏛️ ${userInfo.managingClub.name}` : '⚠️ No club assigned yet'}
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px', overflowY: 'auto' }}>
          <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', padding: '0 8px', marginBottom: '8px' }}>Navigation</div>
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '10px 12px', borderRadius: '8px', textDecoration: 'none',
              fontSize: '0.875rem', fontWeight: isActive ? 600 : 400,
              color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
              background: isActive ? 'var(--accent-glow)' : 'transparent',
              border: isActive ? '1px solid rgba(59,130,246,0.3)' : '1px solid transparent',
              marginBottom: '4px', transition: 'all 0.15s',
            })}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1rem' }}>{item.icon}</span>{item.label}
              </span>
              {item.badge && pendingCount > 0 && (
                <span style={{ background: '#ef4444', color: 'white', borderRadius: '99px', padding: '1px 7px', fontSize: '0.7rem', fontWeight: 700, minWidth: '20px', textAlign: 'center' }}>
                  {pendingCount}
                </span>
              )}
              {item.announcementBadge && announcementQueue.length > 0 && (
                <span style={{ background: '#3b82f6', color: 'white', borderRadius: '99px', padding: '1px 7px', fontSize: '0.7rem', fontWeight: 700, minWidth: '20px', textAlign: 'center' }}>
                  {announcementQueue.length}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
          <button onClick={() => { logoutUser(); navigate('/login'); }}
            className="btn btn-outline btn-full"
            style={{ justifyContent: 'flex-start', gap: '10px', color: 'var(--danger)', borderColor: 'var(--danger)' }}>
            <span>🚪</span> Sign Out
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, overflow: 'auto', padding: '32px', background: 'var(--bg-primary)' }}>
        <div className="animate-in">{children}</div>
      </main>
    </div>
  );
}
