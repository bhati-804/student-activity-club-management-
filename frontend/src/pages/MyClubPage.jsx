import { useState, useEffect } from 'react';
import toast from '../utils/toast';
import { getClubs, removeMember } from '../utils/api';
import { useAuth } from '../context/AuthContext';

function MyClubPage() {
  const { userInfo } = useAuth();
  const [club, setClub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  const fetchData = async () => {
    try {
      const clRes = await getClubs();
      const myClub = (clRes.data || []).find(c => String(c?._id) === String(userInfo?.managingClub?._id || userInfo?.managingClub));
      setClub(myClub || null);
    } catch { toast.error('Failed to load club data'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchData(); }, [userInfo?.managingClub]);

  const handleRemoveMember = async (memberId, memberName) => {
    if (!club?._id) { toast.error('No club assigned to you'); return; }
    if (!window.confirm(`Remove ${memberName || 'this member'} from ${club?.name || 'your club'}?`)) return;
    setActionId(memberId);
    try {
      await removeMember(club._id, memberId);
      toast.success(`${memberName || 'Member'} removed from club`);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to remove member'); }
    finally { setActionId(null); }
  };

  if (loading) return <div className="loading-spinner"><div className="spinner"/><span>Loading your club...</span></div>;

  if (!club) return (
    <div>
      <div className="page-header"><h1 className="page-title">🏛️ My Club</h1></div>
      <div className="card">
        <div className="empty-state">
          <div className="empty-state-icon">⚠️</div>
          <div style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '8px', color: 'var(--warning)' }}>No Club Assigned</div>
          <div className="empty-state-text">The Super Admin hasn't assigned a club to you yet. Please contact the admin.</div>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🏛️ My Club</h1>
        <p className="page-subtitle">View your assigned club and manage members</p>
      </div>

      {/* Club Info Card */}
      <div className="card" style={{ marginBottom: '28px', background: 'linear-gradient(135deg, rgba(139,92,246,0.08), rgba(59,130,246,0.08))', borderColor: 'rgba(139,92,246,0.3)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
          <div style={{ width: '56px', height: '56px', flexShrink: 0, background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px' }}>🏛️</div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '4px' }}>{club?.name || 'Assigned Club'}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '12px' }}>{club?.description || 'No description available.'}</p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <span className="badge badge-purple">{club.members?.length || 0} Members</span>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          👥 Club Members <span className="badge badge-blue">{club.members?.length || 0}</span>
        </h3>
        {club.members?.length === 0 ? (
          <div className="card"><div className="empty-state" style={{ padding: '28px' }}><div className="empty-state-icon">👥</div><div className="empty-state-text">No members yet</div></div></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {club.members.map((m) => (
              <div key={m?._id || m} className="card" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), var(--accent2))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', color: 'white', flexShrink: 0 }}>
                    {(m?.name || '?').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{m?.name || 'Unknown member'}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{m?.email || 'No email available'}</div>
                  </div>
                </div>
                <button className="btn btn-danger btn-sm" style={{ fontSize: '0.75rem', padding: '5px 10px' }}
                  onClick={() => handleRemoveMember(m?._id || m, m?.name)} disabled={actionId === (m?._id || m)}>
                  {actionId === (m?._id || m) ? '...' : '✕ Remove'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyClubPage;
