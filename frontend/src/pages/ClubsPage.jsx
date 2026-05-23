import { useState, useEffect } from 'react';
import toast from '../utils/toast';
import { getClubs, addClub, deleteClub, joinClub, leaveClub } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function ClubsPage() {
  const { userInfo } = useAuth();
  const isAdmin = userInfo?.role === 'admin';
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', description: '' });
  const [adding, setAdding] = useState(false);
  const [actionId, setActionId] = useState(null);

  const fetchClubs = async () => {
    try {
      const { data } = await getClubs();
      setClubs(data);
    } catch {
      toast.error('Failed to load clubs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchClubs(); }, []);

  const isMember = (club) =>
    club.members?.some((m) => (m._id || m) === userInfo?._id);

  const handleAddClub = async (e) => {
    e.preventDefault();
    if (!form.name || !form.description) { toast.error('All fields required'); return; }
    setAdding(true);
    try {
      await addClub(form);
      toast.success(`Club "${form.name}" created!`);
      setForm({ name: '', description: '' });
      fetchClubs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create club');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete club "${name}"? All related events will also be deleted.`)) return;
    setActionId(id);
    try {
      await deleteClub(id);
      toast.success(`Club "${name}" deleted`);
      setClubs((prev) => prev.filter((c) => c._id !== id));
    } catch {
      toast.error('Failed to delete club');
    } finally {
      setActionId(null);
    }
  };

  const handleJoin = async (id, name) => {
    setActionId(id);
    try {
      await joinClub(id);
      toast.success(`Joined "${name}"!`);
      fetchClubs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to join club');
    } finally {
      setActionId(null);
    }
  };

  const handleLeave = async (id, name) => {
    if (!window.confirm(`Leave "${name}"? You'll be removed from all events of this club.`)) return;
    setActionId(id);
    try {
      await leaveClub(id);
      toast.success(`Left "${name}"`);
      fetchClubs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to leave club');
    } finally {
      setActionId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🏛️ Clubs</h1>
        <p className="page-subtitle">
          {isAdmin ? 'Create and manage campus clubs' : 'Join clubs to participate in events'}
        </p>
      </div>

      {isAdmin && (
        <div className="card" style={{ marginBottom: '28px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '28px', height: '28px', background: 'var(--accent-glow)', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>+</span>
            Create New Club
          </h3>
          <form onSubmit={handleAddClub} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: '12px', alignItems: 'end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Club Name</label>
              <input className="form-input" placeholder="e.g. Robotics Club" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Description</label>
              <input className="form-input" placeholder="Brief description of the club..." value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={adding} style={{ whiteSpace: 'nowrap', height: '40px' }}>
              {adding ? '...' : '+ Add Club'}
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="loading-spinner"><div className="spinner" /><span>Loading clubs...</span></div>
      ) : clubs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🏛️</div>
          <div className="empty-state-text">No clubs yet. {isAdmin ? 'Create the first one!' : 'Check back later.'}</div>
        </div>
      ) : (
        <div className="grid-2">
          {clubs.map((club) => {
            const joined = isMember(club);
            return (
              <div key={club._id} className="card" style={{
                borderColor: joined ? 'rgba(59,130,246,0.4)' : 'var(--border)',
                background: joined ? 'rgba(59,130,246,0.03)' : 'var(--bg-card)',
              }}>
                {/* Club Header */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '44px', height: '44px',
                      background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
                      borderRadius: '12px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '20px', flexShrink: 0,
                    }}>🏛️</div>
                    <div>
                      <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{club.name}</h3>
                      <span className="badge badge-blue" style={{ fontSize: '0.7rem' }}>
                        {club.members?.length || 0} member{club.members?.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                  {joined && <span className="badge badge-green" style={{ fontSize: '0.7rem' }}>✓ Joined</span>}
                </div>

                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.6 }}>
                  {club.description}
                </p>

                {/* Admin: Members List */}
                {isAdmin && club.members?.length > 0 && (
                  <>
                    <hr className="section-divider" />
                    <div style={{ marginBottom: '16px' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
                        Members ({club.members.length})
                      </div>
                      <div className="members-list">
                        {club.members.map((m) => (
                          <div key={m._id} className="member-tag" title={m.email}>
                            {m.name}
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {isAdmin && club.members?.length === 0 && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                    No members yet
                  </div>
                )}

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                  {isAdmin ? (
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(club._id, club.name)}
                      disabled={actionId === club._id}
                      style={{ marginLeft: 'auto' }}
                    >
                      {actionId === club._id ? '...' : '🗑 Delete Club'}
                    </button>
                  ) : (
                    <>
                      {!joined ? (
                        <button className="btn btn-primary btn-sm btn-full"
                          onClick={() => handleJoin(club._id, club.name)}
                          disabled={actionId === club._id}
                        >
                          {actionId === club._id ? '...' : '+ Join Club'}
                        </button>
                      ) : (
                        <button className="btn btn-outline btn-sm btn-full"
                          onClick={() => handleLeave(club._id, club.name)}
                          disabled={actionId === club._id}
                          style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}
                        >
                          {actionId === club._id ? '...' : '✕ Leave Club'}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
