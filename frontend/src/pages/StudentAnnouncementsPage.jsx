import { useEffect, useState } from 'react';
import toast from '../utils/toast';
import { getMyAnnouncements } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function StudentAnnouncementsPage() {
  const { userInfo } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const storageKey = userInfo?._id ? `dismissedAnnouncements:${userInfo._id}` : null;

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const { data } = await getMyAnnouncements();
        setAnnouncements(data || []);
        if (storageKey) {
          const ids = (data || []).map((item) => String(item._id));
          localStorage.setItem(storageKey, JSON.stringify(ids));
          window.dispatchEvent(new Event('announcementsRead'));
        }
      } catch {
        toast.error('Failed to load announcements');
      } finally {
        setLoading(false);
      }
    };

    fetchAnnouncements();
  }, [storageKey]);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📢 Announcements</h1>
        <p className="page-subtitle">Messages from the clubs you have joined</p>
      </div>

      {loading ? (
        <div className="loading-spinner"><div className="spinner"/><span>Loading announcements...</span></div>
      ) : announcements.length === 0 ? (
        <div className="card">
          <div className="empty-state" style={{ padding: '36px' }}>
            <div className="empty-state-icon">📢</div>
            <div className="empty-state-text">No announcements yet</div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {announcements.map((announcement) => (
            <div key={announcement._id} className="card" style={{ padding: '18px', borderColor: 'rgba(59,130,246,0.25)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                <div style={{ width: '44px', height: '44px', flexShrink: 0, borderRadius: '10px', background: 'var(--accent-glow)', color: 'var(--accent)', border: '1px solid rgba(59,130,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                  📢
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginBottom: '8px', flexWrap: 'wrap' }}>
                    <div>
                      <div className="badge badge-blue" style={{ marginBottom: '8px' }}>
                        {announcement.club?.name || 'Club'} announcement
                      </div>
                      <h3 style={{ fontSize: '1rem', lineHeight: 1.35, fontWeight: 800 }}>
                        {announcement.title}
                      </h3>
                    </div>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      {new Date(announcement.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>
                    {announcement.message}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
