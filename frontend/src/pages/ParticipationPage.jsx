import { useState, useEffect } from 'react';
import toast from '../utils/toast';
import { getMyParticipation } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
};

export default function ParticipationPage() {
  const { userInfo } = useAuth();
  const [data, setData] = useState({ clubsJoined: [], eventsRegistered: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyParticipation()
      .then(({ data }) => setData(data))
      .catch(() => toast.error('Failed to load participation data'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-spinner"><div className="spinner" /><span>Loading your activity...</span></div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🎯 My Participation</h1>
        <p className="page-subtitle">Track your clubs and event registrations</p>
      </div>

      {/* Summary badges */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '28px', flexWrap: 'wrap' }}>
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: '10px', padding: '16px 24px',
          display: 'flex', alignItems: 'center', gap: '12px',
        }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: '12px',
            background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px',
          }}>🏛️</div>
          <div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent)', lineHeight: 1 }}>
              {data.clubsJoined.length}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Clubs Joined</div>
          </div>
        </div>
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: '10px', padding: '16px 24px',
          display: 'flex', alignItems: 'center', gap: '12px',
        }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: '12px',
            background: 'linear-gradient(135deg, var(--success), #16a34a)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px',
          }}>📅</div>
          <div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--success)', lineHeight: 1 }}>
              {data.eventsRegistered.length}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Events Registered</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Clubs Joined */}
        <div>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '16px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🏛️ Clubs Joined
            <span className="badge badge-blue">{data.clubsJoined.length}</span>
          </h2>
          {data.clubsJoined.length === 0 ? (
            <div className="card">
              <div className="empty-state" style={{ padding: '32px' }}>
                <div className="empty-state-icon">🏛️</div>
                <div className="empty-state-text">You haven't joined any clubs yet.</div>
                <div style={{ marginTop: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Visit the <strong>Clubs</strong> page to join!
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {data.clubsJoined.map((club) => (
                <div key={club._id} className="card" style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '40px', height: '40px', borderRadius: '10px', flexShrink: 0,
                      background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px',
                    }}>🏛️</div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{club.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px', lineHeight: 1.5 }}>
                        {club.description}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Events Registered */}
        <div>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '16px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            📅 Events Registered
            <span className="badge badge-green">{data.eventsRegistered.length}</span>
          </h2>
          {data.eventsRegistered.length === 0 ? (
            <div className="card">
              <div className="empty-state" style={{ padding: '32px' }}>
                <div className="empty-state-icon">📅</div>
                <div className="empty-state-text">You haven't registered for any events.</div>
                <div style={{ marginTop: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Join a club first, then register for events!
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {data.eventsRegistered.map((event) => {
                const upcoming = new Date(event.date) >= new Date();
                return (
                  <div key={event._id} className="card" style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{event.name}</div>
                      {upcoming
                        ? <span className="badge badge-green" style={{ fontSize: '0.65rem' }}>Upcoming</span>
                        : <span className="badge" style={{ fontSize: '0.65rem', background: 'var(--bg-secondary)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>Past</span>
                      }
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', gap: '6px' }}>
                        <span>🏛️</span><span>{event.club?.name}</span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', gap: '6px' }}>
                        <span>📆</span><span>{formatDate(event.date)}</span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', gap: '6px' }}>
                        <span>📍</span><span>{event.venue}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
