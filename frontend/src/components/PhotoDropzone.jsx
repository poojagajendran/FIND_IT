import { useEffect, useState } from 'react';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';

export default function PhotoDropzone({ files, onChange, label = 'Upload Photos', hint = 'PNG, JPG, WEBP up to 10MB' }) {
  const [previews, setPreviews] = useState([]);

  useEffect(() => {
    const urls = files.map((file) => ({
      name: file.name,
      size: file.size,
      url: URL.createObjectURL(file),
    }));
    setPreviews(urls);
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u.url));
    };
  }, [files]);

  const handleSelect = (selectedList) => {
    const incoming = Array.from(selectedList || []).filter((f) => f.type.startsWith('image/'));
    if (incoming.length > 0) {
      onChange([...files, ...incoming]);
    }
  };

  const removeAt = (idx) => {
    onChange(files.filter((_, i) => i !== idx));
  };

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleSelect(e.dataTransfer.files);
        }}
        className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-sky-400 bg-slate-50/70 hover:bg-sky-50/40 rounded-xl p-5 cursor-pointer transition text-center"
      >
        <UploadCloud className="w-7 h-7 text-sky-600 mb-2" />
        <span className="text-sm font-medium text-slate-700">Click to select or drag &amp; drop images</span>
        <span className="text-xs text-slate-400 mt-0.5">{hint}</span>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => {
            handleSelect(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
        />
      </label>

      {previews.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-3">
          {previews.map((p, i) => (
            <div key={i} className="relative group rounded-xl overflow-hidden border border-slate-200 bg-white">
              <img src={p.url} alt={p.name} className="w-full h-24 object-cover" />
              <button
                type="button"
                onClick={() => removeAt(i)}
                aria-label={`Remove ${p.name}`}
                className="absolute top-1.5 right-1.5 bg-slate-900/75 hover:bg-red-600 text-white rounded-full p-1 transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              <div className="px-2 py-1 text-[10px] text-slate-500 truncate flex items-center gap-1">
                <ImageIcon className="w-3 h-3 shrink-0" />
                <span className="truncate">{p.name}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
