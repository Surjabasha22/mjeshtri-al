import { useState } from 'react';
import { Upload, X, Loader2, Camera, ImagePlus } from 'lucide-react';
import { uploadPhoto } from '../lib/api';

export default function ImageUpload({ multiple = false, value, onChange, label, hint, max = 6, maxSide, quality }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const items = multiple ? (value || []) : (value ? [value] : []);

  const handleFiles = async (fileList) => {
    const slots = multiple ? Math.max(0, max - items.length) : 1;
    const all = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (multiple && all.length > slots) {
      setError(slots === 0 ? `Mund të shtosh maksimumi ${max} foto.` : `Mund të shtosh edhe vetëm ${slots} foto (maksimumi ${max}). U ngarkuan të parat ${slots}.`);
    } else {
      setError('');
    }
    const files = all.slice(0, slots);
    if (!files.length) return;
    setUploading(true);
    try {
      const urls = [];
      for (const f of files) {
        const url = await uploadPhoto(f, { maxSide, quality });
        if (url) urls.push(url);
      }
      if (multiple) onChange([...items, ...urls]);
      else onChange(urls[0] || null);
    } catch (e) {
      setError('Ngarkimi dështoi. Provo përsëri.');
    } finally {
      setUploading(false);
    }
  };

  const remove = (idx) => {
    if (multiple) onChange(items.filter((_, i) => i !== idx));
    else onChange(null);
  };

  return (
    <div>
      {label && <label className="text-sm font-semibold block mb-1.5 text-[#17201e]">{label}</label>}
      <div className="flex flex-wrap gap-3">
        {items.map((src, i) => (
          <div key={i} className="relative w-24 h-24 rounded-2xl overflow-hidden border border-[#dfe7e4] group">
            <img src={src} alt="" className="w-full h-full object-cover" />
            <button type="button" onClick={() => remove(i)} className="absolute top-1 right-1 w-6 h-6 bg-black/60 text-white rounded-full flex items-center justify-center hover:bg-black/80">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        {(multiple ? items.length < max : items.length === 0) && (
          <label className="w-24 h-24 rounded-2xl border-2 border-dashed border-[#cdd8d4] flex flex-col items-center justify-center cursor-pointer hover:border-[#ff7a1a] hover:bg-[#fff8f2] transition-colors text-[#687572]">
            {uploading ? (
              <Loader2 className="w-5 h-5 animate-spin text-[#ff7a1a]" />
            ) : multiple ? (
              <><ImagePlus className="w-5 h-5" /><span className="text-[10px] mt-1">Shto foto</span></>
            ) : (
              <><Camera className="w-5 h-5" /><span className="text-[10px] mt-1">Foto</span></>
            )}
            <input type="file" accept="image/*" multiple={multiple} className="hidden" onChange={(e) => handleFiles(e.target.files)} />
          </label>
        )}
      </div>
      {multiple && <p className="text-xs text-[#687572] mt-2">{items.length}/{max} foto</p>}
      {hint && <p className="text-xs text-[#687572] mt-1">{hint}</p>}
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
      {uploading && <p className="text-xs text-[#ff7a1a] mt-1">Duke ngarkuar...</p>}
    </div>
  );
}
