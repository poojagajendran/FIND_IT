import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API, { resolveApiUrl } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { TypeBadge, StatusBadge } from '../components/StatusBadge';
import ImageModal from '../components/ImageModal';
import {
  ArrowLeft,
  MapPin,
  Palette,
  Calendar,
  Shield,
  Lock,
  Flag,
  X,
  CheckCircle2,
  Image as ImageIcon,
} from 'lucide-react';

export default function ItemDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [item, setItem] = useState(null);
  const [privateClues, setPrivateClues] = useState([]);
  const [hasPrivateClue, setHasPrivateClue] = useState(false);
  const [activePhoto, setActivePhoto] = useState(0);
  const [zoomSrc, setZoomSrc] = useState(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState('FAKE_ITEM');
  const [desc, setDesc] = useState('');
  const [reportError, setReportError] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    API.get(`/items/${id}`)
      .then((r) => {
        setItem(r.data.item);
        setPrivateClues(r.data.privateClues || []);
        setHasPrivateClue(r.data.hasPrivateClue || false);
        setActivePhoto(0);
      })
      .catch(() => {});
  }, [id]);

  const submitReport = async (e) => {
    e.preventDefault();
    setReportError('');
    if (!desc.trim()) {
      setReportError('Please provide details explaining your report.');
      return;
    }
    try {
      await API.post('/reports', { itemId: parseInt(id, 10), reason, description: desc });
      setMsg('Report submitted successfully. An administrator will investigate.');
      setReportOpen(false);
      setDesc('');
    } catch (err) {
      setReportError(typeof err.response?.data === 'string' ? err.response.data : 'Error submitting report');
    }
  };

  if (!item) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse space-y-4">
        <div className="h-6 bg-slate-200 rounded w-32" />
        <div className="bg-white rounded-2xl border p-6 space-y-4">
          <div className="h-64 bg-slate-200 rounded-xl" />
          <div className="h-8 bg-slate-200 rounded w-1/2" />
          <div className="h-4 bg-slate-100 rounded w-full" />
        </div>
      </div>
    );
  }

  const isOwnListing = user?.founderId && item.founderId && user.founderId === item.founderId;
  const photos = item.photos || [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <Link to="/items" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-sky-700 mb-5 transition">
        <ArrowLeft className="w-4 h-4" />
        Back to Browse Items
      </Link>

      {msg && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 p-3.5 rounded-xl mb-5 text-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {photos.length > 0 ? (
          <div className="bg-slate-100">
            <div className="h-72 sm:h-96 overflow-hidden cursor-zoom-in" onClick={() => setZoomSrc(resolveApiUrl(photos[activePhoto]?.fileUrl))}>
              <img src={resolveApiUrl(photos[activePhoto]?.fileUrl)} alt={item.itemName} className="w-full h-full object-cover" />
            </div>
            {photos.length > 1 && (
              <div className="flex gap-2 p-3 bg-slate-50 border-t border-slate-200 overflow-x-auto">
                {photos.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActivePhoto(i)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition ${
                      activePhoto === i ? 'border-sky-600 ring-2 ring-sky-200' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={resolveApiUrl(p.fileUrl)} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="h-44 bg-slate-50 border-b border-slate-100 flex flex-col items-center justify-center text-slate-300">
            <ImageIcon className="w-10 h-10 mb-1" />
            <span className="text-xs font-medium">No photos uploaded</span>
          </div>
        )}

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap gap-2 mb-4">
            <TypeBadge type={item.type} />
            <StatusBadge status={item.status} />
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">{item.category}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">{item.itemName}</h1>
          <p className="text-slate-600 leading-relaxed mb-6">{item.description || 'No public description provided.'}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 border border-slate-200/80 rounded-xl p-4 text-sm mb-6">
            <div className="flex items-center gap-2 text-slate-600">
              <MapPin className="w-4 h-4 text-sky-600 shrink-0" />
              <span><strong className="text-slate-800">Location:</strong> {item.location}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Palette className="w-4 h-4 text-sky-600 shrink-0" />
              <span><strong className="text-slate-800">Color:</strong> {item.color || 'N/A'}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Calendar className="w-4 h-4 text-sky-600 shrink-0" />
              <span><strong className="text-slate-800">Date:</strong> {item.itemDate}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Shield className="w-4 h-4 text-sky-600 shrink-0" />
              <span>
                <strong className="text-slate-800">Founder ID:</strong>{' '}
                <span className="font-mono text-sky-700 font-medium">{item.founderId || 'N/A'}</span>
              </span>
            </div>
          </div>

          {privateClues.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
              <h3 className="font-semibold text-amber-900 flex items-center gap-2 mb-2 text-sm">
                <Lock className="w-4 h-4" /> Private Clues (Founder / Admin Only)
              </h3>
              {privateClues.map((c, i) => (
                <p key={i} className="text-sm text-amber-800">• {c.clueDescription}</p>
              ))}
            </div>
          )}

          {hasPrivateClue && privateClues.length === 0 && (
            <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 mb-6 text-sm text-sky-800 flex items-start gap-2.5">
              <Lock className="w-4 h-4 mt-0.5 shrink-0 text-sky-600" />
              <span>This item includes hidden private clues. You will be asked to describe them when submitting an ownership claim.</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            {item.type === 'FOUND' && item.status === 'AVAILABLE' && user && !isOwnListing && (
              <Link
                to={`/items/${item.id}/claim`}
                className="inline-flex items-center gap-2 bg-sky-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-sky-700 transition shadow-sm"
              >
                Claim This Item
              </Link>
            )}
            {item.type === 'FOUND' && item.status === 'AVAILABLE' && !user && (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 bg-sky-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-sky-700 transition shadow-sm"
              >
                Sign in to Claim
              </Link>
            )}
            {isOwnListing && (
              <span className="text-xs font-medium bg-slate-100 text-slate-600 px-3.5 py-2 rounded-xl">
                You registered this item
              </span>
            )}
            {user && !isOwnListing && (
              <button
                type="button"
                onClick={() => {
                  setReportError('');
                  setReportOpen(true);
                }}
                className="inline-flex items-center gap-2 bg-red-50 text-red-600 px-5 py-2.5 rounded-xl font-medium hover:bg-red-100 transition border border-red-200"
              >
                <Flag className="w-4 h-4" />
                Report Listing / Founder
              </button>
            )}
          </div>
        </div>
      </div>

      {reportOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Flag className="w-5 h-5 text-red-600" />
                Report Suspicious Listing
              </h2>
              <button type="button" onClick={() => setReportOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            {reportError && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl mb-3">{reportError}</div>}
            <form onSubmit={submitReport} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Reason</label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white"
                >
                  <option value="FAKE_ITEM">Fake Item Information</option>
                  <option value="SUSPICIOUS_PHOTOS">Suspicious Photos</option>
                  <option value="MISLEADING_DETAILS">Misleading Details</option>
                  <option value="SUSPICIOUS_BEHAVIOR">Suspicious Behavior</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Details</label>
                <textarea
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Describe why this listing or Founder appears suspicious..."
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm h-24"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit" className="flex-1 bg-red-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-red-700 transition">
                  Submit Report
                </button>
                <button type="button" onClick={() => setReportOpen(false)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-200 transition">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ImageModal src={zoomSrc} alt={item.itemName} onClose={() => setZoomSrc(null)} />
    </div>
  );
}
