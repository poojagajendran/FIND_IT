import { X } from 'lucide-react';
import AuthImage from './AuthImage';

export default function ImageModal({ src, isAuth = false, alt = 'Preview', onClose }) {
  if (!src) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="absolute top-3 right-3 z-10 bg-slate-900/75 hover:bg-slate-900 text-white p-2 rounded-full transition"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="bg-slate-100 flex items-center justify-center max-h-[82vh]">
          {isAuth ? (
            <AuthImage src={src} alt={alt} className="max-h-[80vh] w-auto object-contain" />
          ) : (
            <img src={src} alt={alt} className="max-h-[80vh] w-auto object-contain" />
          )}
        </div>
      </div>
    </div>
  );
}
