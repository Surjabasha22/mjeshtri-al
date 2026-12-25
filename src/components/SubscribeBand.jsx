import { Link } from 'react-router-dom';
import { Gift, ArrowRight } from 'lucide-react';
import { PLANS, fmt } from '../lib/plans';

// Buton i madh në fund të faqes kryesore, me përmbledhje të abonimit.
export default function SubscribeBand() {
  return (
    <section className="px-6 py-12" aria-label="Abonimi">
      <Link
        to="/abonimi"
        className="block max-w-screen-lg mx-auto rounded-3xl bg-gradient-to-br from-[#0e4a41] to-[#082b26] text-white p-6 md:p-8 shadow-xl shadow-[#0b3b34]/20 hover:shadow-2xl transition-shadow group"
      >
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div className="flex-1">
            <div className="inline-flex items-center gap-2 bg-[#ff7a1a] text-white text-xs font-black px-3 py-1.5 rounded-full">
              <Gift className="w-3.5 h-3.5" /> MUAJI I PARË FALAS
            </div>
            <h2 className="mt-3 text-2xl md:text-3xl font-black tracking-tight">Abonimi për mjeshtrat</h2>
            <p className="mt-2 text-[#b9d9d1] text-sm md:text-base max-w-xl">
              Paguaj mujor, 3, 6 ose 12 muaj. Pagesa me kesh ose me llogari bankare.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 md:w-[26rem]">
            {PLANS.map((p) => (
              <div key={p.id} className={`rounded-2xl p-4 ${p.featured ? 'bg-white text-[#17201e]' : 'bg-white/10'}`}>
                <div className={`text-xs font-bold ${p.featured ? 'text-[#14584d]' : 'text-[#b9d9d1]'}`}>{p.name}</div>
                <div className="mt-1 text-2xl font-black leading-none">{fmt(p.monthly)}</div>
                <div className="mt-1 text-xs font-semibold opacity-70">Lekë / muaj</div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-5 inline-flex items-center gap-2 font-bold text-[#ffd2b0] group-hover:text-white">
          Shiko detajet <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </div>
      </Link>
    </section>
  );
}
