import { useState } from 'react';
import { Share2, Check } from 'lucide-react';

// Buton i vogël për të ndarë linkun e profilit (WhatsApp, Facebook, SMS...). Nëse pajisja nuk ka menunë e ndarjes, kopjon linkun.
export default function ShareButton({ pro, className = '', compact = false }) {
  const [done, setDone] = useState(false);
  const name = `${pro.first_name || ''} ${pro.last_name || ''}`.trim();
  const url = `${window.location.origin}/mjeshtri/${pro.id}`;

  const share = async () => {
    const data = { title: `${name} te Mjeshtri.al`, text: `${name} — ${pro.city_name || ''}. Shiko profilin te Mjeshtri.al`, url };
    try {
      if (navigator.share) { await navigator.share(data); return; }
    } catch (e) { if (e?.name === 'AbortError') return; }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch { /* asgjë */ } document.body.removeChild(t);
    }
    setDone(true); setTimeout(() => setDone(false), 2200);
  };

  return (
    <button
      type="button" onClick={share} aria-label="Ndaj profilin" title="Ndaj profilin"
      className={`inline-flex items-center justify-center gap-1.5 h-9 ${compact ? 'w-9' : 'px-3'} rounded-full border border-[#dfe7e4] bg-white text-[#0b3b34] text-xs font-bold hover:border-[#0b3b34] hover:bg-[#f5f8f7] transition-colors ${className}`}
    >
      {done
        ? <><Check className="w-4 h-4 text-emerald-600" />{!compact && ' U kopjua'}</>
        : <><Share2 className="w-4 h-4" />{!compact && ' Ndaj'}</>}
    </button>
  );
}
