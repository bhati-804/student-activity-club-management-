import { useState, useEffect } from 'react';
import toast from '../utils/toast';
import { getClubs, addClub, deleteClub, joinClub, leaveClub } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function ClubsPage() {
  const { userInfo } = useAuth();
  const isAdmin = userInfo?.role === 'admin';
  const isStudent = userInfo?.role === 'student';
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', description: '' });
  const [adding, setAdding] = useState(false);
  const [actionId, setActionId] = useState(null);

  const fetch = async () => {
    try { const { data } = await getClubs(); setClubs(data); }
    catch { toast.error('Failed to load clubs'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, []);

  const isMember = (club) => {
    if (!userInfo?._id || !club.members) return false;
    return club.members.some(m => String(typeof m === 'object' ? m._id : m) === String(userInfo._id));
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.description) { toast.error('All fields required'); return; }
    setAdding(true);
    try {
      await addClub(form);
      toast.success(`Club "${form.name}" created!`);
      setForm({ name: '', description: '' });
      fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setAdding(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete club "${name}"? All related events will be deleted too.`)) return;
    setActionId(id);
    try { await deleteClub(id); toast.success(`"${name}" deleted`); setClubs(p => p.filter(c => c._id !== id)); }
    catch { toast.error('Failed to delete'); }
    finally { setActionId(null); }
  };

  const handleJoin = async (id, name) => {
    setActionId(id);
    try { await joinClub(id); toast.success(`Joined "${name}"!`); fetch(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setActionId(null); }
  };

  const handleLeave = async (id, name) => {
    if (!window.confirm(`Leave "${name}"? You'll be removed from all its events.`)) return;
    setActionId(id);
    try { await leaveClub(id); toast.success(`Left "${name}"`); fetch(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setActionId(null); }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🏛️ Clubs</h1>
        <p className="page-subtitle">{isAdmin ? 'Create and manage campus clubs' : isStudent ? 'Join clubs to participate in events' : 'Browse all clubs'}</p>
      </div>

      {isAdmin && (
        <div className="card" style={{ marginBottom: '28px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '18px' }}>➕ Create New Club</h3>
          <form onSubmit={handleAdd} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: '12px', alignItems: 'end' }}>
            <div className="form-group" style={{marginBottom:0}}>
              <label className="form-label">Club Name</label>
              <input className="form-input" placeholder="e.g. Robotics Club" value={form.name} onChange={e => setForm({...form,name:e.target.value})} /></div>
            <div className="form-group" style={{marginBottom:0}}>
              <label className="form-label">Description</label>
              <input className="form-input" placeholder="Brief description..." value={form.description} onChange={e => setForm({...form,description:e.target.value})} /></div>
            <button type="submit" className="btn btn-primary" disabled={adding} style={{height:'40px',whiteSpace:'nowrap'}}>
              {adding ? '...' : '+ Add Club'}
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="loading-spinner"><div className="spinner"/><span>Loading clubs...</span></div>
      ) : clubs.length === 0 ? (
        <div className="empty-state"><div className="empty-state-icon">🏛️</div><div className="empty-state-text">No clubs yet.</div></div>
      ) : (
        <div className="grid-2">
          {clubs.map((club) => {
            const joined = isMember(club);
            const hasConvenor = club.convenor;
            return (
              <div key={club._id} className="card" style={{ borderColor: joined ? 'rgba(59,130,246,0.4)' : 'var(--border)', background: joined ? 'rgba(59,130,246,0.03)' : 'var(--bg-card)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '44px', height: '44px', background: 'linear-gradient(135deg, var(--accent), var(--accent2))', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 }}>🏛️</div>
                    <div>
                      <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{club.name}</h3>
                      <span className="badge badge-blue" style={{fontSize:'0.7rem'}}>{club.members?.length || 0} members</span>
                    </div>
                  </div>
                  {joined && <span className="badge badge-green" style={{fontSize:'0.7rem'}}>✓ Joined</span>}
                </div>

                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: 1.6 }}>{club.description}</p>

                {/* Convenor Badge */}
                <div style={{ marginBottom: '14px' }}>
                  {hasConvenor ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--accent2-glow)', border: '1px solid rgba(139,92,246,0.25)', borderRadius: '6px', padding: '6px 10px', width: 'fit-content' }}>
                      <span style={{ fontSize: '0.8rem' }}>🎯</span>
                      <span style={{ fontSize: '0.78rem', color: 'var(--accent2)', fontWeight: 600 }}>Convenor: {club.convenor.name}</span>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '6px', padding: '6px 10px', width: 'fit-content' }}>
                      <span style={{ fontSize: '0.78rem', color: 'var(--warning)' }}>⚠️ No convenor assigned</span>
                    </div>
                  )}
                </div>

                {/* Admin Members List */}
                {isAdmin && (
                  <>
                    <hr className="section-divider" />
                    <div style={{ marginBottom: '14px' }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>Members ({club.members?.length || 0})</div>
                      {club.members?.length > 0 ? (
                        <div className="members-list">
                          {club.members.map(m => <div key={m._id||m} className="member-tag" title={m.email||''}>{m.name||'?'}</div>)}
                        </div>
                      ) : <div style={{fontSize:'0.8rem',color:'var(--text-muted)'}}>No members yet</div>}
                    </div>
                  </>
                )}

                {/* Actions */}
                {isAdmin ? (
                  <button className="btn btn-danger btn-sm" style={{marginLeft:'auto',display:'flex'}}
                    onClick={() => handleDelete(club._id, club.name)} disabled={actionId === club._id}>
                    {actionId === club._id ? '...' : '🗑 Delete Club'}
                  </button>
                ) : isStudent ? (
                  !joined ? (
                    <button className="btn btn-primary btn-sm btn-full" onClick={() => handleJoin(club._id, club.name)} disabled={actionId === club._id}>
                      {actionId === club._id ? '...' : '+ Join Club'}
                    </button>
                  ) : (
                    <button className="btn btn-outline btn-sm btn-full" onClick={() => handleLeave(club._id, club.name)} disabled={actionId === club._id} style={{color:'var(--danger)',borderColor:'var(--danger)'}}>
                      {actionId === club._id ? '...' : '✕ Leave Club'}
                    </button>
                  )
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
