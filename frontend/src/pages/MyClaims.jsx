import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import AuthImage from '../components/AuthImage';
import ImageModal from '../components/ImageModal';
import { StatusBadge, AIScoreBadge } from '../components/StatusBadge';
import { FileCheck2, CheckCircle2, Clock } from 'lucide-react';

export default function MyClaims() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [zoomSrc, setZoomSrc] = useState(null);

  useEffect(() => {
    API.get('/claims/my')
      .then((r) => setClaims(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10 space-y-4 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-44" />
        {[1, 2].map((n) => <div key={n} className="h-36 bg-white rounded-2xl border" />)}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">My Claims</h1>
          <p className="text-sm text-slate-500 mt-1">Track AI verification scores, Admin decisions, and item handovers</p>
        </div>
        <Link to="/items" className="text-sm font-semibold text-sky-600 hover:text-sky-700">Browse Found Items</Link>
      </div>

      {claims.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 text-center py-16 px-4">
          <FileCheck2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="font-semibold text-slate-700">No ownership claims submitted yet</p>
          <p className="text-sm text-slate-400 mt-1 mb-4">Browse found items and submit a claim if you spot your belonging.</p>
          <Link to="/items?type=FOUND" className="inline-flex bg-sky-600 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-sky-700 transition">
            Browse Found Items
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {claims.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link to={`/items/${c.item?.id}`} className="font-bold text-lg text-slate-900 hover:text-sky-700 transition">
                      {c.item?.itemName || `Claim #${c.id}`}
                    </Link>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="text-sm text-slate-600 mt-1.5">{c.explanation}</p>
                  <div className="flex items-center gap-3 text-xs text-slate-400 mt-2">
                    <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Filed {new Date(c.createdAt).toLocaleDateString()}</span>
                    {c.item?.founderId && <span className="font-mono text-sky-600">Founder: {c.item.founderId}</span>}
                  </div>
                </div>
                {c.handoverConfirmed && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-xl shrink-0">
                    <CheckCircle2 className="w-4 h-4" /> Handover Confirmed
                  </span>
                )}
              </div>

              <AIScoreBadge
                score={c.aiScore}
                recommendation={c.aiRecommendation}
                clueMatchPercentage={c.clueMatchPercentage}
              />

              {c.proofPhotos?.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-slate-500 mb-2">Submitted Proof Photos</div>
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

              {c.decisionReason && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm text-slate-700">
                  <strong className="text-slate-900">Admin Decision:</strong> {c.decisionReason}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <ImageModal src={zoomSrc} isAuth alt="Submitted proof" onClose={() => setZoomSrc(null)} />
    </div>
  );
}
