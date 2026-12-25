import { useEffect, useRef, useState } from 'react';
import { Mic, Loader2 } from 'lucide-react';
import { fetchCategories, fetchCities } from '../lib/api';
import { interpretVoice } from '../lib/voiceMatch';

const Rec = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;

export default function VoiceSearch({ onVoice, onType }) {
  const [state, setState] = useState('idle'); // idle | listening | working | error
  const [heard, setHeard] = useState('');
  const [note, setNote] = useState('');
  const recRef = useRef(null);
  const data = useRef({ categories: [], cities: [] });

  useEffect(() => {
    Promise.all([fetchCategories(), fetchCities()]).then(([categories, cities]) => { data.current = { categories, cities }; }).catch(() => {});
    return () => { try { recRef.current?.abort(); } catch { /* asgjë */ } };
  }, []);

  const finish = (text) => {
    const r = interpretVoice(text, data.current.categories, data.current.cities);
    setHeard(text);
    if (!r.category && !r.city && !r.search) {
      setNote('Nuk e kuptova mirë. Provo edhe një herë, p.sh. "Më duhet elektricist në Gjirokastër".');
      setState('idle');
      return;
    }
    setNote([r.category && `Kategoria: ${r.category}`, r.city && `Qyteti: ${r.city}`, r.search && `Kërkim: ${r.search}`].filter(Boolean).join(' · '));
    setState('idle');
    onVoice(r);
  };

  const start = () => {
    setNote(''); setHeard('');
    if (!Rec) { setState('error'); setNote('Shfletuesi yt nuk e mbështet zërin. Përdor Chrome, ose shkruaj me dorë.'); return; }
    if (state === 'listening') { try { recRef.current?.stop(); } catch { /* asgjë */ } return; }
    const rec = new Rec();
    recRef.current = rec;
    rec.lang = 'sq-AL';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    let got = false;
    rec.onresult = (e) => { got = true; setState('working'); finish(e.results[0][0].transcript); };
    rec.onerror = (e) => {
      setState('error');
      setNote(e.error === 'not-allowed' || e.error === 'service-not-allowed'
        ? 'Mikrofoni është i bllokuar. Lejoje te cilësimet e shfletuesit, ose shkruaj me dorë.'
        : e.error === 'no-speech' ? 'Nuk të dëgjova. Provo përsëri.' : 'Zëri nuk funksionoi. Provo përsëri ose shkruaj me dorë.');
    };
    rec.onend = () => { setState((s) => (s === 'listening' ? (got ? 'working' : 'idle') : s)); };
    try { rec.start(); setState('listening'); } catch { setState('error'); setNote('Zëri nuk u nis. Provo përsëri.'); }
  };

  const listening = state === 'listening';
  return (
    <section className="relative bg-gradient-to-br from-[#2b3544] to-[#1f2a3a] text-white pt-8 pb-16 px-6" aria-label="Kërkim me zë">
      <div className="max-w-screen-sm mx-auto flex flex-col items-center text-center">
        <div className="relative w-32 h-32 flex items-center justify-center">
          <span aria-hidden className={`absolute inset-0 rounded-full border border-dashed border-[#ff7a1a]/40 ${listening ? 'animate-[spin_12s_linear_infinite]' : ''}`} />
          <span aria-hidden className={`absolute inset-3 rounded-full bg-[#ff7a1a]/15 ${listening ? 'animate-ping' : ''}`} />
          <button
            type="button" onClick={start} aria-pressed={listening} aria-label={listening ? 'Ndalo dëgjimin' : 'Shtyp dhe fol'}
            className="relative w-[88px] h-[88px] rounded-full bg-gradient-to-br from-[#f58a45] to-[#e8651f] shadow-[0_6px_24px_rgba(255,122,26,.35)] flex items-center justify-center active:scale-95 transition-transform focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60"
          >
            {state === 'working' ? <Loader2 className="w-8 h-8 text-[#1f2a3a] animate-spin" /> : <Mic className="w-8 h-8 text-[#1f2a3a]" strokeWidth={2.2} />}
          </button>
        </div>
        <h2 className="mt-3 text-xl font-bold tracking-tight">{listening ? 'Po të dëgjoj…' : 'Më duhet mjeshtër'}</h2>
        <p className="mt-1 text-sm text-[#b4bcc8]">
          Shtyp dhe fol, ose{' '}
          <button type="button" onClick={onType} className="underline text-[#ffe3d1] hover:text-white">shkruaj me dorë</button>
        </p>
        {heard && <p className="mt-3 text-sm text-[#dbe2ea]">“{heard}”</p>}
        {note && <p role="status" className={`mt-2 text-sm ${state === 'error' ? 'text-[#ffb4a8]' : 'text-[#9fe0c9]'}`}>{note}</p>}
      </div>
    </section>
  );
}
