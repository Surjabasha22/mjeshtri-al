import { useEffect, useState } from 'react';
import { Hammer, X, Share, MoreVertical, Plus } from 'lucide-react';

const KEY = 'mjeshtri-install-dismissed';
const DAYS = 14;

const isStandalone = () =>
  (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
  (typeof navigator !== 'undefined' && navigator.standalone === true);

function recentlyDismissed() {
  try {
    const t = Number(localStorage.getItem(KEY) || 0);
    return t && Date.now() - t < DAYS * 24 * 3600 * 1000;
  } catch { return false; }
}

// Kartë e vogël "Instalo aplikacionin": në Android/Chrome instalon direkt, në iPhone tregon hapat.
export default function InstallApp() {
  const [prompt, setPrompt] = useState(null);
  const [hidden, setHidden] = useState(() => isStandalone() || recentlyDismissed());
  const [help, setHelp] = useState(false);

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);

  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setPrompt(e); };
    const onInstalled = () => { setHidden(true); setPrompt(null); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const dismiss = () => {
    try { localStorage.setItem(KEY, String(Date.now())); } catch { /* ignore */ }
    setHidden(true);
  };

  const install = async () => {
    if (prompt) {
      prompt.prompt();
      try { const r = await prompt.userChoice; if (r.outcome === 'accepted') setHidden(true); } catch { /* ignore */ }
      setPrompt(null);
    } else {
      setHelp(true);
    }
  };

  // Shfaqet vetëm kur ka kuptim: ka ofertë instalimi, ose është telefon (iPhone/Android).
  if (hidden || !(prompt || isIOS || isAndroid)) return null;

  return (
    <>
      <div className="max-w-screen-xl mx-auto px-4 md:px-6 mt-4">
        <div className="flex items-center gap-3 bg-[#0b3b34] text-white rounded-2xl pl-3 pr-2 py-2.5 shadow-sm">
          <div className="w-10 h-10 shrink-0 rounded-xl bg-white/10 flex items-center justify-center"><Hammer className="w-5 h-5 text-[#ff7a1a]" /></div>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="font-bold text-sm truncate">Instalo Mjeshtri.al si aplikacion</div>
            <div className="text-xs text-white/70 truncate">Falas · pa App Store e Play Store</div>
          </div>
          <button onClick={install} className="shrink-0 h-9 px-4 bg-[#ff7a1a] hover:bg-[#df5e00] text-white text-sm font-bold rounded-xl transition-colors">Instalo</button>
          <button onClick={dismiss} aria-label="Mbyll" className="shrink-0 w-8 h-8 rounded-full text-white/60 hover:text-white flex items-center justify-center"><X className="w-4 h-4" /></button>
        </div>
      </div>

      {help && (
        <div className="fixed inset-0 z-[450] bg-black/60 flex items-end sm:items-center justify-center p-3" onClick={() => setHelp(false)}>
          <div onClick={(e) => e.stopPropagation()} className="bg-white w-full max-w-sm rounded-3xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-black text-[#17201e]">Si ta instalosh</h3>
              <button onClick={() => setHelp(false)} aria-label="Mbyll" className="w-8 h-8 rounded-full bg-[#f5f8f7] flex items-center justify-center"><X className="w-4 h-4" /></button>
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
      )}
    </>
  );
}
