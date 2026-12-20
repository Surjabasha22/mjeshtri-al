import { useEffect, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Phone, MessageCircle, Mail, Share2, Copy, Check, Loader2, Send } from 'lucide-react';
import { adminStats } from '../lib/api';
import { whatsappLink } from './ProfessionalCard';

const MONTHS = ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'];
const label = (m) => { const [y, mo] = m.split('-'); return `${MONTHS[Number(mo) - 1]} ${y}`; };
const shift = (m, d) => { const [y, mo] = m.split('-').map(Number); const t = new Date(Date.UTC(y, mo - 1 + d, 1)); return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}`; };

// Mesazhi që i dërgohet profesionistit me klikimet e muajit.
export function buildMessage(r, month) {
  const contact = r.counts.phone + r.counts.whatsapp;
  const parts = [];
  if (r.counts.phone) parts.push(`${r.counts.phone} te numri i telefonit`);
  if (r.counts.whatsapp) parts.push(`${r.counts.whatsapp} te WhatsApp`);
  const others = r.total - contact;
  const who = contact === 1 ? '1 person klikoi' : `${contact} persona klikuan`;
  let t = `Përshëndetje ${r.first_name}! `;
  if (contact > 0) {
    t += `Në ${label(month)}, ${who} kontaktin tënd nga Mjeshtri.al (${parts.join(', ')}).`;
    if (others > 0) t += ` Dhe ${others} klikime të tjera te email-i ose rrjetet e tua sociale.`;
  } else {
    t += `Në ${label(month)}, profili yt te Mjeshtri.al mori ${r.total} klikime te email-i dhe rrjetet sociale.`;
  }
  return `${t} Faleminderit që je pjesë e platformës!`;
}

export default function StatsPanel({ token }) {
  const [month, setMonth] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');

  const load = useCallback(async (m) => {
    setLoading(true); setError('');
    try { const d = await adminStats(token, m); setData(d); setMonth(d.month); }
    catch (e) { setError(e.message || 'Statistikat nuk u ngarkuan.'); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { load(undefined); }, [load]);

  const copy = async (r) => {
    try { await navigator.clipboard.writeText(buildMessage(r, data.month)); setCopied(r.id); setTimeout(() => setCopied(''), 1800); } catch { /* ignore */ }
  };

  const phoneTotal = data ? data.totals.phone : 0;
  const waTotal = data ? data.totals.whatsapp : 0;
  const otherTotal = data ? data.total - phoneTotal - waTotal : 0;

  return (
    <div>
      <div className="flex items-center justify-between bg-white border border-[#dfe7e4] rounded-2xl p-2 mb-4">
        <button onClick={() => load(shift(month || data?.month, -1))} disabled={loading || !(month || data)} aria-label="Muaji i kaluar" className="w-10 h-10 rounded-xl hover:bg-[#f5f8f7] flex items-center justify-center disabled:opacity-40"><ChevronLeft className="w-5 h-5" /></button>
        <div className="font-bold text-[#17201e] capitalize">{data ? label(data.month) : 'Duke ngarkuar…'}</div>
        <button onClick={() => load(shift(month || data?.month, 1))} disabled={loading || !(month || data)} aria-label="Muaji tjetër" className="w-10 h-10 rounded-xl hover:bg-[#f5f8f7] flex items-center justify-center disabled:opacity-40"><ChevronRight className="w-5 h-5" /></button>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-2xl p-3 mb-4">{error}</div>}
      {loading && <div className="text-center py-10 text-[#687572]"><Loader2 className="w-6 h-6 animate-spin inline" /></div>}

      {!loading && data && (
        <>
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-white border border-[#dfe7e4] rounded-2xl p-4"><div className="text-xs text-[#687572] flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> Telefono</div><div className="text-2xl font-black text-[#17201e]">{phoneTotal}</div></div>
            <div className="bg-white border border-[#dfe7e4] rounded-2xl p-4"><div className="text-xs text-[#687572] flex items-center gap-1"><MessageCircle className="w-3.5 h-3.5" /> WhatsApp</div><div className="text-2xl font-black text-[#17201e]">{waTotal}</div></div>
            <div className="bg-white border border-[#dfe7e4] rounded-2xl p-4"><div className="text-xs text-[#687572] flex items-center gap-1"><Share2 className="w-3.5 h-3.5" /> Të tjera</div><div className="text-2xl font-black text-[#17201e]">{otherTotal}</div></div>
          </div>

          {data.rows.length === 0 ? (
            <div className="bg-white border border-[#dfe7e4] rounded-3xl p-8 text-center text-[#687572]">Asnjë klikim i regjistruar në këtë muaj.</div>
          ) : (
            <div className="space-y-3">
              {data.rows.map((r) => {
                const contact = r.counts.phone + r.counts.whatsapp;
                const wa = whatsappLink(r.phone, '', buildMessage(r, data.month));
                return (
                  <div key={r.id} className="bg-white border border-[#dfe7e4] rounded-3xl p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-bold text-[#17201e] truncate">{r.first_name} {r.last_name}</div>
                        <div className="text-sm text-[#687572] truncate">{r.custom_profession || r.category_name} · {r.city_name}</div>
                      </div>
                      <div className="text-right shrink-0"><div className="text-2xl font-black text-[#0b3b34] leading-none">{contact}</div><div className="text-[11px] text-[#687572]">klikime te numri</div></div>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3 text-xs text-[#17201e]">
                      <span className="bg-[#f5f8f7] rounded-full px-2.5 py-1 flex items-center gap-1"><Phone className="w-3 h-3" /> {r.counts.phone}</span>
                      <span className="bg-[#f5f8f7] rounded-full px-2.5 py-1 flex items-center gap-1"><MessageCircle className="w-3 h-3" /> {r.counts.whatsapp}</span>
                      <span className="bg-[#f5f8f7] rounded-full px-2.5 py-1 flex items-center gap-1"><Mail className="w-3 h-3" /> {r.counts.email}</span>
                      <span className="bg-[#f5f8f7] rounded-full px-2.5 py-1">FB {r.counts.facebook}</span>
                      <span className="bg-[#f5f8f7] rounded-full px-2.5 py-1">IG {r.counts.instagram}</span>
                      <span className="bg-[#f5f8f7] rounded-full px-2.5 py-1">Maps {r.counts.maps}</span>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button onClick={() => copy(r)} className="flex-1 h-10 border border-[#dfe7e4] rounded-2xl text-sm font-semibold text-[#17201e] flex items-center justify-center gap-2">
                        {copied === r.id ? <><Check className="w-4 h-4 text-emerald-600" /> U kopjua</> : <><Copy className="w-4 h-4" /> Kopjo mesazhin</>}
                      </button>
                      {wa && <a href={wa} target="_blank" rel="noreferrer" className="flex-1 h-10 bg-[#25D366] text-white rounded-2xl text-sm font-bold flex items-center justify-center gap-2"><Send className="w-4 h-4" /> Dërgo në WhatsApp</a>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <p className="text-xs text-[#687572] mt-4">Numërohen klikimet te butonat e kontaktit (jo telefonatat që u kryen vërtet). I njëjti vizitor numërohet një herë brenda 10 minutave. Klikimet tuaja nga paneli nuk numërohen.</p>
        </>
      )}
    </div>
  );
}
