import { useEffect, useState, useCallback, useMemo } from 'react';
import { Loader2, Check, Undo2, Banknote, Landmark, MessageCircle, CalendarDays } from 'lucide-react';
import { adminSubs, adminSubUpdate, adminPay, adminUndoPayment } from '../lib/api';
import { subStatus, STATUS_META, statusText, fmtDate, fmtDateTime } from '../lib/subscription';
import { PLANS, fmt } from '../lib/plans';
import { whatsappLink } from './ProfessionalCard';

const FILTERS = [
  { id: 'all', label: 'Të gjithë' },
  { id: 'attention', label: 'Duhet kujdes' },
  { id: 'free', label: 'Muaj falas' },
  { id: 'paid', label: 'Paguar' },
];
const planName = (id) => PLANS.find((p) => p.id === id)?.name || '—';

export default function SubscriptionsPanel({ token }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [busy, setBusy] = useState('');
  const [method, setMethod] = useState('kesh');
  const [open, setOpen] = useState('');

  const load = useCallback(async () => {
    setError('');
    try { setData(await adminSubs(token)); } catch (e) { setError(e.message || 'Nuk u ngarkua.'); }
    finally { setLoading(false); }
  }, [token]);
  useEffect(() => { load(); }, [load]);

  const act = async (key, fn) => {
    setBusy(key); setError('');
    try { await fn(); await load(); } catch (e) { setError(e.message || 'Veprimi dështoi.'); }
    finally { setBusy(''); }
  };

  const rows = useMemo(() => {
    if (!data) return [];
    return data.rows.map((p) => ({ ...p, st: subStatus(p, data.today) }));
  }, [data]);

  const summary = useMemo(() => {
    const c = { free: 0, paid: 0, attention: 0 };
    for (const r of rows) {
      if (r.st.key === 'free') c.free++;
      else if (r.st.key === 'paid') c.paid++;
      else c.attention++;
    }
    const month = (data?.today || '').slice(0, 7);
    const pays = data?.payments || [];
    c.revenueMonth = pays.filter((x) => x.paid_at.slice(0, 7) === month).reduce((a, x) => a + x.amount_lek, 0);
    c.revenueAll = pays.reduce((a, x) => a + x.amount_lek, 0);
    return c;
  }, [rows, data]);

  const shown = rows.filter((r) => {
    if (filter === 'attention') return ['expired', 'expiring', 'due'].includes(r.st.key);
    if (filter === 'free') return r.st.key === 'free';
    if (filter === 'paid') return r.st.key === 'paid' || r.st.key === 'expiring';
    return true;
  }).sort((a, b) => (filter === 'all' ? 0 : STATUS_META[a.st.key].order - STATUS_META[b.st.key].order));

  if (loading) return <div className="text-center py-10 text-[#687572]"><Loader2 className="w-6 h-6 animate-spin inline" /></div>;
  if (!data) return <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-2xl p-3">{error || 'Nuk u ngarkua.'} <button onClick={load} className="underline font-semibold">Provo përsëri</button></div>;

  const remind = (r) => {
    const t = r.st.key === 'free'
      ? `Përshëndetje ${r.first_name}! Muaji falas te Mjeshtri.al përfundon më ${fmtDate(r.st.end)}. Nëse dëshiron ta vazhdosh, abonimi është 500 Lekë/muaj (profil statik) ose 1.000 Lekë/muaj (profil me ndryshime). Detajet: mjeshtri-al.pages.dev/abonimi`
      : `Përshëndetje ${r.first_name}! Abonimi yt te Mjeshtri.al ${r.st.key === 'expired' || r.st.key === 'due' ? 'ka përfunduar' : 'përfundon së shpejti'} (${fmtDate(r.st.end)}). Për ta rinovuar, na shkruaj këtu. Faleminderit!`;
    return whatsappLink(r.phone, '', t);
  };

  return (
    <div>
      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-2xl p-3 mb-4">{error}</div>}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <div className="bg-white border border-[#dfe7e4] rounded-2xl p-4"><div className="text-xs text-[#687572]">Profile gjithsej</div><div className="text-2xl font-black text-[#17201e]">{rows.length}</div></div>
        <div className="bg-white border border-[#dfe7e4] rounded-2xl p-4"><div className="text-xs text-[#687572]">Në muaj falas</div><div className="text-2xl font-black text-sky-700">{summary.free}</div></div>
        <div className="bg-white border border-[#dfe7e4] rounded-2xl p-4"><div className="text-xs text-[#687572]">Duhet kujdes</div><div className="text-2xl font-black text-red-600">{summary.attention}</div></div>
        <div className="bg-white border border-[#dfe7e4] rounded-2xl p-4"><div className="text-xs text-[#687572]">Të ardhura këtë muaj</div><div className="text-2xl font-black text-[#0b3b34]">{fmt(summary.revenueMonth)} <span className="text-sm font-bold">Lekë</span></div><div className="text-[11px] text-[#687572]">Gjithsej: {fmt(summary.revenueAll)} Lekë</div></div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {FILTERS.map((f) => (
          <button key={f.id} onClick={() => setFilter(f.id)} className={`px-3 h-9 rounded-full text-sm font-semibold border ${filter === f.id ? 'bg-[#0b3b34] text-white border-[#0b3b34]' : 'bg-white border-[#dfe7e4] text-[#17201e]'}`}>{f.label}</button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="bg-white border border-[#dfe7e4] rounded-3xl p-8 text-center text-[#687572]">Asnjë profil këtu.</div>
      ) : (
        <div className="space-y-3">
          {shown.map((r) => {
            const meta = STATUS_META[r.st.key];
            const myPays = data.payments.filter((x) => x.professional_id === r.id);
            const isOpen = open === r.id;
            const wa = remind(r);
            return (
              <div key={r.id} className="bg-white border border-[#dfe7e4] rounded-3xl p-4">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="min-w-0">
                    <div className="font-bold text-[#17201e] flex items-center gap-2 flex-wrap">{r.first_name} {r.last_name}
                      <span className={`text-xs px-2 py-0.5 rounded-full ${meta.cls}`}>{meta.label}</span>
                      {!r.approved && <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Në pritje</span>}
                    </div>
                    <div className="text-sm text-[#687572]">{r.custom_profession || r.category_name} · {r.city_name} · {r.phone}</div>
                    <div className="text-xs text-[#687572] mt-1 flex items-center gap-1"><CalendarDays className="w-3.5 h-3.5" /> Regjistruar: <b className="text-[#17201e]">{fmtDateTime(r.created_at)}</b></div>
                    <div className="text-xs mt-0.5 text-[#17201e]">{statusText(r.st)} · Plani: <b>{planName(r.sub_plan)}</b></div>
                  </div>
                  <button onClick={() => setOpen(isOpen ? '' : r.id)} className="h-9 px-3 rounded-2xl border border-[#dfe7e4] text-sm font-semibold text-[#17201e]">{isOpen ? 'Mbyll' : 'Menaxho'}</button>
                </div>

                {isOpen && (
                  <div className="mt-4 pt-4 border-t border-[#eef3f1] space-y-4">
                    <div>
                      <div className="text-sm font-semibold text-[#17201e] mb-2">Regjistro pagesë (zgjat abonimin)</div>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {PLANS.map((p) => (
                          <button key={p.id} onClick={() => act('plan' + r.id, () => adminSubUpdate(token, r.id, { plan: p.id }))} disabled={!!busy}
                            className={`px-3 h-9 rounded-full text-sm font-semibold border ${r.sub_plan === p.id ? 'bg-[#0b3b34] text-white border-[#0b3b34]' : 'bg-white border-[#dfe7e4] text-[#17201e]'}`}>{p.name} · {fmt(p.monthly)}/muaj</button>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-2 mb-2">
                        <button onClick={() => setMethod('kesh')} className={`px-3 h-9 rounded-full text-sm font-semibold border flex items-center gap-1 ${method === 'kesh' ? 'bg-[#ff7a1a] text-white border-[#ff7a1a]' : 'bg-white border-[#dfe7e4]'}`}><Banknote className="w-4 h-4" /> Kesh</button>
                        <button onClick={() => setMethod('banke')} className={`px-3 h-9 rounded-full text-sm font-semibold border flex items-center gap-1 ${method === 'banke' ? 'bg-[#ff7a1a] text-white border-[#ff7a1a]' : 'bg-white border-[#dfe7e4]'}`}><Landmark className="w-4 h-4" /> Llogari bankare</button>
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        {[1, 3, 6, 12].map((m) => {
                          const price = (data.prices[r.sub_plan || 'statik']) * m;
                          return (
                            <button key={m} disabled={!!busy}
                              onClick={() => { if (confirm(`Regjistro pagesë ${fmt(price)} Lekë (${m} muaj, ${method === 'kesh' ? 'kesh' : 'bankë'}) për ${r.first_name} ${r.last_name}?`)) act('pay' + r.id, () => adminPay(token, r.id, { months: m, method, plan: r.sub_plan || 'statik' })); }}
                              className="h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold disabled:opacity-60 leading-tight">
                              {busy === 'pay' + r.id ? <Loader2 className="w-4 h-4 animate-spin inline" /> : <>+{m} {m === 1 ? 'muaj' : 'muaj'}<div className="text-[11px] font-medium opacity-90">{fmt(price)} Lekë</div></>}
                            </button>
                          );
                        })}
                      </div>
                      <p className="text-[11px] text-[#687572] mt-1">Periudha fillon pas muajit falas ose pas datës së paguar, cilado është më e vonë.</p>
                    </div>

                    <div className="flex flex-wrap items-end gap-3">
                      <div>
                        <label className="text-xs font-semibold text-[#17201e] block mb-1">Paguar deri (ndrysho dorazi)</label>
                        <input type="date" defaultValue={r.paid_until || ''} onBlur={(e) => { const v = e.target.value || null; if (v !== (r.paid_until || null)) act('date' + r.id, () => adminSubUpdate(token, r.id, { paid_until: v })); }} className="border border-[#dfe7e4] rounded-2xl px-3 h-10 text-sm" />
                      </div>
                      <div className="flex-1 min-w-[160px]">
                        <label className="text-xs font-semibold text-[#17201e] block mb-1">Shënim</label>
                        <input defaultValue={r.sub_note || ''} maxLength={300} placeholder="p.sh. paguan çdo 3 muaj" onBlur={(e) => { const v = e.target.value.trim() || null; if (v !== (r.sub_note || null)) act('note' + r.id, () => adminSubUpdate(token, r.id, { note: v })); }} className="w-full border border-[#dfe7e4] rounded-2xl px-3 h-10 text-sm" />
                      </div>
                      {wa && <a href={wa} target="_blank" rel="noreferrer" className="h-10 px-4 bg-[#25D366] text-white rounded-2xl text-sm font-bold flex items-center gap-2"><MessageCircle className="w-4 h-4" /> Kujtesë në WhatsApp</a>}
                    </div>

                    {myPays.length > 0 && (
                      <div>
                        <div className="text-sm font-semibold text-[#17201e] mb-1">Pagesat e regjistruara</div>
                        <div className="space-y-1">
                          {myPays.map((x) => (
                            <div key={x.id} className="flex items-center justify-between gap-2 text-sm bg-[#f5f8f7] rounded-xl px-3 py-2">
                              <span><Check className="w-3.5 h-3.5 inline text-emerald-600" /> {fmtDate(x.paid_at)} · <b>{fmt(x.amount_lek)} Lekë</b> · {x.months} muaj · {x.method === 'kesh' ? 'kesh' : 'bankë'} · {fmtDate(x.period_start)} → {fmtDate(x.period_end)}</span>
                              <button title="Anulo pagesën (gabim)" onClick={() => { if (confirm('Të anulohet kjo pagesë?')) act('undo' + x.id, () => adminUndoPayment(token, x.id)); }} className="text-red-500 hover:bg-red-50 w-8 h-8 rounded-lg flex items-center justify-center shrink-0"><Undo2 className="w-4 h-4" /></button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      <p className="text-xs text-[#687572] mt-4">Muaji falas llogaritet nga data e regjistrimit. Çmimet janë në Lekë të reja (500 = "5.000 të vjetra"). Profilet demonstruese nuk shfaqen këtu.</p>
    </div>
  );
}
