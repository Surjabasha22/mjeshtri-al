import { useEffect, useState } from 'react';
import { Check, Gift, Banknote, Landmark, MessageCircle } from 'lucide-react';
import { fetchSettings } from '../lib/api';
import { whatsappLink } from '../components/ProfessionalCard';
import { PLANS, PERIODS, fmt } from '../lib/plans';


export default function Pricing() {
  const [months, setMonths] = useState(1);
  const [phone, setPhone] = useState('');
  useEffect(() => {
    document.title = 'Abonimi për mjeshtrat — Mjeshtri.al';
    fetchSettings().then((s) => setPhone(s.public_phone || '')).catch(() => {});
  }, []);
  const period = PERIODS.find((p) => p.months === months);

  const contact = (plan) => whatsappLink(phone, '', `Përshëndetje, dua të aktivizoj abonimin "${plan.name}" për ${period.months === 1 ? '1 muaj' : period.months + ' muaj'} te Mjeshtri.al.`);

  return (
    <div className="max-w-screen-lg mx-auto px-6 py-12">
      <span className="text-xs font-bold tracking-[1.5px] text-[#14584d]">ABONIMI</span>
      <h1 className="text-3xl md:text-4xl font-black tracking-tight text-[#17201e] mt-1">Abonimi për mjeshtrat</h1>
      <div className="mt-4 inline-flex items-center gap-2 bg-[#fff1e6] text-[#b44d00] font-bold text-sm px-4 py-2 rounded-full">
        <Gift className="w-4 h-4" /> Muaji i parë falas
      </div>
      <p className="mt-4 text-[#5c6a67] max-w-2xl">Zgjidh llojin e profilit dhe sa muaj do ta paguash. Çmimi mujor është i njëjtë për çdo periudhë.</p>

      <div className="mt-8 inline-flex flex-wrap gap-1 bg-[#eef3f1] p-1 rounded-2xl" role="radiogroup" aria-label="Periudha e pagesës">
        {PERIODS.map((p) => (
          <button key={p.months} role="radio" aria-checked={months === p.months} onClick={() => setMonths(p.months)}
            className={`px-4 h-10 rounded-xl text-sm font-bold transition-colors ${months === p.months ? 'bg-[#0b3b34] text-white shadow' : 'text-[#0b3b34] hover:bg-white'}`}>
            {p.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid md:grid-cols-2 gap-5">
        {PLANS.map((plan) => {
          const wa = contact(plan);
          return (
            <div key={plan.id} className={`rounded-3xl p-6 border ${plan.featured ? 'border-[#ff7a1a] bg-white shadow-lg shadow-[#ff7a1a]/10' : 'border-[#dfe7e4] bg-white'}`}>
              {plan.featured && <div className="text-[11px] font-black tracking-wider text-[#ff7a1a] mb-2">MË I ZGJEDHURI</div>}
              <h2 className="text-xl font-black text-[#17201e]">{plan.name}</h2>
              <p className="text-sm text-[#687572] mt-1">{plan.blurb}</p>
              <div className="mt-5 flex items-end gap-2">
                <span className="text-4xl font-black text-[#17201e]">{fmt(plan.monthly)}</span>
                <span className="text-[#687572] pb-1">Lekë / muaj</span>
              </div>
              <div className="text-xs text-[#687572]">{plan.oldLek} lekë të vjetra në muaj</div>
              {months > 1 && (
                <div className="mt-3 text-sm font-semibold text-[#0b3b34] bg-[#f0f7f5] rounded-xl px-3 py-2">
                  Për {months} muaj: {fmt(plan.monthly * months)} Lekë
                </div>
              )}
              <ul className="mt-5 space-y-2">
                {plan.items.map((t) => (
                  <li key={t} className="flex gap-2 text-sm text-[#3d4a47]"><Check className="w-4 h-4 mt-0.5 text-emerald-600 flex-shrink-0" /> {t}</li>
                ))}
              </ul>
              {wa ? (
                <a href={wa} target="_blank" rel="noreferrer" className={`mt-6 h-12 rounded-2xl font-bold flex items-center justify-center gap-2 ${plan.featured ? 'bg-[#ff7a1a] text-white hover:bg-[#e8651f]' : 'bg-[#0b3b34] text-white hover:bg-[#14584d]'}`}>
                  <MessageCircle className="w-5 h-5" /> Fillo muajin falas
                </a>
              ) : (
                <div className="mt-6 text-sm text-[#687572]">Numri i kontaktit do të shfaqet së shpejti.</div>
              )}
            </div>
          );
        })}
      </div>

      <h2 className="mt-12 text-xl font-black text-[#17201e]">Si paguhet</h2>
      <div className="mt-4 grid sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white border border-[#dfe7e4] p-5">
          <div className="flex items-center gap-2 font-bold text-[#17201e]"><Banknote className="w-5 h-5 text-[#14584d]" /> Kesh</div>
          <p className="mt-1 text-sm text-[#5c6a67]">Paguan direkt me ne dhe merr konfirmimin e abonimit.</p>
        </div>
        <div className="rounded-2xl bg-white border border-[#dfe7e4] p-5">
          <div className="flex items-center gap-2 font-bold text-[#17201e]"><Landmark className="w-5 h-5 text-[#14584d]" /> Me llogari bankare</div>
          <p className="mt-1 text-sm text-[#5c6a67]">Pagesë me transfertë bankare. Detajet e llogarisë t'i japim kur zgjedh abonimin.</p>
        </div>
      </div>
      <p className="mt-6 text-xs text-[#687572]">Çmimet janë në Lekë të reja. Për pyetje ose për të aktivizuar abonimin na shkruaj në WhatsApp.</p>
    </div>
  );
}
