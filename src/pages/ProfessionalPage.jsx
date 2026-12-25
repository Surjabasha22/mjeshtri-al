import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, Phone, Mail, Briefcase, Clock, ArrowLeft } from 'lucide-react';
import { fetchProfessional, trackClick } from '../lib/api';
import { professionLabel, initials, whatsappLink } from '../components/ProfessionalCard';
import SocialLinks from '../components/SocialLinks';
import PhotoViewer from '../components/PhotoViewer';
import RatingBox from '../components/Rating';
import ShareButton from '../components/ShareButton';

function setMeta(name, content, attr = 'name') {
  let el = document.head.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export default function ProfessionalPage() {
  const { id } = useParams();
  const [pro, setPro] = useState(null);
  const [state, setState] = useState('loading');
  const [viewer, setViewer] = useState(null);

  useEffect(() => {
    let alive = true;
    setState('loading');
    fetchProfessional(id)
      .then((d) => { if (alive) { setPro(d); setState('ok'); } })
      .catch(() => { if (alive) setState('missing'); });
    return () => { alive = false; };
  }, [id]);

  // SEO: titull, përshkrim, canonical dhe të dhëna të strukturuara për Google.
  useEffect(() => {
    if (state === 'missing') {
      document.title = 'Profili nuk u gjet — Mjeshtri.al';
      setMeta('robots', 'noindex');
      return;
    }
    if (!pro) return;
    const name = `${pro.first_name} ${pro.last_name}`.trim();
    const job = professionLabel(pro);
    const title = `${name} — ${job} në ${pro.city_name} | Mjeshtri.al`;
    const desc = (pro.description || `${job} në ${pro.city_name}. Kontakto ${name} te Mjeshtri.al.`).slice(0, 155);
    const url = `${window.location.origin}/mjeshtri/${pro.id}`;
    document.title = title;
    setMeta('description', desc);
    setMeta('robots', pro.is_demo ? 'noindex' : 'index, follow');
    setMeta('og:title', title, 'property');
    setMeta('og:description', desc, 'property');
    setMeta('og:url', url, 'property');
    if (pro.profile_photo_url) setMeta('og:image', pro.profile_photo_url, 'property');

    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link); }
    link.href = url;

    const ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name,
      description: pro.description || undefined,
      image: pro.profile_photo_url || undefined,
      telephone: pro.phone || undefined,
      url,
      sameAs: [pro.facebook_url, pro.instagram_url, pro.google_maps_url].filter(Boolean),
      address: { '@type': 'PostalAddress', addressLocality: pro.city_name, addressRegion: pro.county || undefined, addressCountry: 'AL' },
      aggregateRating: pro.rating_count > 0 ? { '@type': 'AggregateRating', ratingValue: pro.rating_avg, ratingCount: pro.rating_count, bestRating: 5, worstRating: 1 } : undefined,
      makesOffer: { '@type': 'Offer', itemOffered: { '@type': 'Service', name: job } },
    });
    document.head.appendChild(ld);
    return () => { ld.remove(); };
  }, [pro, state]);

  if (state === 'loading') {
    return <div className="max-w-3xl mx-auto px-4 py-20 text-center text-[#687572]">Duke ngarkuar profilin…</div>;
  }
  if (state === 'missing' || !pro) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-black text-[#17201e] mb-3">Profili nuk u gjet</h1>
        <p className="text-[#687572] mb-6">Ky profil nuk ekziston ose nuk është miratuar ende.</p>
        <Link to="/" className="inline-block px-6 py-3 bg-[#0b3b34] text-white font-bold rounded-2xl">Kthehu te faqja kryesore</Link>
      </div>
    );
  }

  const fullName = `${pro.first_name} ${pro.last_name}`.trim();
  const photos = Array.isArray(pro.work_photos) ? pro.work_photos.filter(Boolean) : [];
  const wa = whatsappLink(pro.phone, pro.first_name);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between gap-3 mb-6">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-[#0b3b34] font-semibold"><ArrowLeft className="w-4 h-4" /> Të gjithë profesionistët</Link>
        <ShareButton pro={pro} />
      </div>
      <div className="flex gap-5 items-center mb-6">
        {pro.profile_photo_url ? (
          <img src={pro.profile_photo_url} alt={fullName} className="w-24 h-24 rounded-3xl object-cover" />
        ) : (
          <div className="w-24 h-24 rounded-3xl bg-[#0b3b34] text-white flex items-center justify-center font-black text-3xl">{initials(pro)}</div>
        )}
        <div>
          <h1 className="font-black text-3xl text-[#17201e]">{fullName}</h1>
          <div className="text-[#ff7a1a] font-semibold text-lg">{professionLabel(pro)}</div>
          <div className="mt-1 flex items-center gap-1 text-[#687572]"><MapPin className="w-4 h-4" /> {pro.city_name}{pro.county ? `, ${pro.county}` : ''}</div>
        </div>
      </div>

      {pro.description && (
        <div className="mb-6">
          <h2 className="font-semibold text-[#17201e] mb-1">Përshkrimi</h2>
          <p className="text-[#5c6a67] leading-relaxed whitespace-pre-line">{pro.description}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 mb-6">
        {pro.experience > 0 && (
          <div className="bg-[#f5f8f7] rounded-2xl p-4">
            <div className="text-xs text-[#687572] flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Eksperiencë</div>
            <div className="font-bold text-[#17201e]">{pro.experience} vite</div>
          </div>
        )}
        <div className="bg-[#f5f8f7] rounded-2xl p-4">
          <div className="text-xs text-[#687572] flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" /> Kategoria</div>
          <div className="font-bold text-[#17201e]">{pro.category_name}</div>
        </div>
      </div>

      {photos.length > 0 && (
        <div className="mb-6">
          <h2 className="font-semibold text-[#17201e] mb-2">Punime</h2>
          <div className="grid grid-cols-3 gap-2">
            {photos.map((src, i) => (
              <button type="button" key={i} onClick={() => setViewer(i)} className="aspect-square rounded-xl overflow-hidden bg-[#f5f8f7] block">
                <img src={src} alt={`Punim ${i + 1} nga ${fullName}`} loading="lazy" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      {pro.is_demo && <div className="mb-4 rounded-2xl bg-[#fff8f2] border border-[#ffe0c2] text-[#9a4a00] text-sm p-3">Ky është një profil demonstrues, vetëm si shembull se si duket një profil.</div>}
      <RatingBox pro={pro} />
      <SocialLinks pro={pro} className="mb-4" />
      <div className="flex flex-wrap gap-3">
        {wa && <a href={wa} target="_blank" rel="noreferrer" onClick={() => trackClick(pro.id, 'whatsapp')} className="w-full py-3.5 bg-[#25D366] text-white font-bold text-center rounded-2xl">WhatsApp</a>}
        {pro.phone && <a href={`tel:${pro.phone}`} onClick={() => trackClick(pro.id, 'phone')} className="flex-1 py-3.5 bg-[#0b3b34] text-white font-bold text-center rounded-2xl flex items-center justify-center gap-2"><Phone className="w-4 h-4" /> Telefono</a>}
        {pro.email && <a href={`mailto:${pro.email}`} onClick={() => trackClick(pro.id, 'email')} className="flex-1 py-3.5 border border-[#dfe7e4] font-bold text-center rounded-2xl flex items-center justify-center gap-2 text-[#17201e]"><Mail className="w-4 h-4" /> Email</a>}
      </div>
      {viewer !== null && <PhotoViewer photos={photos} start={viewer} onClose={() => setViewer(null)} />}
    </div>
  );
}
