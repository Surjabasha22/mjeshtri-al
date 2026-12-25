import { useState } from 'react';
import { X, MapPin, Phone, Mail, Briefcase, Clock } from 'lucide-react';
import { professionLabel, initials, whatsappLink } from './ProfessionalCard';
import { trackClick } from '../lib/api';
import PhotoViewer from './PhotoViewer';
import SocialLinks from './SocialLinks';
import RatingBox from './Rating';
import ShareButton from './ShareButton';
import { useBackClose } from '../lib/useBackClose';

export default function ProfessionalModal({ pro, onClose, noTrack = false }) {
  const [viewer, setViewer] = useState(null);
  useBackClose(onClose);
  if (!pro) return null;
  const displayCat = professionLabel(pro);
  const init = initials(pro);
  const photos = Array.isArray(pro.work_photos) ? pro.work_photos.filter(Boolean) : [];
  const fullName = `${pro.first_name || ''} ${pro.last_name || ''}`.trim();
  const wa = whatsappLink(pro.phone, pro.first_name);
  const track = (kind) => { if (!noTrack) trackClick(pro.id, kind); };

  return (
    <div className="fixed inset-0 bg-black/70 z-[300] flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white max-w-lg w-full rounded-3xl overflow-hidden relative max-h-[92vh] overflow-y-auto thin-scroll" onClick={(e) => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex justify-between items-start gap-2 mb-5">
            <div className="flex gap-4 min-w-0 flex-1">
              {pro.profile_photo_url ? (
                <img src={pro.profile_photo_url} className="w-20 h-20 rounded-3xl object-cover" alt={fullName} />
              ) : (
                <div className="w-20 h-20 rounded-3xl bg-[#0b3b34] text-white flex items-center justify-center font-black text-2xl">{init}</div>
              )}
              <div>
                <div className="font-black text-2xl text-[#17201e]">{fullName}</div>
                <div className="text-[#ff7a1a] font-semibold">{displayCat}</div>
                <div className="mt-1 flex items-center gap-1 text-sm text-[#687572]">
                  <MapPin className="w-3.5 h-3.5" /> {pro.city_name}{pro.county ? `, ${pro.county}` : ''}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <ShareButton pro={pro} compact />
              <button onClick={onClose} className="text-[#687572] hover:text-[#17201e] p-1" aria-label="Mbyll"><X className="w-5 h-5" /></button>
            </div>
          </div>

          {pro.description && (
            <div className="mb-5">
              <div className="font-semibold text-[#17201e] mb-1">Përshkrimi</div>
              <p className="text-[#5c6a67] text-sm leading-relaxed">{pro.description}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 mb-5">
            {pro.experience > 0 && (
              <div className="bg-[#f5f8f7] rounded-2xl p-3">
                <div className="text-xs text-[#687572] flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Eksperiencë</div>
                <div className="font-bold text-[#17201e]">{pro.experience} vite</div>
              </div>
            )}
            <div className="bg-[#f5f8f7] rounded-2xl p-3">
              <div className="text-xs text-[#687572] flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" /> Kategoria</div>
              <div className="font-bold text-[#17201e] truncate">{pro.category_name}</div>
            </div>
          </div>

          {photos.length > 0 && (
            <div className="mb-5">
              <div className="font-semibold text-[#17201e] mb-2">Punime</div>
              <div className="grid grid-cols-3 gap-2">
                {photos.map((src, i) => (
                  <button type="button" key={i} onClick={() => setViewer(i)} className="aspect-square rounded-xl overflow-hidden bg-[#f5f8f7] block">
                    <img src={src} alt={`Punim ${i + 1}`} loading="lazy" className="w-full h-full object-cover hover:scale-105 transition-transform" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {pro.is_demo && <div className="mb-3 rounded-2xl bg-[#fff8f2] border border-[#ffe0c2] text-[#9a4a00] text-sm p-3">Ky është një profil demonstrues, vetëm si shembull se si duket një profil.</div>}
          <RatingBox pro={pro} />
          <SocialLinks pro={pro} className="mb-4" noTrack={noTrack} />
          <a href={`/mjeshtri/${pro.id}`} className="block text-center text-sm text-[#0b3b34] font-semibold underline mb-3">Hap faqen e plotë të profilit</a>
          <div className="flex flex-wrap gap-3">
            {wa && (
              <a href={wa} target="_blank" rel="noreferrer" onClick={() => track('whatsapp')} className="w-full py-3.5 bg-[#25D366] text-white font-bold text-center rounded-2xl hover:bg-[#1ebe5b] transition-colors">WhatsApp</a>
            )}
            {pro.phone && (
              <a href={`tel:${pro.phone}`} onClick={() => track('phone')} className="flex-1 py-3.5 bg-[#0b3b34] text-white font-bold text-center rounded-2xl hover:bg-[#14584d] transition-colors flex items-center justify-center gap-2"><Phone className="w-4 h-4" /> Telefono</a>
            )}
            {pro.email && (
              <a href={`mailto:${pro.email}`} onClick={() => track('email')} className="flex-1 py-3.5 border border-[#dfe7e4] font-bold text-center rounded-2xl hover:bg-[#f5f8f7] transition-colors flex items-center justify-center gap-2 text-[#17201e]"><Mail className="w-4 h-4" /> Email</a>
            )}
          </div>
        </div>
      </div>
      {viewer !== null && <PhotoViewer photos={photos} start={viewer} onClose={() => setViewer(null)} />}
    </div>
  );
}
