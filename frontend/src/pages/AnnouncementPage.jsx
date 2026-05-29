import { useEffect, useState } from 'react';
import toast from '../utils/toast';
import { createAnnouncement, getMyAnnouncements } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function AnnouncementPage() {
  const { userInfo } = useAuth();
  const [form, setForm] = useState({ title: '', message: '' });
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const clubName = userInfo?.managingClub?.name || 'your club';

  const fetchAnnouncements = async () => {
    try {
      const { data } = await getMyAnnouncements();
      setAnnouncements(data || []);
    } catch {
      toast.error('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAnnouncements(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) {
      toast.error('Title and message are required');
      return;
    }

    setPosting(true);
    try {
      const { data } = await createAnnouncement(form);
      setAnnouncements((current) => [data, ...current]);
      setForm({ title: '', message: '' });
      toast.success('Announcement sent to club members');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send announcement');
    } finally {
      setPosting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📢 Announcement</h1>
        <p className="page-subtitle">Send popup messages to students who joined {clubName}</p>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Announcement Title</label>
            <input
              className="form-input"
              maxLength={120}
              placeholder="e.g. Event schedule updated"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Message</label>
            <textarea
              className="form-input"
              maxLength={1000}
              rows={5}
              placeholder="Write the announcement for your club members"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              style={{ resize: 'vertical', minHeight: '130px' }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {form.message.length}/1000 characters
            </span>
            <button className="btn btn-primary" type="submit" disabled={posting}>
              {posting ? 'Sending...' : '📢 Send Announcement'}
            </button>
          </div>
        </form>
      </div>

      <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '14px' }}>Recent Announcements</h3>
      {loading ? (
        <div className="loading-spinner"><div className="spinner"/><span>Loading announcements...</span></div>
      ) : announcements.length === 0 ? (
        <div className="card">
          <div className="empty-state" style={{ padding: '32px' }}>
            <div className="empty-state-icon">📢</div>
            <div className="empty-state-text">No announcements sent yet</div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {announcements.map((announcement) => (
            <div key={announcement._id} className="card" style={{ padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginBottom: '8px', flexWrap: 'wrap' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>{announcement.title}</h4>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  {new Date(announcement.createdAt).toLocaleString()}
                </span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', whiteSpace: 'pre-wrap' }}>
                {announcement.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
