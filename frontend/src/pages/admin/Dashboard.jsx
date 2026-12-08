import { useState, useEffect } from 'react';
import API from '../../api/axios';
import AuthImage from '../../components/AuthImage';
import ImageModal from '../../components/ImageModal';
import { StatusBadge, AIScoreBadge } from '../../components/StatusBadge';
import {
  RefreshCw,
  CheckCircle2,
  XCircle,
  Handshake,
  Lock,
  Search,
  X,
  Users,
  ShieldAlert,
  FileText,
  History,
} from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [claims, setClaims] = useState([]);
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [privateCluesByItem, setPrivateCluesByItem] = useState({});
  const [tab, setTab] = useState('overview');
  const [claimFilter, setClaimFilter] = useState('ALL');
  const [auditQuery, setAuditQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [decisionReasons, setDecisionReasons] = useState({});
  const [founderProfile, setFounderProfile] = useState(null);
  const [founderLoading, setFounderLoading] = useState(false);
  const [zoomSrc, setZoomSrc] = useState(null);

  const refresh = () => {
    setLoading(true);
    Promise.all([
      API.get('/admin/dashboard'),
      API.get('/admin/claims'),
      API.get('/admin/reports'),
      API.get('/admin/users'),
      API.get('/admin/audit-logs'),
    ])
      .then(async ([s, c, r, u, l]) => {
        setStats(s.data);
        setClaims(c.data);
        setReports(r.data);
        setUsers(u.data);
        setLogs(l.data);

        const uniqueItemIds = [...new Set(c.data.map((claim) => claim.item?.id).filter(Boolean))];
        if (uniqueItemIds.length > 0) {
          const clueEntries = await Promise.all(
            uniqueItemIds.map(async (itemId) => {
              try {
                const res = await API.get(`/admin/items/${itemId}/private-clues`);
                return [itemId, res.data || []];
              } catch {
                return [itemId, []];
              }
            })
          );
          setPrivateCluesByItem(Object.fromEntries(clueEntries));
        } else {
          setPrivateCluesByItem({});
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleClaim = async (id, action) => {
    const reason = decisionReasons[id] || '';
    try {
      if (action === 'approve') {
        await API.post(`/admin/claims/${id}/approve`, {
          decisionReason: reason || 'Ownership verified and approved',
        });
      } else if (action === 'reject') {
        await API.post(`/admin/claims/${id}/reject`, {
          decisionReason: reason || 'Rejected',
        });
      } else if (action === 'handover') {
        await API.post(`/admin/claims/${id}/confirm-handover`);
      }
      setMsg(`Claim #${id} ${action === 'handover' ? 'handover confirmed' : `${action}d`} successfully.`);
      setDecisionReasons((prev) => ({ ...prev, [id]: '' }));
      refresh();
    } catch (err) {
      setMsg(typeof err.response?.data === 'string' ? err.response.data : 'Error updating claim');
    }
  };

  const handleReport = async (id, action) => {
    try {
      await API.post(`/admin/reports/${id}/${action}`, { notes: 'Reviewed by Admin' });
      setMsg(`Report #${id} ${action}d.`);
      refresh();
    } catch (err) {
      setMsg(typeof err.response?.data === 'string' ? err.response.data : 'Error updating report');
    }
  };

  const handleToggleSuspend = async (userId) => {
    try {
      const res = await API.post(`/admin/users/${userId}/toggle-suspend`);
      setMsg(`User ${res.data.email} is now ${res.data.suspended ? 'suspended' : 'active'}.`);
      refresh();
    } catch (err) {
      setMsg(typeof err.response?.data === 'string' ? err.response.data : 'Error updating user status');
    }
  };

  const openFounderHistory = async (founderId) => {
    if (!founderId) return;
    setFounderLoading(true);
    try {
      const res = await API.get(`/admin/founders/${founderId}`);
      setFounderProfile({ founderId, ...res.data });
    } catch {
      setMsg(`Could not load history for Founder ${founderId}`);
    } finally {
      setFounderLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10 space-y-6 animate-pulse">
        <div className="h-9 bg-slate-200 rounded w-64" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <div key={n} className="h-24 bg-white rounded-2xl border" />)}
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'claims', label: `Claims (${claims.length})` },
    { id: 'reports', label: `Reports (${reports.length})` },
    { id: 'users', label: `Users (${users.length})` },
    { id: 'audit', label: 'Audit Logs' },
  ];

  const filteredClaims =
    claimFilter === 'ALL' ? claims : claims.filter((c) => c.status === claimFilter);

  const filteredLogs = auditQuery.trim()
    ? logs.filter((l) => {
        const q = auditQuery.toLowerCase();
        return (
          (l.action || '').toLowerCase().includes(q) ||
          (l.userEmail || '').toLowerCase().includes(q) ||
          (l.details || '').toLowerCase().includes(q)
        );
      })
    : logs;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Admin Control Center</h1>
          <p className="text-sm text-slate-500 mt-1">Verify claims, inspect private clues, moderate reports, and audit activity</p>
        </div>
        <button
          onClick={refresh}
          className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-xl text-sm font-medium transition w-fit"
        >
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {msg && (
        <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl mb-5 text-sm">
          <span>{msg}</span>
          <button onClick={() => setMsg('')} className="text-emerald-600 hover:text-emerald-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5 bg-slate-200/70 rounded-2xl p-1.5 mb-6 w-fit max-w-full">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`py-2 px-4 rounded-xl text-sm font-medium transition ${
              tab === t.id ? 'bg-white shadow-sm text-sky-700' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { l: 'Found Items', v: stats.totalFound, c: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
            { l: 'Lost Items', v: stats.totalLost, c: 'bg-amber-50 text-amber-700 border-amber-100' },
            { l: 'Returned', v: stats.totalReturned, c: 'bg-green-50 text-green-700 border-green-100' },
            { l: 'Pending Claims', v: stats.pendingClaims, c: 'bg-orange-50 text-orange-700 border-orange-100' },
            { l: 'Approved Claims', v: stats.approvedClaims, c: 'bg-sky-50 text-sky-700 border-sky-100' },
            { l: 'Total Claims', v: stats.totalClaims, c: 'bg-purple-50 text-purple-700 border-purple-100' },
            { l: 'Pending Reports', v: stats.pendingReports ?? stats.totalReports, c: 'bg-red-50 text-red-700 border-red-100' },
            { l: 'Registered Users', v: stats.totalUsers, c: 'bg-indigo-50 text-indigo-700 border-indigo-100' },
          ].map((s, i) => (
            <div key={i} className={`${s.c} border rounded-2xl p-5`}>
              <div className="text-3xl font-extrabold">{s.v ?? 0}</div>
              <div className="text-sm font-medium mt-1 opacity-90">{s.l}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'claims' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
              <button
                key={st}
                onClick={() => setClaimFilter(st)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  claimFilter === st
                    ? 'bg-sky-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {filteredClaims.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed p-12 text-center text-slate-400">
              <FileText className="w-8 h-8 mx-auto mb-2 opacity-60" />
              No claims match the selected filter.
            </div>
          ) : (
            filteredClaims.map((c) => {
              const itemClues = privateCluesByItem[c.item?.id] || [];
              return (
                <div key={c.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-lg text-slate-900">
                          Claim #{c.id} — {c.item?.itemName}
                        </h3>
                        <StatusBadge status={c.status} />
                      </div>
                      <p className="text-sm text-slate-500 mt-1">
                        Claimant: <span className="font-medium text-slate-700">{c.claimant?.name}</span> ({c.claimant?.email})
                        {c.item?.founderId && (
                          <>
                            {' · Founder: '}
                            <button
                              type="button"
                              onClick={() => openFounderHistory(c.item.founderId)}
                              className="text-sky-600 hover:underline font-mono font-medium"
                            >
                              {c.item.founderId}
                            </button>
                          </>
                        )}
                      </p>
                      <p className="text-sm text-slate-700 mt-2">{c.explanation}</p>
                    </div>
                  </div>

                  {(itemClues.length > 0 || c.privateClueAnswer || c.evidences?.length > 0) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-sm text-amber-900">
                        <div className="font-semibold flex items-center gap-1.5 mb-1">
                          <Lock className="w-4 h-4 text-amber-700" /> Hidden Private Clues
                        </div>
                        {itemClues.length > 0 ? (
                          itemClues.map((clue, idx) => (
                            <p key={idx} className="text-xs text-amber-800">• {clue.clueDescription}</p>
                          ))
                        ) : (
                          <p className="text-xs text-amber-700">No private clues recorded.</p>
                        )}
                      </div>
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm text-slate-700">
                        <div className="font-semibold text-slate-900 mb-1">Claimant Secret Clue Answer</div>
                        <p className="text-xs">{c.privateClueAnswer || 'No private clue answer provided.'}</p>
                        {c.evidences?.length > 0 && (
                          <div className="mt-2 pt-2 border-t border-slate-200 space-y-1">
                            <div className="font-semibold text-xs text-slate-800">Structured Evidence</div>
                            {c.evidences.map((ev, idx) => (
                              <p key={idx} className="text-xs text-slate-600">
                                <span className="font-medium">{ev.evidenceType}:</span> {ev.evidenceDetails}
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <AIScoreBadge
                    score={c.aiScore}
                    recommendation={c.aiRecommendation}
                    clueMatchPercentage={c.clueMatchPercentage}
                  />

                  {c.founderFeedback && (
                    <div className="bg-sky-50 border border-sky-200 rounded-xl p-3.5 text-sm text-sky-900">
                      <span className="font-semibold">Founder Rating: {c.founderFeedback.rating}/10</span> · Photo:{' '}
                      {c.founderFeedback.photoMatches ? 'Yes' : 'No'} · Marks:{' '}
                      {c.founderFeedback.visibleMarksConsistent ? 'Yes' : 'No'} · Description:{' '}
                      {c.founderFeedback.descriptionMatches ? 'Yes' : 'No'} · Evidence:{' '}
                      {c.founderFeedback.evidenceConvincing ? 'Yes' : 'No'}
                      {c.founderFeedback.founderComments && (
                        <p className="mt-1 text-xs text-sky-800">{c.founderFeedback.founderComments}</p>
                      )}
                    </div>
                  )}

                  {c.proofPhotos?.length > 0 && (
                    <div>
                      <div className="text-xs font-semibold text-slate-500 mb-2">Restricted Claimant Proof Photos</div>
                      <div className="flex flex-wrap gap-2">
                        {c.proofPhotos.map((p, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setZoomSrc(p.fileUrl)}
                            className="rounded-xl overflow-hidden border border-slate-200 hover:ring-2 hover:ring-sky-400 transition"
                          >
                            <AuthImage src={p.fileUrl} alt="Proof" className="w-20 h-20 object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {c.status === 'PENDING' && (
                    <div className="flex gap-2 items-center flex-wrap pt-2 border-t border-slate-100">
                      <input
                        value={decisionReasons[c.id] || ''}
                        onChange={(e) =>
                          setDecisionReasons((prev) => ({ ...prev, [c.id]: e.target.value }))
                        }
                        placeholder="Decision reason for audit log & email..."
                        className="flex-1 min-w-[220px] border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                      />
                      <button
                        onClick={() => handleClaim(c.id, 'approve')}
                        className="inline-flex items-center gap-1.5 bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Approve
                      </button>
                      <button
                        onClick={() => handleClaim(c.id, 'reject')}
                        className="inline-flex items-center gap-1.5 bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-red-700 transition"
                      >
                        <XCircle className="w-4 h-4" /> Reject
                      </button>
                    </div>
                  )}

                  {c.status === 'APPROVED' && !c.handoverConfirmed && (
                    <button
                      onClick={() => handleClaim(c.id, 'handover')}
                      className="inline-flex items-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition"
                    >
                      <Handshake className="w-4 h-4" /> Confirm Physical Handover
                    </button>
                  )}

                  {c.handoverConfirmed && (
                    <div className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold text-sm">
                      <CheckCircle2 className="w-4 h-4" /> Handover Confirmed at{' '}
                      {new Date(c.handoverConfirmedAt).toLocaleString()}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-4">
          {reports.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed p-12 text-center text-slate-400">
              <ShieldAlert className="w-8 h-8 mx-auto mb-2 opacity-60" />
              No fraud or listing reports submitted.
            </div>
          ) : (
            reports.map((r) => (
              <div key={r.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900">
                      Report #{r.id} — Founder:{' '}
                      <button
                        type="button"
                        onClick={() => openFounderHistory(r.founderId)}
                        className="text-sky-600 hover:underline font-mono"
                      >
                        {r.founderId}
                      </button>
                    </h3>
                    <p className="text-sm text-slate-500 mt-0.5">
                      Item: <span className="font-medium text-slate-700">{r.item?.itemName}</span> · Reason: {r.reason}
                    </p>
                    <p className="text-sm text-slate-600 mt-2">{r.description}</p>
                    <p className="text-xs text-slate-400 mt-2">
                      Reported by {r.reportingUser?.name} · {new Date(r.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
                {r.status === 'PENDING' && (
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => handleReport(r.id, 'resolve')}
                      className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition"
                    >
                      Resolve Report
                    </button>
                    <button
                      onClick={() => handleReport(r.id, 'dismiss')}
                      className="bg-slate-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-slate-700 transition"
                    >
                      Dismiss Report
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2 font-semibold text-slate-800">
            <Users className="w-4 h-4 text-sky-600" /> Registered Accounts
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="text-left p-3.5">Name</th>
                  <th className="text-left p-3.5">Email</th>
                  <th className="text-left p-3.5">Founder ID</th>
                  <th className="text-left p-3.5">Role</th>
                  <th className="text-left p-3.5">Status</th>
                  <th className="text-right p-3.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="p-3.5 font-medium text-slate-900">{u.name}</td>
                    <td className="p-3.5 text-slate-600">{u.email}</td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => openFounderHistory(u.founderId)}
                        className="text-sky-600 hover:underline font-mono font-medium text-xs"
                      >
                        {u.founderId}
                      </button>
                    </td>
                    <td className="p-3.5 text-xs text-slate-600">{u.role}</td>
                    <td className="p-3.5">
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          u.suspended ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {u.suspended ? 'SUSPENDED' : 'ACTIVE'}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      {u.role !== 'ROLE_ADMIN' && (
                        <button
                          onClick={() => handleToggleSuspend(u.id)}
                          className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition ${
                            u.suspended
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-red-50 text-red-600 hover:bg-red-100'
                          }`}
                        >
                          {u.suspended ? 'Unsuspend' : 'Suspend'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'audit' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-semibold text-slate-800 text-sm">
              <History className="w-4 h-4 text-sky-600" /> Chronological Audit Logs
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={auditQuery}
                onChange={(e) => setAuditQuery(e.target.value)}
                placeholder="Filter by action, email, details..."
                className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="text-left p-3.5">Time</th>
                  <th className="text-left p-3.5">Actor</th>
                  <th className="text-left p-3.5">Action</th>
                  <th className="text-left p-3.5">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLogs.slice(0, 100).map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/70">
                    <td className="p-3.5 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(l.timestamp).toLocaleString()}
                    </td>
                    <td className="p-3.5 text-xs text-slate-700">{l.userEmail || 'System'}</td>
                    <td className="p-3.5">
                      <span className="bg-sky-50 text-sky-700 border border-sky-100 text-xs font-medium px-2.5 py-0.5 rounded-full">
                        {l.action}
                      </span>
                    </td>
                    <td className="p-3.5 text-xs text-slate-600 max-w-md">{l.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(founderProfile || founderLoading) && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                Founder History {founderProfile?.founderId ? `(${founderProfile.founderId})` : ''}
              </h2>
              <button
                onClick={() => setFounderProfile(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {founderLoading ? (
              <div className="text-center py-8 text-sm text-slate-500">Loading founder history...</div>
            ) : (
              <div className="space-y-4">
                {founderProfile.founder && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm">
                    <div className="font-semibold text-slate-900">{founderProfile.founder.name}</div>
                    <div className="text-slate-500">{founderProfile.founder.email}</div>
                    <div className="text-xs mt-1.5">
                      Status:{' '}
                      <span className={founderProfile.founder.suspended ? 'text-red-600 font-semibold' : 'text-emerald-600 font-semibold'}>
                        {founderProfile.founder.suspended ? 'Suspended' : 'Active'}
                      </span>
                    </div>
                  </div>
                )}
                <div>
                  <h3 className="text-sm font-semibold text-slate-800 mb-2">
                    Registered Items ({founderProfile.items?.length || 0})
                  </h3>
                  {founderProfile.items?.length ? (
                    <div className="space-y-2">
                      {founderProfile.items.map((it) => (
                        <div key={it.id} className="border border-slate-200 rounded-xl p-3 text-xs flex justify-between items-center">
                          <div>
                            <div className="font-semibold text-slate-800">{it.itemName}</div>
                            <div className="text-slate-500">
                              {it.type} · {it.category} · {it.location}
                            </div>
                          </div>
                          <StatusBadge status={it.status} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">No items registered.</p>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-800 mb-2">
                    Reports Against Founder ({founderProfile.reports?.length || 0})
                  </h3>
                  {founderProfile.reports?.length ? (
                    <div className="space-y-2">
                      {founderProfile.reports.map((rep) => (
                        <div key={rep.id} className="border border-red-200 bg-red-50/50 rounded-xl p-3 text-xs">
                          <div className="font-semibold text-slate-800">
                            {rep.reason} ({rep.status})
                          </div>
                          <div className="text-slate-600 mt-0.5">{rep.description}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">No reports filed against this Founder.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <ImageModal src={zoomSrc} isAuth alt="Claimant proof" onClose={() => setZoomSrc(null)} />
    </div>
  );
}
