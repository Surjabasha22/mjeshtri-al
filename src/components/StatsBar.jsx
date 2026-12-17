import { useState, useEffect } from 'react';
import { Users, MapPin, Briefcase } from 'lucide-react';
import { fetchStats } from '../lib/api';

export default function StatsBar() {
  const [s, setS] = useState({ professionals: 0, cities: 0, categories: 0 });
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetchStats().then(setS).catch(() => {}).finally(() => setLoading(false)); }, []);
  const items = [
    { icon: Users, label: 'Profesionistë të regjistruar', value: s.professionals },
    { icon: MapPin, label: 'Qytete të mbuluara', value: s.cities },
    { icon: Briefcase, label: 'Kategori profesionesh', value: s.categories },
  ];
  return (
    <div className="max-w-screen-xl mx-auto px-6 -mt-10 relative z-10">
      <div className="grid grid-cols-3 bg-white border border-[#dfe7e4] rounded-3xl divide-x divide-[#dfe7e4] overflow-hidden shadow-sm">
        {items.map((it, i) => (
          <div key={i} className="px-3 md:px-7 py-4 md:py-5 flex items-center gap-3 md:gap-4">
            <div className="w-9 h-9 md:w-11 md:h-11 bg-[#e6f4f1] rounded-2xl flex items-center justify-center text-[#14584d] flex-shrink-0">
              <it.icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-black text-xl md:text-3xl tabular-nums text-[#17201e]">{loading ? '–' : it.value}</div>
              <div className="text-[10px] md:text-sm text-[#687572] truncate">{it.label}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
