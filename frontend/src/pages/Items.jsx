import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import API, { resolveApiUrl } from '../api/axios';
import { TypeBadge, StatusBadge } from '../components/StatusBadge';
import { Search, RotateCcw, MapPin, Calendar, Image as ImageIcon } from 'lucide-react';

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

const STATUSES = ['AVAILABLE', 'CLAIM_SUBMITTED', 'UNDER_VERIFICATION', 'RETURNED'];

export default function Items() {
  const [items, setItems] = useState([]);
  const [type, setType] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchItems = useCallback(() => {
    setLoading(true);
    const params = {};
    if (type) params.type = type;
    if (category) params.category = category;
    if (status) params.status = status;
    if (keyword.trim()) params.keyword = keyword.trim();

    API.get('/items', { params })
      .then((r) => setItems(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [type, category, status, keyword]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchItems();
    }, 200);
    return () => clearTimeout(timer);
  }, [type, category, status, fetchItems]);

  const clearFilters = () => {
    setType('');
    setCategory('');
    setStatus('');
    setKeyword('');
  };

  const hasFilters = Boolean(type || category || status || keyword);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Browse Items</h1>
          <p className="text-sm text-slate-500 mt-1">Search lost and found reports by type, category, status, or Founder ID</p>
        </div>
        <div className="text-xs font-medium text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-full w-fit">
          {loading ? 'Searching...' : `${items.length} item${items.length === 1 ? '' : 's'} shown`}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Type</label>
          <select value={type} onChange={(e) => setType(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-sky-500 outline-none">
            <option value="">All Types</option>
            <option value="FOUND">Found</option>
            <option value="LOST">Lost</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-sky-500 outline-none">
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-sky-500 outline-none">
            <option value="">All Statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-500 mb-1">Keyword / Location / Founder ID</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Wallet, library, FND-..."
                className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                onKeyDown={(e) => e.key === 'Enter' && fetchItems()}
              />
            </div>
            <button onClick={fetchItems} className="bg-sky-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-sky-700 transition shrink-0">
              Search
            </button>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                title="Reset filters"
                className="inline-flex items-center gap-1 border border-slate-200 text-slate-600 hover:bg-slate-50 px-3 py-2 rounded-xl text-sm transition shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse">
              <div className="h-44 bg-slate-200" />
              <div className="p-4 space-y-2.5">
                <div className="h-4 bg-slate-200 rounded w-1/3" />
                <div className="h-5 bg-slate-200 rounded w-2/3" />
                <div className="h-3 bg-slate-100 rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 text-center py-16 px-4">
          <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-lg font-semibold text-slate-700">No matching items found</p>
          <p className="text-sm text-slate-400 mt-1">Try adjusting your search keywords or clearing filters.</p>
          {hasFilters && (
            <button onClick={clearFilters} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 hover:text-sky-700">
              <RotateCcw className="w-4 h-4" /> Reset all filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <Link
              key={item.id}
              to={`/items/${item.id}`}
              className="bg-white rounded-2xl shadow-sm hover:shadow-md border border-slate-200/90 hover:border-sky-200 overflow-hidden transition group flex flex-col"
            >
              <div className="h-44 bg-slate-100 overflow-hidden flex items-center justify-center">
                {item.photos?.length > 0 ? (
                  <img
                    src={resolveApiUrl(item.photos[0].fileUrl)}
                    alt={item.itemName}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                ) : (
                  <div className="flex flex-col items-center text-slate-300">
                    <ImageIcon className="w-9 h-9 mb-1" />
                    <span className="text-xs font-medium">{item.category}</span>
                  </div>
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <div className="flex justify-between items-center gap-2 mb-2.5">
                  <TypeBadge type={item.type} />
                  <StatusBadge status={item.status} />
                </div>
                <h3 className="font-semibold text-slate-900 group-hover:text-sky-700 transition">{item.itemName}</h3>
                <p className="text-sm text-slate-500 mt-1 line-clamp-2 flex-1">{item.description || 'No description provided.'}</p>
                <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 truncate"><MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {item.location}</span>
                    <span className="inline-flex items-center gap-1 shrink-0"><Calendar className="w-3.5 h-3.5 text-slate-400" /> {item.itemDate}</span>
                  </div>
                  {item.founderId && <div className="text-sky-600 font-mono font-medium">Founder: {item.founderId}</div>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
