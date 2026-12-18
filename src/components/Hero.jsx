import { useState, useEffect } from 'react';
import { Search, ArrowRight, BadgeCheck } from 'lucide-react';

export default function Hero({ onSearch, resetKey = 0 }) {
  const [q, setQ] = useState('');
  useEffect(() => { setQ(''); }, [resetKey]);
  // Pas kërkimit fusha boshatiset, që të shkruash menjëherë një kërkim të ri pa fshirë.
  const submit = (e) => { e.preventDefault(); if (!q.trim()) return; onSearch(q.trim()); setQ(''); };
  const quick = ['Elektricist', 'Hidraulik', 'IT', 'Marangoz'];
  return (
    <section className="bg-[#fbfdfc] pt-10 pb-16 md:pt-24 md:pb-24">
      <div className="max-w-screen-xl mx-auto px-6">
        <div className="grid md:grid-cols-12 gap-10 md:gap-12 items-center">
          <div className="md:col-span-7">
            <div className="inline-flex items-center gap-x-2 px-4 py-2 min-h-9 rounded-3xl border border-[#cde7e1] text-[13px] sm:text-sm leading-snug font-semibold text-[#14584d] mb-6">
              <span className="w-2 h-2 shrink-0 bg-emerald-500 rounded-full animate-pulse"></span>
              Platforma shqiptare e profesionistëve
            </div>
            <h1 className="text-[clamp(1.9rem,10.2vw,2.5rem)] sm:text-5xl md:text-7xl font-black tracking-tighter leading-[1.05] text-[#17201e] break-words">
              Gjej profesionistin<br />e duhur, <span className="text-[#ff7a1a]">pa humbur kohë.</span>
            </h1>
            <p className="mt-6 max-w-md text-lg md:text-xl text-[#5c6a67]">
              Kërko, krahaso dhe kontakto zanatçinj e profesionistë në të gjithë Shqipërinë.
            </p>
            <form onSubmit={submit} className="mt-8 bg-white border border-[#dfe7e4] shadow-xl shadow-[#0b3b34]/5 p-2 rounded-3xl max-w-[620px] flex flex-col md:flex-row gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-5 top-4 w-5 h-5 text-[#82908d]" />
                <input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Elektricist, hidraulik, IT..." className="w-full pl-12 pr-4 h-14 bg-[#f7f9f8] border-0 rounded-2xl text-base focus:outline-none focus:ring-2 focus:ring-[#ff7a1a]/30" />
              </div>
              <button type="submit" className="h-14 px-8 bg-[#0b3b34] hover:bg-[#14584d] text-white font-bold rounded-2xl flex items-center justify-center gap-x-2 transition-colors">
                Kërko <ArrowRight className="w-4 h-4" />
              </button>
            </form>
            <div className="mt-5 flex flex-wrap gap-2 text-sm items-center">
              <span className="text-[#687572]">Popullore:</span>
              {quick.map((t) => (
                <button key={t} onClick={() => { onSearch(t); setQ(''); }} className="px-4 py-1 text-sm font-medium border border-[#dfe7e4] hover:bg-white hover:border-[#ff7a1a] rounded-2xl transition-colors">{t}</button>
              ))}
            </div>
          </div>
          <div className="md:col-span-5 relative mb-6 md:mb-0">
            <div className="aspect-[16/11] md:aspect-[16/13] bg-gradient-to-br from-[#14584d] to-[#0b3b34] rounded-[2rem] md:rounded-[3.5rem] overflow-hidden shadow-2xl">
              <img src="/hero.jpg" alt="Profesionist" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            </div>
            <div className="absolute -bottom-4 left-3 md:-left-4 bg-white p-4 rounded-2xl shadow-xl border border-[#dfe7e4]">
              <div className="flex items-center gap-x-3">
                <div className="w-10 h-10 bg-[#e6f4f1] rounded-xl flex items-center justify-center text-[#14584d]"><BadgeCheck className="w-5 h-5" /></div>
                <div>
                  <div className="font-bold text-sm text-[#17201e]">Profile të verifikuara</div>
                  <div className="text-xs text-[#687572]">Regjistrim falas</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
