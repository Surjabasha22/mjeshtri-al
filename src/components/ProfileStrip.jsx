import { useEffect, useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { fetchProfessionals } from '../lib/api';
import { professionLabel, initials } from './ProfessionalCard';
import ProfessionalModal from './ProfessionalModal';

// Rrip me katrorë që lëviz vetë: foto ose inicialet e çdo mjeshtri. Klikimi hap profilin. Ndalon kur e prek ose e kalon me maus.
export default function ProfileStrip() {
  const [pros, setPros] = useState([]);
  const [selected, setSelected] = useState(null);
  const [paused, setPaused] = useState(false);
  const [manual, setManual] = useState(false); // ndalur me butonin

  useEffect(() => {
    let alive = true;
    fetchProfessionals({ limit: 24 }).then((d) => { if (alive && Array.isArray(d)) setPros(d.filter((x) => !x.is_demo).slice(0, 24)); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  // Përsërit listën derisa gjysma e rripit të jetë mjaftueshëm e gjerë, pastaj e dyfishon për unazën pa ndërprerje.
  const half = useMemo(() => {
    if (!pros.length) return [];
    const reps = Math.max(1, Math.ceil(10 / pros.length));
    return Array.from({ length: reps }, () => pros).flat();
  }, [pros]);
  if (!half.length) return null;
  const duration = Math.max(20, half.length * 4);

  const Tile = ({ p, hidden }) => (
    <button
      type="button" onClick={() => setSelected(p)} tabIndex={hidden ? -1 : 0} aria-hidden={hidden || undefined}
      aria-label={`${p.first_name} ${p.last_name}, ${professionLabel(p)}`}
      className="group flex-shrink-0 w-[104px] md:w-[124px] mx-3 text-center focus:outline-none"
    >
      <span className="block aspect-square rounded-2xl overflow-hidden bg-[#0b3b34] ring-2 ring-white/25 group-hover:ring-[#ff7a1a] group-focus-visible:ring-[#ff7a1a] transition-shadow shadow-lg shadow-black/20">
        {p.profile_photo_url ? (
          <img src={p.profile_photo_url} alt="" loading="lazy" draggable="false" className="w-full h-full object-cover" />
        ) : (
          <span className="w-full h-full flex items-center justify-center text-white/90 font-black text-3xl bg-gradient-to-br from-[#14584d] to-[#0b3b34]">{initials(p)}</span>
        )}
      </span>
      <span className="mt-2 block text-xs font-semibold text-white truncate">{p.first_name} {p.last_name}</span>
      <span className="block text-[11px] text-[#9fd0c4] truncate">{professionLabel(p)}</span>
    </button>
  );

  return (
    <section className="bg-gradient-to-br from-[#0e4a41] to-[#082b26] py-10 mt-10" aria-label="Mjeshtrat e regjistruar">
      <div className="max-w-screen-xl mx-auto px-6 mb-6 flex items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold tracking-[1.5px] text-[#9fd0c4]">NË MJESHTRI.AL</span>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white mt-1">Mjeshtrat që na kanë zgjedhur</h2>
        </div>
        <button type="button" onClick={() => setManual((m) => !m)} aria-pressed={manual} aria-label={manual ? 'Vazhdo lëvizjen' : 'Ndalo lëvizjen'}
          className="flex-shrink-0 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors">
          {manual ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
        </button>
      </div>
      <div
        className={`mj-marquee overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)] ${paused || manual ? 'is-paused' : ''}`}
        onTouchStart={() => setPaused(true)} onTouchEnd={() => setTimeout(() => setPaused(false), 2500)}
      >
        <div className="mj-marquee-track" style={{ '--mj-dur': `${duration}s` }}>
          {half.map((p, i) => <Tile key={`a${i}`} p={p} />)}
          {half.map((p, i) => <Tile key={`b${i}`} p={p} hidden />)}
        </div>
      </div>
      {selected && <ProfessionalModal pro={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
