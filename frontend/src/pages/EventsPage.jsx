import { useState, useEffect } from 'react';
import toast from '../utils/toast';
import { getEvents, addEvent, deleteEvent, registerEvent, unregisterEvent, getClubs } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
};

const isUpcoming = (dateStr) => new Date(dateStr) >= new Date();

export default function EventsPage() {
  const { userInfo } = useAuth();
  const isAdmin = userInfo?.role === 'admin';

  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', club: '', date: '', venue: '', description: '' });
  const [adding, setAdding] = useState(false);
  const [actionId, setActionId] = useState(null);

  const fetchAll = async () => {
    try {
      const [evRes, clRes] = await Promise.all([getEvents(), getClubs()]);
      setEvents(evRes.data);
      setClubs(clRes.data);
    } catch {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const isRegistered = (event) =>
    event.participants?.some((p) => (p._id || p) === userInfo?._id);

  const handleAddEvent = async (e) => {
    e.preventDefault();
    if (!form.name || !form.club || !form.date || !form.venue || !form.description) {
      toast.error('All fields are required'); return;
    }
    setAdding(true);
    try {
      await addEvent(form);
      toast.success(`Event "${form.name}" created!`);
      setForm({ name: '', club: '', date: '', venue: '', description: '' });
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create event');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete event "${name}"?`)) return;
    setActionId(id);
    try {
      await deleteEvent(id);
      toast.success(`Event "${name}" deleted`);
      setEvents((prev) => prev.filter((ev) => ev._id !== id));
    } catch {
      toast.error('Failed to delete event');
    } finally {
      setActionId(null);
    }
  };

  const handleRegister = async (id, name) => {
    setActionId(id);
    try {
      await registerEvent(id);
      toast.success(`Registered for "${name}"!`);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to register');
    } finally {
      setActionId(null);
    }
  };

  const handleUnregister = async (id, name) => {
    if (!window.confirm(`Unregister from "${name}"?`)) return;
    setActionId(id);
    try {
      await unregisterEvent(id);
      toast.success(`Unregistered from "${name}"`);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to unregister');
    } finally {
      setActionId(null);
    }
  };

  // For student: check if they're a member of the event's club
  const isClubMember = (event) => {
    const clubId = event.club?._id || event.club;
    return clubs.some((c) => c._id === clubId && c.members?.some((m) => (m._id || m) === userInfo?._id));
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📅 Events</h1>
        <p className="page-subtitle">
          {isAdmin ? 'Organize and manage club events' : 'Discover and register for upcoming events'}
        </p>
      </div>

      {/* Admin Add Form */}
      {isAdmin && (
        <div className="card" style={{ marginBottom: '28px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '28px', height: '28px', background: 'var(--accent-glow)', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>+</span>
            Create New Event
          </h3>
          <form onSubmit={handleAddEvent}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Event Name</label>
                <input className="form-input" placeholder="e.g. Annual Hackathon" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Select Club *</label>
                <select className="form-input" value={form.club} onChange={(e) => setForm({ ...form, club: e.target.value })}>
                  <option value="">-- Select a Club --</option>
                  {clubs.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Date</label>
                <input type="date" className="form-input" value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Venue</label>
                <input className="form-input" placeholder="e.g. Seminar Hall, Block A" value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })} />
              </div>
              <div className="form-group" style={{ marginBottom: 0, gridColumn: '1 / -1' }}>
                <label className="form-label">Description</label>
                <input className="form-input" placeholder="Brief description of the event..." value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
            </div>
            <div style={{ marginTop: '16px' }}>
              <button type="submit" className="btn btn-primary" disabled={adding}>
                {adding ? <><span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> Creating...</> : '+ Create Event'}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="loading-spinner"><div className="spinner" /><span>Loading events...</span></div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📅</div>
          <div className="empty-state-text">No events yet. {isAdmin ? 'Create the first one!' : 'Check back later.'}</div>
        </div>
      ) : (
        <div className="grid-2">
          {events.map((event) => {
            const registered = isRegistered(event);
            const upcoming = isUpcoming(event.date);
            const memberOfClub = isClubMember(event);

            return (
              <div key={event._id} className="card" style={{
                borderColor: registered ? 'rgba(34,197,94,0.4)' : upcoming ? 'var(--border)' : 'rgba(255,255,255,0.05)',
                opacity: !upcoming && !isAdmin ? 0.7 : 1,
              }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '4px' }}>{event.name}</h3>
                    <span className="badge badge-blue" style={{ fontSize: '0.7rem' }}>
                      🏛️ {event.club?.name || 'Unknown Club'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                    {upcoming
                      ? <span className="badge badge-green" style={{ fontSize: '0.7rem' }}>Upcoming</span>
                      : <span className="badge" style={{ fontSize: '0.7rem', background: 'var(--bg-secondary)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>Past</span>
                    }
                    {registered && <span className="badge badge-green" style={{ fontSize: '0.65rem' }}>✓ Registered</span>}
                  </div>
                </div>

                {/* Details */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', gap: '8px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    <span>📆</span><span>{formatDate(event.date)}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    <span>📍</span><span>{event.venue}</span>
                  </div>
                </div>

                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.6 }}>
                  {event.description}
                </p>

                {/* Admin: Participants List */}
                {isAdmin && (
                  <>
                    <hr className="section-divider" />
                    <div style={{ marginBottom: '16px' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
                        Participants ({event.participants?.length || 0})
                      </div>
                      {event.participants?.length > 0 ? (
                        <div className="members-list">
                          {event.participants.map((p) => (
                            <div key={p._id} className="member-tag" title={p.email}>
                              {p.name}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No registrations yet</div>
                      )}
                    </div>
                  </>
                )}

                {/* Student: Club membership warning */}
                {!isAdmin && !memberOfClub && upcoming && (
                  <div className="alert alert-warning" style={{ fontSize: '0.78rem', marginBottom: '12px' }}>
                    ⚠️ Join <strong>{event.club?.name}</strong> club first to register
                  </div>
                )}

                {/* Action Buttons */}
                {isAdmin ? (
                  <button className="btn btn-danger btn-sm" style={{ marginLeft: 'auto', display: 'flex' }}
                    onClick={() => handleDelete(event._id, event.name)}
                    disabled={actionId === event._id}>
                    {actionId === event._id ? '...' : '🗑 Delete Event'}
                  </button>
                ) : upcoming ? (
                  !registered ? (
                    <button className="btn btn-success btn-sm btn-full"
                      onClick={() => handleRegister(event._id, event.name)}
                      disabled={actionId === event._id || !memberOfClub}
                      title={!memberOfClub ? `Join ${event.club?.name} first` : ''}>
                      {actionId === event._id ? '...' : '✓ Register for Event'}
                    </button>
                  ) : (
                    <button className="btn btn-outline btn-sm btn-full"
                      onClick={() => handleUnregister(event._id, event.name)}
                      disabled={actionId === event._id}
                      style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}>
                      {actionId === event._id ? '...' : '✕ Unregister'}
                    </button>
                  )
                ) : (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>This event has ended</div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
