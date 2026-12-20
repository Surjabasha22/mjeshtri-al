import { X, Share, MoreVertical, Plus } from 'lucide-react';

// Hapat e instalimit kur shfletuesi nuk e ofron vetë (iPhone dhe disa shfletues Android).
export default function InstallHelp({ isIOS, onClose }) {
  return (
    <div className="fixed inset-0 z-[450] bg-black/60 flex items-end sm:items-center justify-center p-3" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="bg-white w-full max-w-sm rounded-3xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-black text-[#17201e]">Si ta instalosh</h3>
          <button onClick={onClose} aria-label="Mbyll" className="w-8 h-8 rounded-full bg-[#f5f8f7] flex items-center justify-center"><X className="w-4 h-4" /></button>
        </div>
        {isIOS ? (
          <ol className="space-y-3 text-sm text-[#17201e]">
            <li className="flex items-start gap-2"><span className="font-bold text-[#ff7a1a]">1.</span><span>Hape faqen në <b>Safari</b> dhe prek ikonën <Share className="inline w-4 h-4 -mt-1" /> <b>Share</b> (poshtë në qendër).</span></li>
            <li className="flex items-start gap-2"><span className="font-bold text-[#ff7a1a]">2.</span><span>Zgjidh <b>Add to Home Screen</b> <Plus className="inline w-4 h-4 -mt-1" /> (Shto në ekranin fillestar).</span></li>
            <li className="flex items-start gap-2"><span className="font-bold text-[#ff7a1a]">3.</span><span>Prek <b>Add</b>. Ikona e Mjeshtri.al shfaqet në telefon.</span></li>
          </ol>
        ) : (
          <ol className="space-y-3 text-sm text-[#17201e]">
            <li className="flex items-start gap-2"><span className="font-bold text-[#ff7a1a]">1.</span><span>Prek menunë <MoreVertical className="inline w-4 h-4 -mt-1" /> të shfletuesit (lart djathtas).</span></li>
            <li className="flex items-start gap-2"><span className="font-bold text-[#ff7a1a]">2.</span><span>Zgjidh <b>Instalo aplikacionin</b> ose <b>Shto në ekranin fillestar</b>.</span></li>
            <li className="flex items-start gap-2"><span className="font-bold text-[#ff7a1a]">3.</span><span>Konfirmo. Ikona e Mjeshtri.al shfaqet në telefon.</span></li>
          </ol>
        )}
      </div>
    </div>
  );
}
