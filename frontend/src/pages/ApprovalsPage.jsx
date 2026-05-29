import { useState, useEffect, useCallback } from 'react';
import toast from '../utils/toast';
import { getRegistrationRequests, getRequestCounts, approveRequest, rejectRequest } from '../utils/api';

const statusColors = {
  pending:  { bg: 'rgba(245,158,11,0.12)',  border: 'rgba(245,158,11,0.3)',  color: '#f59e0b',  label: '⏳ Pending'  },
  approved: { bg: 'rgba(34,197,94,0.12)',   border: 'rgba(34,197,94,0.3)',   color: '#22c55e',  label: '✅ Approved' },
  rejected: { bg: 'rgba(239,68,68,0.12)',   border: 'rgba(239,68,68,0.3)',   color: '#ef4444',  label: '✕ Rejected' },
};

export default function ApprovalsPage() {
  const [requests, setRequests] = useState([]);
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [approvedCreds, setApprovedCreds] = useState(null); // show credentials popup

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [rRes, cRes] = await Promise.all([
        getRegistrationRequests(filter),
        getRequestCounts(),
      ]);
      setRequests(rRes.data);
      setCounts(cRes.data);
    } catch { toast.error('Failed to load requests'); }
    finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleApprove = async (id, name) => {
    setActionId(id);
    try {
      const { data } = await approveRequest(id);
      toast.success(`${name} approved! Credentials sent by email.`);
      setApprovedCreds(data.credentials); // show on screen too
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to approve'); }
    finally { setActionId(null); }
  };

  const handleReject = async () => {
    if (!rejectModal) return;
    setActionId(rejectModal._id);
    try {
      await rejectRequest(rejectModal._id, rejectReason);
      toast.success(`${rejectModal.name}'s request rejected`);
      setRejectModal(null); setRejectReason('');
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to reject'); }
    finally { setActionId(null); }
  };

  const tabs = [
    { key: 'pending',  label: 'Pending',  count: counts.pending  },
    { key: 'approved', label: 'Approved', count: counts.approved },
    { key: 'rejected', label: 'Rejected', count: counts.rejected },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📋 Registration Approvals</h1>
        <p className="page-subtitle">Review and approve student registration requests</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setFilter(tab.key)}
            className="btn"
            style={{
              background: filter === tab.key ? 'var(--accent)' : 'var(--bg-card)',
              color: filter === tab.key ? 'white' : 'var(--text-secondary)',
              border: `1px solid ${filter === tab.key ? 'var(--accent)' : 'var(--border)'}`,
              gap: '8px',
            }}>
            {tab.label}
            {tab.count > 0 && (
              <span style={{ background: filter === tab.key ? 'rgba(255,255,255,0.25)' : 'var(--accent-glow)', color: filter === tab.key ? 'white' : 'var(--accent)', borderRadius: '99px', padding: '1px 8px', fontSize: '0.75rem', fontWeight: 700 }}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading-spinner"><div className="spinner"/><span>Loading requests...</span></div>
      ) : requests.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">{filter === 'pending' ? '⏳' : filter === 'approved' ? '✅' : '✕'}</div>
          <div className="empty-state-text">No {filter} requests</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {requests.map((req) => {
            const sc = statusColors[req.status];
            return (
              <div key={req._id} className="card" style={{ padding: '20px', borderColor: req.status === 'pending' ? 'rgba(245,158,11,0.3)' : 'var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                  {/* Student Info */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: '260px' }}>
                    <div style={{ width: '46px', height: '46px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), var(--accent2))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1rem', color: 'white', flexShrink: 0 }}>
                      {req.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '2px' }}>{req.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{req.email}</div>
                      <div style={{ display: 'flex', gap: '8px', marginTop: '5px', flexWrap: 'wrap' }}>
                        <span className="badge badge-blue" style={{ fontSize: '0.68rem' }}>📋 {req.rollNumber}</span>
                        <span className="badge badge-purple" style={{ fontSize: '0.68rem' }}>🏛️ {req.department}</span>
                        <span className="badge" style={{ fontSize: '0.68rem', background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>{req.year}</span>
                        {req.phone && <span className="badge" style={{ fontSize: '0.68rem', background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>📞 {req.phone}</span>}
                      </div>
                    </div>
                  </div>

                  {/* Right side: status + actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(req.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <span style={{ background: sc.bg, border: `1px solid ${sc.border}`, color: sc.color, borderRadius: '99px', padding: '4px 12px', fontSize: '0.75rem', fontWeight: 700 }}>
                      {sc.label}
                    </span>

                    {req.status === 'pending' && (
                      <>
                        <button className="btn btn-success btn-sm"
                          onClick={() => handleApprove(req._id, req.name)}
                          disabled={actionId === req._id}>
                          {actionId === req._id ? '...' : '✓ Approve'}
                        </button>
                        <button className="btn btn-danger btn-sm"
                          onClick={() => { setRejectModal(req); setRejectReason(''); }}
                          disabled={actionId === req._id}>
                          ✕ Reject
                        </button>
                      </>
                    )}

                    {req.status === 'rejected' && req.rejectionReason && (
                      <div style={{ fontSize: '0.78rem', color: '#ef4444', maxWidth: '200px' }}>
                        Reason: {req.rejectionReason}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '100%', maxWidth: '420px', padding: '28px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '6px' }}>Reject Registration</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '18px' }}>
              Rejecting request from <strong>{rejectModal.name}</strong>. They will be notified by email.
            </p>
            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label className="form-label">Reason (optional)</label>
              <input className="form-input" placeholder="e.g. Not a registered student" value={rejectReason}
                onChange={e => setRejectReason(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-outline btn-full" onClick={() => setRejectModal(null)}>Cancel</button>
              <button className="btn btn-danger btn-full" onClick={handleReject} disabled={actionId === rejectModal._id} style={{ background: 'var(--danger)', color: 'white' }}>
                {actionId === rejectModal._id ? '...' : '✕ Confirm Reject'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Approved Credentials Modal */}
      {approvedCreds && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card animate-in" style={{ width: '100%', maxWidth: '420px', padding: '28px', borderColor: 'rgba(34,197,94,0.4)' }}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{ width: '56px', height: '56px', background: 'linear-gradient(135deg, var(--success), #16a34a)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px', margin: '0 auto 12px', boxShadow: '0 4px 16px rgba(34,197,94,0.35)' }}>✓</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Student Approved!</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Credentials have been emailed. Save a copy here:</p>
            </div>

            <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '10px', padding: '18px', marginBottom: '16px' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>Login Credentials</div>
              {[['Name', approvedCreds.name], ['Email', approvedCreds.email], ['Password', approvedCreds.password]].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', width: '70px', flexShrink: 0 }}>{k}</span>
                  <span style={{ fontSize: '0.875rem', fontWeight: 700, fontFamily: 'var(--font-mono)', background: 'var(--accent-glow)', padding: '4px 10px', borderRadius: '6px', color: 'var(--accent)', wordBreak: 'break-all' }}>{v}</span>
                </div>
              ))}
            </div>

            <div className="alert alert-warning" style={{ fontSize: '0.78rem', marginBottom: '16px' }}>
              ⚠️ This password will not be shown again. The student has received it via email.
            </div>

            <button className="btn btn-primary btn-full" onClick={() => setApprovedCreds(null)}>✓ Got it, Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
