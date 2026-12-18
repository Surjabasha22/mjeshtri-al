import { useEffect, useRef, useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useBackClose } from '../lib/useBackClose';

export default function PhotoViewer({ photos, start = 0, onClose }) {
  const [i, setI] = useState(start);
  const touch = useRef(null);
  useBackClose(onClose);

  const n = photos.length;
  const prev = () => setI((v) => (v - 1 + n) % n);
  const next = () => setI((v) => (v + 1) % n);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [n]);

  const onTouchStart = (e) => { touch.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touch.current == null) return;
    const dx = e.changedTouches[0].clientX - touch.current;
    touch.current = null;
    if (Math.abs(dx) > 50 && n > 1) (dx < 0 ? next : prev)();
  };

  return (
    <div className="fixed inset-0 z-[500] bg-black/95 flex items-center justify-center" onClick={(e) => { e.stopPropagation(); onClose(); }} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <button onClick={(e) => { e.stopPropagation(); onClose(); }} aria-label="Mbyll" className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center z-10"><X className="w-6 h-6" /></button>
      <div className="absolute top-5 left-1/2 -translate-x-1/2 text-white/80 text-sm font-semibold">{i + 1} / {n}</div>
      {n > 1 && (
        <>
          <button onClick={(e) => { e.stopPropagation(); prev(); }} aria-label="Para" className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center z-10"><ChevronLeft className="w-6 h-6" /></button>
          <button onClick={(e) => { e.stopPropagation(); next(); }} aria-label="Pas" className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center z-10"><ChevronRight className="w-6 h-6" /></button>
        </>
      )}
      <img src={photos[i]} alt={`Punim ${i + 1}`} className="max-w-full max-h-full object-contain select-none" onClick={(e) => e.stopPropagation()} draggable={false} />
    </div>
  );
}
