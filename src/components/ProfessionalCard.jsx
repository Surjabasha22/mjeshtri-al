import { MapPin, ArrowRight } from 'lucide-react';
import { RatingSummary } from './Rating';

export function professionLabel(pro) {
  const isOther = (pro?.category_name || '').toLowerCase() === 'të tjerë';
  return isOther && pro?.custom_profession ? pro.custom_profession : (pro?.category_name || 'Profesionist');
}

// Ndërton lidhjen e WhatsApp nga numri i telefonit (shqiptar ose me kod ndërkombëtar).
export function whatsappLink(phone, name = '', customText = '') {
  let d = String(phone || '').replace(/[^\d+]/g, '');
  if (!d) return null;
  if (d.startsWith('+')) d = d.slice(1);
  else if (d.startsWith('00')) d = d.slice(2);
  else if (d.startsWith('0')) d = '355' + d.slice(1);
  else if (!d.startsWith('355') && d.length <= 9) d = '355' + d;
  if (d.length < 9 || d.length > 15) return null;
  const text = encodeURIComponent(customText || `Përshëndetje${name ? ' ' + name : ''}, ju gjeta te Mjeshtri.al dhe do të kisha nevojë për shërbimin tuaj.`);
  return `https://wa.me/${d}?text=${text}`;
}

export function initials(pro) {
  return ((pro?.first_name?.[0] || '') + (pro?.last_name?.[0] || '')).toUpperCase();
}

export default function ProfessionalCard({ pro, onView }) {
  const displayCat = professionLabel(pro);
  const init = initials(pro);
  return (
    <div className="bg-white border border-[#dfe7e4] rounded-3xl overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col">
      <div className="p-5 flex gap-4">
        {pro.profile_photo_url ? (
          <img src={pro.profile_photo_url} loading="lazy" className="w-16 h-16 object-cover rounded-2xl flex-shrink-0" alt={pro.first_name} />
        ) : (
          <div className="w-16 h-16 rounded-2xl flex-shrink-0 bg-[#0b3b34] text-white flex items-center justify-center font-bold text-lg">{init}</div>
        )}
        <div className="flex-1 min-w-0">
          <a href={`/mjeshtri/${pro.id}`} onClick={(e) => { e.preventDefault(); onView(pro); }} className="block font-bold text-[#17201e] truncate">{pro.first_name} {pro.last_name}</a>
          <div className="text-sm text-[#ff7a1a] font-semibold truncate">{displayCat}</div>
          {pro.is_demo && <span className="inline-block mt-1 text-[11px] font-bold text-[#9a4a00] bg-[#fff1e3] border border-[#ffe0c2] rounded-full px-2 py-0.5">Demonstrim</span>}
          <RatingSummary pro={pro} />
          <div className="mt-2 flex items-center gap-1 text-sm text-[#687572]">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0" /> <span className="truncate">{pro.city_name}{pro.county ? `, ${pro.county}` : ''}</span>
          </div>
        </div>
      </div>
      {pro.description && (
        <div className="px-5 pb-3 text-sm text-[#687572] line-clamp-2">{pro.description}</div>
      )}
      <div className="px-5 pb-5 mt-auto flex items-center justify-between gap-2">
        {pro.experience > 0 ? (
          <span className="text-xs text-[#687572]">{pro.experience} vite eksperiencë</span>
        ) : <span />}
        <button onClick={() => onView(pro)} className="px-5 py-2 text-sm font-semibold bg-[#0b3b34] text-white rounded-2xl hover:bg-[#14584d] transition-colors flex items-center gap-1 whitespace-nowrap">
          Shiko profilin <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
