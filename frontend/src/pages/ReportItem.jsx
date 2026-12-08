import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import PhotoDropzone from '../components/PhotoDropzone';
import { PackageCheck, Search, Lock, AlertCircle } from 'lucide-react';

const CATEGORIES = [
  'Electronics',
  'Documents & IDs',
  'Wallets & Bags',
  'Keys & Access Cards',
  'Clothing & Apparel',
  'Jewelry & Watches',
  'Books & Stationery',
  'Other',
];

export default function ReportItem() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    itemName: '',
    category: 'Electronics',
    color: '',
    location: '',
    itemDate: new Date().toISOString().split('T')[0],
    description: '',
    type: 'FOUND',
    privateClue: '',
  });
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    photos.forEach((p) => data.append('photos', p));

    try {
      const res = await API.post('/items', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      navigate(`/items/${res.data.id}`);
    } catch (err) {
      setError(typeof err.response?.data === 'string' ? err.response.data : 'Failed to report item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Report an Item</h1>
        <p className="text-sm text-slate-500 mt-1">Register a found item with hidden verification clues or report a lost belonging.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
        {error && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-xl mb-5 text-sm">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Report Type</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { val: 'FOUND', label: 'I Found an Item', icon: PackageCheck, active: 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-100' },
                { val: 'LOST', label: 'I Lost an Item', icon: Search, active: 'border-amber-500 bg-amber-50 text-amber-800 ring-2 ring-amber-100' },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.val}
                    type="button"
                    onClick={() => setForm({ ...form, type: t.val })}
                    className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm border-2 transition ${
                      form.type === t.val ? t.active : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Item Name *</label>
              <input
                required
                value={form.itemName}
                onChange={(e) => setForm({ ...form, itemName: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                placeholder="e.g. Blue Backpack"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:ring-2 focus:ring-sky-500 outline-none"
              >
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Color</label>
              <input
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                placeholder="e.g. Black & Silver"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Date *</label>
              <input
                type="date"
                required
                value={form.itemDate}
                onChange={(e) => setForm({ ...form, itemDate: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Location *</label>
            <input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
              placeholder="Where was it found or lost?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description (Public Clue)</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm h-24 focus:ring-2 focus:ring-sky-500 outline-none"
              placeholder="Share visible characteristics without giving away secret identifying details..."
            />
          </div>

          {form.type === 'FOUND' && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <label className="flex items-center gap-2 text-sm font-semibold text-amber-900 mb-1">
                <Lock className="w-4 h-4 text-amber-700" />
                Private Clue (Hidden from Public)
              </label>
              <p className="text-xs text-amber-700 mb-2">
                Only you and Admins can see this. Claimants must guess/describe these marks when claiming.
              </p>
              <textarea
                value={form.privateClue}
                onChange={(e) => setForm({ ...form, privateClue: e.target.value })}
                className="w-full border border-amber-200 rounded-xl px-3 py-2 text-sm h-20 bg-white focus:ring-2 focus:ring-amber-400 outline-none"
                placeholder="Unique scratches, engraving, sticker inside pocket, lock screen wallpaper..."
              />
            </div>
          )}

          <PhotoDropzone files={photos} onChange={setPhotos} label="Item Photos" />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-sky-600 text-white py-3 rounded-xl font-semibold hover:bg-sky-700 transition shadow-sm disabled:opacity-50"
          >
            {loading ? 'Publishing report...' : 'Submit Report'}
          </button>
        </form>
      </div>
    </div>
  );
}
