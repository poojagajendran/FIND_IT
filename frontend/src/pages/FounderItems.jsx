import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API, { resolveApiUrl } from '../api/axios';
import { TypeBadge, StatusBadge } from '../components/StatusBadge';
import { Plus, MapPin, Calendar, Image as ImageIcon, PackageOpen } from 'lucide-react';

export default function FounderItems() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/founder/my-items')
      .then((r) => setItems(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10 space-y-4 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-56" />
        {[1, 2].map((n) => <div key={n} className="h-28 bg-white rounded-2xl border" />)}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">My Registered Items</h1>
          <p className="text-sm text-slate-500 mt-1">Lost and found items you have published</p>
        </div>
        <div className="flex gap-2">
          <Link to="/founder/claims" className="border border-slate-200 bg-white text-slate-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-slate-50 transition">
            Review Claims
          </Link>
          <Link to="/report" className="inline-flex items-center gap-1.5 bg-sky-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-sky-700 transition">
            <Plus className="w-4 h-4" /> Report Item
          </Link>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 text-center py-16 px-4">
          <PackageOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="font-semibold text-slate-700">You haven&apos;t registered any items yet</p>
          <p className="text-sm text-slate-400 mt-1 mb-4">Report a found or lost item to start tracking it here.</p>
          <Link to="/report" className="inline-flex items-center gap-1.5 bg-sky-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-sky-700 transition">
            <Plus className="w-4 h-4" /> Report an Item
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <Link
              key={item.id}
              to={`/items/${item.id}`}
              className="flex flex-col sm:flex-row bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md hover:border-sky-200 transition group"
            >
              <div className="sm:w-40 h-36 sm:h-auto bg-slate-100 flex items-center justify-center shrink-0">
                {item.photos?.length > 0 ? (
                  <img src={resolveApiUrl(item.photos[0].fileUrl)} alt={item.itemName} className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="w-8 h-8 text-slate-300" />
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-lg text-slate-900 group-hover:text-sky-700 transition">{item.itemName}</h3>
                    <p className="text-sm text-slate-500 mt-0.5">{item.category}</p>
                  </div>
                  <div className="flex gap-2">
                    <TypeBadge type={item.type} />
                    <StatusBadge status={item.status} />
                  </div>
                </div>
                <div className="flex flex-wrap gap-4 text-xs text-slate-500 mt-4">
                  <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-slate-400" /> {item.location}</span>
                  <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-slate-400" /> {item.itemDate}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
