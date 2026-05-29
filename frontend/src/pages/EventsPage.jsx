import { useState, useEffect } from 'react';
import toast from '../utils/toast';
import { getEvents, addEvent, deleteEvent, registerEvent, unregisterEvent, getClubs } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
const isUpcoming = (d) => new Date(d) >= new Date();

export default function EventsPage() {
  const { userInfo } = useAuth();
  const isAdmin = userInfo?.role === 'admin';
  const isConvenor = userInfo?.role === 'convenor';
  const isStudent = userInfo?.role === 'student';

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
      // Pre-select convenor's club
      if (isConvenor && userInfo?.managingClub) {
        const clubId = userInfo.managingClub._id || userInfo.managingClub;
        setForm(f => ({ ...f, club: String(clubId) }));
      }
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchAll(); }, []);

  const isRegistered = (ev) => ev.participants?.some(p => String(p._id || p) === String(userInfo?._id));
  const isClubMember = (ev) => {
    const clubId = String(ev.club?._id || ev.club);
    return clubs.some(c => String(c._id) === clubId && c.members?.some(m => String(m._id || m) === String(userInfo?._id)));
  };
  const canManageEvent = (ev) => {
    if (isAdmin) return true;
    if (isConvenor) return String(userInfo?.managingClub?._id || userInfo?.managingClub) === String(ev.club?._id || ev.club);
    return false;
  };

  // For convenor: only their club in dropdown
  const availableClubs = isConvenor
    ? clubs.filter(c => String(c._id) === String(userInfo?.managingClub?._id || userInfo?.managingClub))
    : clubs;

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.club || !form.date || !form.venue || !form.description) { toast.error('All fields required'); return; }
    setAdding(true);
    try {
      await addEvent(form);
      toast.success(`Event "${form.name}" created!`);
      setForm(f => ({ name: '', club: isConvenor ? f.club : '', date: '', venue: '', description: '' }));
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setAdding(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete event "${name}"?`)) return;
    setActionId(id);
    try { await deleteEvent(id); toast.success(`"${name}" deleted`); setEvents(p => p.filter(e => e._id !== id)); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setActionId(null); }
  };

  const handleRegister = async (id, name) => {
    setActionId(id);
    try { await registerEvent(id); toast.success(`Registered for "${name}"!`); fetchAll(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setActionId(null); }
  };

  const handleUnregister = async (id, name) => {
    if (!window.confirm(`Unregister from "${name}"?`)) return;
    setActionId(id);
    try { await unregisterEvent(id); toast.success(`Unregistered from "${name}"`); fetchAll(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setActionId(null); }
  };

  const showAddForm = isConvenor;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📅 Events</h1>
        <p className="page-subtitle">
          {isAdmin ? 'Manage all campus events' : isConvenor ? 'Manage events for your club' : 'Discover and register for upcoming events'}
        </p>
      </div>

      {showAddForm && (
        <div className="card" style={{ marginBottom: '28px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '18px' }}>➕ Create New Event</h3>
          <form onSubmit={handleAdd}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group" style={{marginBottom:0}}>
                <label className="form-label">Event Name</label>
                <input className="form-input" placeholder="e.g. Annual Hackathon" value={form.name} onChange={e => setForm({...form,name:e.target.value})} /></div>
              <div className="form-group" style={{marginBottom:0}}>
                <label className="form-label">Club {isConvenor && <span style={{color:'var(--accent2)',fontSize:'0.75rem'}}>(your club only)</span>}</label>
                <select className="form-input" value={form.club} onChange={e => setForm({...form,club:e.target.value})} disabled={isConvenor && availableClubs.length === 1}>
                  <option value="">-- Select Club --</option>
                  {availableClubs.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group" style={{marginBottom:0}}>
                <label className="form-label">Date</label>
                <input type="date" className="form-input" value={form.date} onChange={e => setForm({...form,date:e.target.value})} /></div>
              <div className="form-group" style={{marginBottom:0}}>
                <label className="form-label">Venue</label>
                <input className="form-input" placeholder="e.g. Seminar Hall" value={form.venue} onChange={e => setForm({...form,venue:e.target.value})} /></div>
              <div className="form-group" style={{marginBottom:0,gridColumn:'1/-1'}}>
                <label className="form-label">Description</label>
                <input className="form-input" placeholder="Brief event description..." value={form.description} onChange={e => setForm({...form,description:e.target.value})} /></div>
            </div>
            <div style={{marginTop:'14px'}}>
              <button type="submit" className="btn btn-primary" disabled={adding}>
                {adding ? '...' : '+ Create Event'}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="loading-spinner"><div className="spinner"/><span>Loading events...</span></div>
      ) : events.length === 0 ? (
        <div className="empty-state"><div className="empty-state-icon">📅</div><div className="empty-state-text">No events yet.</div></div>
      ) : (
        <div className="grid-2">
          {events.map((ev) => {
            const registered = isRegistered(ev);
            const upcoming = isUpcoming(ev.date);
            const memberOfClub = isClubMember(ev);
            const canManage = canManageEvent(ev);

            return (
              <div key={ev._id} className="card" style={{ borderColor: registered ? 'rgba(34,197,94,0.4)' : 'var(--border)', opacity: !upcoming && isStudent ? 0.75 : 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '4px' }}>{ev.name}</h3>
                    <span className="badge badge-blue" style={{fontSize:'0.7rem'}}>🏛️ {ev.club?.name}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                    {upcoming ? <span className="badge badge-green" style={{fontSize:'0.65rem'}}>Upcoming</span>
                              : <span className="badge" style={{fontSize:'0.65rem',background:'var(--bg-secondary)',color:'var(--text-muted)',border:'1px solid var(--border)'}}>Past</span>}
                    {registered && <span className="badge badge-green" style={{fontSize:'0.65rem'}}>✓ Registered</span>}
                  </div>
                </div>

                <div style={{display:'flex',flexDirection:'column',gap:'4px',marginBottom:'10px'}}>
                  <div style={{fontSize:'0.8rem',color:'var(--text-secondary)',display:'flex',gap:'6px'}}><span>📆</span><span>{formatDate(ev.date)}</span></div>
                  <div style={{fontSize:'0.8rem',color:'var(--text-secondary)',display:'flex',gap:'6px'}}><span>📍</span><span>{ev.venue}</span></div>
                </div>

                <p style={{fontSize:'0.85rem',color:'var(--text-secondary)',marginBottom:'12px',lineHeight:1.6}}>{ev.description}</p>

                {/* Admin/Convenor: Participants */}
                {(isAdmin || isConvenor) && canManage && (
                  <>
                    <hr className="section-divider" />
                    <div style={{marginBottom:'12px'}}>
                      <div style={{fontSize:'0.72rem',fontWeight:700,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:'6px'}}>
                        Participants ({ev.participants?.length || 0})
                      </div>
                      {ev.participants?.length > 0 ? (
                        <div className="members-list">
                          {ev.participants.map(p => <div key={p._id} className="member-tag" title={p.email}>{p.name}</div>)}
                        </div>
                      ) : <div style={{fontSize:'0.8rem',color:'var(--text-muted)'}}>No registrations yet</div>}
                    </div>
                  </>
                )}

                {/* Student: club warning */}
                {isStudent && !memberOfClub && upcoming && (
                  <div className="alert alert-warning" style={{fontSize:'0.78rem',marginBottom:'10px'}}>
                    ⚠️ Join <strong>{ev.club?.name}</strong> first to register
                  </div>
                )}

                {/* Action */}
                {isConvenor && canManage ? (
                  <button className="btn btn-danger btn-sm" style={{marginLeft:'auto',display:'flex'}}
                    onClick={() => handleDelete(ev._id, ev.name)} disabled={actionId === ev._id}>
                    {actionId === ev._id ? '...' : '🗑 Delete'}
                  </button>
                ) : isStudent && upcoming ? (
                  !registered ? (
                    <button className="btn btn-success btn-sm btn-full" onClick={() => handleRegister(ev._id, ev.name)} disabled={actionId === ev._id || !memberOfClub}>
                      {actionId === ev._id ? '...' : '✓ Register for Event'}
                    </button>
                  ) : (
                    <button className="btn btn-outline btn-sm btn-full" onClick={() => handleUnregister(ev._id, ev.name)} disabled={actionId === ev._id} style={{color:'var(--danger)',borderColor:'var(--danger)'}}>
                      {actionId === ev._id ? '...' : '✕ Unregister'}
                    </button>
                  )
                ) : isStudent && !upcoming ? (
                  <div style={{fontSize:'0.8rem',color:'var(--text-muted)',textAlign:'center'}}>Event has ended</div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
