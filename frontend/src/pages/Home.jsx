import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API, { resolveApiUrl } from '../api/axios';
import { TypeBadge, StatusBadge } from '../components/StatusBadge';
import {
  PackageCheck,
  Search,
  CheckCircle2,
  MapPin,
  Calendar,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Lock,
  Image as ImageIcon,
} from 'lucide-react';

export default function Home() {
  const [stats, setStats] = useState({});
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/stats')
      .then((r) => {
        setStats(r.data);
        setItems(r.data.recentItems || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-sky-900 to-indigo-900 text-white">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,#38bdf8,transparent_45%),radial-gradient(circle_at_bottom_left,#818cf8,transparent_45%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 rounded-full px-4 py-1.5 text-xs font-medium text-sky-100 mb-6">
            <Sparkles className="w-3.5 h-3.5 text-sky-300" />
            Logistic Regression Ownership Verification &amp; Protected Proof
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-5">
            Reuniting Lost Belongings <span className="text-sky-300">Safely</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-200 max-w-2xl mx-auto mb-8 leading-relaxed">
            Report found or lost items, keep secret identifying clues hidden from the public, and let our AI verification score assist Founders and Admins in confirming genuine ownership.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3.5">
            <Link
              to="/items"
              className="inline-flex items-center justify-center gap-2 bg-white text-slate-900 font-semibold px-6 py-3.5 rounded-xl hover:bg-sky-50 transition shadow-lg"
            >
              <Search className="w-4 h-4 text-sky-600" />
              Browse Lost &amp; Found
            </Link>
            <Link
              to="/report"
              className="inline-flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 text-white font-semibold px-6 py-3.5 rounded-xl transition shadow-lg shadow-sky-950/30"
            >
              Report an Item
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 -mt-10 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Found Items', val: stats.totalFound, icon: PackageCheck, tone: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
            { label: 'Lost Items', val: stats.totalLost, icon: Search, tone: 'text-amber-600 bg-amber-50 border-amber-100' },
            { label: 'Returned Safely', val: stats.totalReturned, icon: CheckCircle2, tone: 'text-sky-600 bg-sky-50 border-sky-100' },
          ].map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-md border border-slate-100 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${s.tone}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-3xl font-extrabold text-slate-900">{s.val ?? 0}</div>
                  <div className="text-sm font-medium text-slate-500">{s.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: Lock,
              title: 'Hidden Private Clues',
              desc: 'Founders lock unique identifying details on registration so only genuine owners can answer them.',
            },
            {
              icon: Sparkles,
              title: 'AI Logistic Regression Assist',
              desc: 'Automatically scores clue similarity, description overlap, evidence, and Founder review ratings.',
            },
            {
              icon: ShieldCheck,
              title: 'Admin Handover Verification',
              desc: 'Claimant proof photos stay restricted to the Founder and Admin until physical handover is confirmed.',
            },
          ].map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 text-sm">{f.title}</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Recently Reported Items</h2>
            <p className="text-sm text-slate-500 mt-0.5">Latest lost and found reports across the portal</p>
          </div>
          <Link to="/items" className="inline-flex items-center gap-1 text-sm font-semibold text-sky-600 hover:text-sky-700">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse">
                <div className="h-40 bg-slate-200" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-slate-200 rounded w-1/3" />
                  <div className="h-5 bg-slate-200 rounded w-2/3" />
                  <div className="h-3 bg-slate-100 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 text-center py-14 px-4">
            <PackageCheck className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 font-medium">No items reported yet</p>
            <p className="text-sm text-slate-400 mt-1 mb-4">Be the first to report a lost or found item.</p>
            <Link to="/report" className="inline-flex items-center gap-2 bg-sky-600 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-sky-700 transition">
              Report an Item
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <Link
                key={item.id}
                to={`/items/${item.id}`}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-sky-200 overflow-hidden transition group flex flex-col"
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
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <TypeBadge type={item.type} />
                    <StatusBadge status={item.status} />
                  </div>
                  <h3 className="font-semibold text-lg text-slate-900 group-hover:text-sky-700 transition">{item.itemName}</h3>
                  <p className="text-sm text-slate-500 mt-1 line-clamp-2 flex-1">{item.description || 'No public description provided.'}</p>
                  <div className="flex flex-wrap items-center gap-3 mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-slate-400" /> {item.location}</span>
                    <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-slate-400" /> {item.itemDate}</span>
                  </div>
                  {item.founderId && (
                    <div className="mt-2 text-xs font-mono text-sky-600 font-medium">Founder: {item.founderId}</div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
