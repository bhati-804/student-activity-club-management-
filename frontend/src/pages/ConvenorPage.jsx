import { useState, useEffect } from 'react';
import toast from '../utils/toast';
import { getConvenors, getClubs, addUser, deleteUser, assignConvenor, unassignConvenor } from '../utils/api';

export default function ConvenorsPage() {
  const [convenors, setConvenors] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [adding, setAdding] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [assignModal, setAssignModal] = useState(null); // convenor obj
  const [selectedClub, setSelectedClub] = useState('');

  const fetchAll = async () => {
    try {
      const [cRes, clRes] = await Promise.all([getConvenors(), getClubs()]);
      setConvenors(cRes.data);
      setClubs(clRes.data);
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchAll(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { toast.error('All fields required'); return; }
    setAdding(true);
    try {
      await addUser({ ...form, role: 'convenor' });
      toast.success(`Convenor ${form.name} added!`);
      setForm({ name: '', email: '', password: '' });
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to add'); }
    finally { setAdding(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete convenor "${name}"?`)) return;
    setActionId(id);
    try {
      await deleteUser(id);
      toast.success(`${name} deleted`);
      setConvenors(p => p.filter(c => c._id !== id));
    } catch { toast.error('Failed to delete'); }
    finally { setActionId(null); }
  };

  const handleAssign = async () => {
    if (!selectedClub) { toast.error('Select a club'); return; }
    setActionId(assignModal._id);
    try {
      await assignConvenor(assignModal._id, selectedClub);
      toast.success(`Assigned ${assignModal.name} as convenor!`);
      setAssignModal(null); setSelectedClub('');
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to assign'); }
    finally { setActionId(null); }
  };

  const handleUnassign = async (id, name) => {
    if (!window.confirm(`Remove ${name} from their club?`)) return;
    setActionId(id);
    try {
      await unassignConvenor(id);
      toast.success(`${name} unassigned`);
      fetchAll();
    } catch { toast.error('Failed to unassign'); }
    finally { setActionId(null); }
  };

  // Clubs without a convenor (for assign dropdown)
  const freeClubs = clubs.filter(c => !c.convenor);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🎯 Convenors</h1>
        <p className="page-subtitle">Add convenors and assign them to clubs</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '24px', alignItems: 'start' }}>
        {/* Add Convenor Form */}
        <div className="card" style={{ position: 'sticky', top: 0 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '18px' }}>➕ Add New Convenor</h3>
          <form onSubmit={handleAdd}>
            <div className="form-group"><label className="form-label">Full Name</label>
              <input className="form-input" placeholder="e.g. Amit Kumar" value={form.name} onChange={e => setForm({...form,name:e.target.value})} /></div>
            <div className="form-group"><label className="form-label">Email</label>
              <input type="email" className="form-input" placeholder="convenor@college.com" value={form.email} onChange={e => setForm({...form,email:e.target.value})} /></div>
            <div className="form-group" style={{marginBottom:'18px'}}><label className="form-label">Password</label>
              <input type="password" className="form-input" placeholder="Min. 6 characters" value={form.password} onChange={e => setForm({...form,password:e.target.value})} /></div>
            <button type="submit" className="btn btn-primary btn-full" disabled={adding}>
              {adding ? '...' : '+ Add Convenor'}
            </button>
          </form>

          <div style={{ marginTop: '20px', padding: '14px', background: 'var(--accent2-glow)', borderRadius: '8px', border: '1px solid rgba(139,92,246,0.3)' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent2)', marginBottom: '6px' }}>🎯 Convenor Permissions</div>
            {['Add/Delete events for their club','View club members','Remove members from club','Cannot manage other clubs'].map((p,i) => (
              <div key={i} style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '3px' }}>• {p}</div>
            ))}
          </div>
        </div>

        {/* Convenors List */}
        <div>
          {loading ? (
            <div className="loading-spinner"><div className="spinner"/><span>Loading...</span></div>
          ) : convenors.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon">🎯</div><div className="empty-state-text">No convenors yet. Add the first one!</div></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {convenors.map((c) => (
                <div key={c._id} className="card" style={{ padding: '18px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1rem', color: 'white', flexShrink: 0 }}>
                        {c.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{c.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{c.email}</div>
                      </div>
                    </div>

                    {/* Club Assignment Status */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      {c.managingClub ? (
                        <>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--accent2-glow)', border: '1px solid rgba(139,92,246,0.3)', borderRadius: '8px', padding: '6px 12px' }}>
                            <span style={{ fontSize: '0.85rem' }}>🏛️</span>
                            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--accent2)' }}>{c.managingClub.name}</span>
                          </div>
                          <button className="btn btn-outline btn-sm"
                            style={{ color: 'var(--warning)', borderColor: 'var(--warning)', fontSize: '0.78rem' }}
                            onClick={() => handleUnassign(c._id, c.name)}
                            disabled={actionId === c._id}>
                            {actionId === c._id ? '...' : '⚡ Reassign'}
                          </button>
                        </>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span className="badge badge-yellow" style={{ fontSize: '0.7rem' }}>No club assigned</span>
                          <button className="btn btn-primary btn-sm"
                            onClick={() => { setAssignModal(c); setSelectedClub(''); }}
                            disabled={actionId === c._id}>
                            🏛️ Assign Club
                          </button>
                        </div>
                      )}
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c._id, c.name)} disabled={actionId === c._id}>
                        {actionId === c._id ? '...' : '🗑'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Assign Club Modal */}
      {assignModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '100%', maxWidth: '420px', padding: '28px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '6px' }}>Assign Club to Convenor</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Assigning a club to <strong>{assignModal.name}</strong>
            </p>

            {freeClubs.length === 0 ? (
              <div className="alert alert-warning">All clubs already have a convenor assigned.</div>
            ) : (
              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label className="form-label">Select Club</label>
                <select className="form-input" value={selectedClub} onChange={e => setSelectedClub(e.target.value)}>
                  <option value="">-- Choose a club --</option>
                  {freeClubs.map(cl => <option key={cl._id} value={cl._id}>{cl.name}</option>)}
                </select>
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-outline btn-full" onClick={() => setAssignModal(null)}>Cancel</button>
              {freeClubs.length > 0 && (
                <button className="btn btn-primary btn-full" onClick={handleAssign} disabled={actionId === assignModal._id}>
                  {actionId === assignModal._id ? '...' : '✓ Assign'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
