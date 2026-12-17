import { useState, useEffect } from 'react';
import { fetchCategories } from '../lib/api';
import { getIcon } from '../lib/icons';
import { Loader2 } from 'lucide-react';

export default function CategoriesGrid({ onPick }) {
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetchCategories().then(setCats).catch(() => {}).finally(() => setLoading(false)); }, []);
  return (
    <section id="kategorite" className="py-16 md:py-20 max-w-screen-xl mx-auto px-6 scroll-mt-24">
      <div className="mb-8">
        <span className="text-xs font-bold tracking-[1.5px] text-[#14584d]">SHËRBIMET</span>
        <h2 className="text-3xl md:text-4xl font-black tracking-tighter mt-1 text-[#17201e]">Çfarë pune ke nevojë të kryesh?</h2>
      </div>
      {loading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 text-[#687572] animate-spin" /></div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {cats.map((c) => {
            const Icon = getIcon(c.icon);
            return (
              <button key={c.id} onClick={() => onPick(c.name)} className="text-left border border-[#dfe7e4] p-5 rounded-3xl cursor-pointer hover:border-[#ff7a1a] hover:-translate-y-1.5 transition-all bg-white">
                <div className="w-12 h-12 bg-[#fff1e6] text-[#ff7a1a] rounded-2xl flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="font-bold text-[#17201e]">{c.name}</div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
