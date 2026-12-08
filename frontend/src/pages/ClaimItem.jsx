import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../api/axios';
import PhotoDropzone from '../components/PhotoDropzone';
import { ArrowLeft, Lock, ShieldCheck, AlertCircle } from 'lucide-react';

const EVIDENCE_TYPES = [
  { value: 'IDENTIFYING_MARKS', label: 'Unique Identifying Marks' },
  { value: 'SERIAL_NUMBER', label: 'Serial Number / Device ID' },
  { value: 'PURCHASE_RECEIPT', label: 'Purchase Receipt / Invoice' },
  { value: 'DETAILED_DESCRIPTION', label: 'Detailed Contents Description' },
];

export default function ClaimItem() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [form, setForm] = useState({
    explanation: '',
    privateClueAnswer: '',
    evidenceType: 'IDENTIFYING_MARKS',
    evidenceDetails: '',
  });
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    API.get(`/items/${id}`)
      .then((r) => setItem(r.data.item))
      .catch(() => {});
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    photos.forEach((p) => data.append('proofPhotos', p));

    try {
      await API.post(`/claims/items/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
      navigate('/my-claims');
    } catch (err) {
      setError(typeof err.response?.data === 'string' ? err.response.data : 'Failed to submit claim');
    } finally {
      setLoading(false);
    }
  };

  if (!item) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 animate-pulse space-y-4">
        <div className="h-6 bg-slate-200 rounded w-32" />
        <div className="bg-white rounded-2xl border p-6 space-y-4">
          <div className="h-8 bg-slate-200 rounded w-2/3" />
          <div className="h-32 bg-slate-100 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <Link to={`/items/${id}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-sky-700 mb-5 transition">
        <ArrowLeft className="w-4 h-4" /> Back to Item Details
      </Link>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Submit Ownership Claim</h1>
        <div className="mt-3 mb-6 bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 text-sm flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-semibold text-slate-800">{item.itemName}</span>
            <span className="text-slate-500"> · {item.location}</span>
          </div>
          <span className="text-xs font-mono text-sky-700 bg-sky-50 px-2.5 py-1 rounded-md border border-sky-200">
            Founder: {item.founderId}
          </span>
        </div>

        {error && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-xl mb-5 text-sm">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-medium text-slate-700">Explain why this item is yours *</label>
              <span className={`text-xs ${form.explanation.trim().length >= 10 ? 'text-emerald-600' : 'text-slate-400'}`}>
                {form.explanation.trim().length}/10+ chars
              </span>
            </div>
            <textarea
              required
              minLength={10}
              value={form.explanation}
              onChange={(e) => setForm({ ...form, explanation: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm h-24 focus:ring-2 focus:ring-sky-500 outline-none"
              placeholder="Explain when and where you lost it and how you can prove ownership..."
            />
          </div>

          <div className="bg-sky-50 border border-sky-200 rounded-xl p-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-sky-900 mb-1">
              <Lock className="w-4 h-4 text-sky-600" /> Answer Hidden Private Clue
            </label>
            <p className="text-xs text-sky-700 mb-2">
              Describe unique identifying marks, hidden contents, or scratches. Our AI model compares this against the Founder&apos;s locked clue.
            </p>
            <textarea
              value={form.privateClueAnswer}
              onChange={(e) => setForm({ ...form, privateClueAnswer: e.target.value })}
              className="w-full border border-sky-200 rounded-xl px-3 py-2 text-sm h-20 bg-white focus:ring-2 focus:ring-sky-400 outline-none"
              placeholder="Scratches, engravings, stickers, inside pocket items..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Evidence Type</label>
              <select
                value={form.evidenceType}
                onChange={(e) => setForm({ ...form, evidenceType: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:ring-2 focus:ring-sky-500 outline-none"
              >
                {EVIDENCE_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Evidence Reference / Details</label>
              <input
                value={form.evidenceDetails}
                onChange={(e) => setForm({ ...form, evidenceDetails: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                placeholder="Serial number, receipt ID, notes..."
              />
            </div>
          </div>

          <div>
            <PhotoDropzone
              files={photos}
              onChange={setPhotos}
              label="Ownership Proof Photos / Screenshots"
              hint="Restricted access: visible only to you, the Founder, and Admins"
            />
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Protected behind authenticated JWT access control</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-sky-600 text-white py-3 rounded-xl font-semibold hover:bg-sky-700 transition shadow-sm disabled:opacity-50"
          >
            {loading ? 'Submitting claim...' : 'Submit Ownership Claim'}
          </button>
        </form>
      </div>
    </div>
  );
}
