import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, SearchCheck, LogOut, ShieldCheck, PlusCircle, Check, Copy, Home } from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  const copyFounderId = () => {
    if (!user?.founderId) return;
    navigator.clipboard?.writeText(user.founderId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const navClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition ${
      isActive ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:text-sky-700 hover:bg-slate-50'
    }`;

  return (
    <nav className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between h-16 items-center gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0" onClick={() => setOpen(false)}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-600 to-indigo-600 text-white flex items-center justify-center shadow-sm">
              <SearchCheck className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <span className="font-bold text-lg text-slate-900 tracking-tight">FindIt</span>
              <span className="hidden sm:block text-[10px] font-medium text-slate-400 uppercase tracking-wider">AI Lost &amp; Found</span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                  isActive ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:text-sky-700 hover:bg-slate-50'
                }`
              }
            >
              <Home className="w-4 h-4" />
              Home
            </NavLink>
            <NavLink to="/items" className={navClass}>Browse Items</NavLink>
            {user && <NavLink to="/report" className={navClass}>Report Item</NavLink>}
            {user && <NavLink to="/my-claims" className={navClass}>My Claims</NavLink>}
            {user && <NavLink to="/founder/my-items" className={navClass}>My Items</NavLink>}
            {user && <NavLink to="/founder/claims" className={navClass}>Review Claims</NavLink>}
            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 transition ${
                    isActive ? 'bg-amber-100 text-amber-800' : 'text-amber-700 hover:bg-amber-50'
                  }`
                }
              >
                <ShieldCheck className="w-4 h-4" />
                Admin
              </NavLink>
            )}
          </div>

          <div className="hidden md:flex items-center gap-2.5">
            {user ? (
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
                  <span className="text-sm font-medium text-slate-700 max-w-[140px] truncate">{user.name}</span>
                  {user.founderId && (
                    <button
                      type="button"
                      onClick={copyFounderId}
                      title="Copy your Founder ID"
                      className="inline-flex items-center gap-1 text-xs font-mono bg-sky-100 hover:bg-sky-200 text-sky-800 px-2 py-0.5 rounded-md transition"
                    >
                      {user.founderId}
                      {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 opacity-70" />}
                    </button>
                  )}
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 text-sm bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-600 px-3 py-2 rounded-xl font-medium transition"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-sky-700 px-3 py-2 rounded-xl hover:bg-slate-50 transition">
                  Sign In
                </Link>
                <Link to="/register" className="inline-flex items-center gap-1.5 text-sm font-semibold bg-sky-600 text-white px-4 py-2 rounded-xl hover:bg-sky-700 shadow-sm transition">
                  <PlusCircle className="w-4 h-4" />
                  Get Started
                </Link>
              </div>
            )}
          </div>

          <button
            onClick={() => setOpen(!open)}
            className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition"
            aria-label="Toggle Menu"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-1.5 text-sm shadow-lg">
          <NavLink
            to="/"
            end
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-2 rounded-lg font-medium ${
                isActive ? 'bg-sky-50 text-sky-700' : 'text-slate-700'
              }`
            }
          >
            <Home className="w-4 h-4" />
            Home
          </NavLink>
          <NavLink to="/items" onClick={() => setOpen(false)} className={({ isActive }) => `block px-3 py-2 rounded-lg font-medium ${isActive ? 'bg-sky-50 text-sky-700' : 'text-slate-700'}`}>Browse Items</NavLink>
          {user && <NavLink to="/report" onClick={() => setOpen(false)} className={({ isActive }) => `block px-3 py-2 rounded-lg font-medium ${isActive ? 'bg-sky-50 text-sky-700' : 'text-slate-700'}`}>Report Item</NavLink>}
          {user && <NavLink to="/my-claims" onClick={() => setOpen(false)} className={({ isActive }) => `block px-3 py-2 rounded-lg font-medium ${isActive ? 'bg-sky-50 text-sky-700' : 'text-slate-700'}`}>My Claims</NavLink>}
          {user && <NavLink to="/founder/my-items" onClick={() => setOpen(false)} className={({ isActive }) => `block px-3 py-2 rounded-lg font-medium ${isActive ? 'bg-sky-50 text-sky-700' : 'text-slate-700'}`}>My Items</NavLink>}
          {user && <NavLink to="/founder/claims" onClick={() => setOpen(false)} className={({ isActive }) => `block px-3 py-2 rounded-lg font-medium ${isActive ? 'bg-sky-50 text-sky-700' : 'text-slate-700'}`}>Review Claims</NavLink>}
          {isAdmin && <NavLink to="/admin" onClick={() => setOpen(false)} className="block px-3 py-2 rounded-lg font-semibold text-amber-700 bg-amber-50">Admin Dashboard</NavLink>}
          <div className="pt-3 mt-2 border-t border-slate-100">
            {user ? (
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-medium text-slate-800">{user.name}</div>
                  <div className="text-xs font-mono text-sky-700">{user.founderId}</div>
                </div>
                <button onClick={handleLogout} className="inline-flex items-center gap-1 bg-red-50 text-red-600 px-3 py-2 rounded-xl font-medium">
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link to="/login" onClick={() => setOpen(false)} className="flex-1 text-center border border-slate-200 py-2.5 rounded-xl font-medium text-slate-700">Sign In</Link>
                <Link to="/register" onClick={() => setOpen(false)} className="flex-1 text-center bg-sky-600 text-white py-2.5 rounded-xl font-semibold">Register</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
