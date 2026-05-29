import { useState, useEffect } from 'react';
import toast from '../utils/toast';
import { getStudents, addUser, deleteUser } from '../utils/api';

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [adding, setAdding] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState('');

  const fetch = async () => {
    try { const { data } = await getStudents(); setStudents(data); }
    catch { toast.error('Failed to load students'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { toast.error('All fields required'); return; }
    if (form.password.length < 6) { toast.error('Password must be 6+ characters'); return; }
    setAdding(true);
    try {
      await addUser({ ...form, role: 'student' });
      toast.success(`Student ${form.name} added!`);
      setForm({ name: '', email: '', password: '' });
      fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to add student'); }
    finally { setAdding(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete student "${name}"?`)) return;
    setDeletingId(id);
    try {
      await deleteUser(id);
      toast.success(`${name} deleted`);
      setStudents(p => p.filter(s => s._id !== id));
    } catch { toast.error('Failed to delete'); }
    finally { setDeletingId(null); }
  };

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">👥 Students</h1>
        <p className="page-subtitle">Add and manage student accounts</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '24px', alignItems: 'start' }}>
        <div className="card" style={{ position: 'sticky', top: 0 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '18px' }}>➕ Add New Student</h3>
          <form onSubmit={handleAdd}>
            <div className="form-group"><label className="form-label">Full Name</label>
              <input className="form-input" placeholder="e.g. Rahul Sharma" value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
            <div className="form-group"><label className="form-label">Email</label>
              <input type="email" className="form-input" placeholder="student@college.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
            <div className="form-group" style={{marginBottom:'18px'}}><label className="form-label">Password</label>
              <input type="password" className="form-input" placeholder="Min. 6 characters" value={form.password} onChange={e => setForm({...form, password: e.target.value})} /></div>
            <button type="submit" className="btn btn-primary btn-full" disabled={adding}>
              {adding ? '...' : '+ Add Student'}
            </button>
          </form>
        </div>

        <div>
          <input className="form-input" style={{marginBottom:'14px'}} placeholder="🔍  Search students..." value={search} onChange={e => setSearch(e.target.value)} />
          <div style={{fontSize:'0.85rem',color:'var(--text-muted)',marginBottom:'10px'}}>{filtered.length} student{filtered.length !== 1 ? 's' : ''}</div>
          {loading ? (
            <div className="loading-spinner"><div className="spinner"/><span>Loading...</span></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon">👤</div><div className="empty-state-text">{search ? 'No match' : 'No students yet'}</div></div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead><tr><th>#</th><th>Student</th><th>Email</th><th>Clubs</th><th>Events</th><th>Added</th><th>Action</th></tr></thead>
                <tbody>
                  {filtered.map((s, i) => (
                    <tr key={s._id}>
                      <td style={{color:'var(--text-muted)',fontFamily:'var(--font-mono)',fontSize:'0.8rem'}}>{i+1}</td>
                      <td>
                        <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
                          <div style={{width:'32px',height:'32px',borderRadius:'50%',background:'linear-gradient(135deg,var(--accent),var(--accent2))',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:'0.85rem',color:'white',flexShrink:0}}>{s.name.charAt(0).toUpperCase()}</div>
                          <span style={{fontWeight:600,color:'var(--text-primary)'}}>{s.name}</span>
                        </div>
                      </td>
                      <td style={{fontFamily:'var(--font-mono)',fontSize:'0.8rem'}}>{s.email}</td>
                      <td><span className="badge badge-blue">{s.clubsJoined?.length || 0}</span></td>
                      <td><span className="badge badge-purple">{s.eventsRegistered?.length || 0}</span></td>
                      <td style={{fontSize:'0.8rem',color:'var(--text-muted)'}}>{new Date(s.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'2-digit'})}</td>
                      <td>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s._id, s.name)} disabled={deletingId === s._id}>
                          {deletingId === s._id ? '...' : '🗑 Delete'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
