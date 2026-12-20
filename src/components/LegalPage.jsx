import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { fetchSettings } from '../lib/api';

// Struktura e përbashkët e faqeve ligjore (titull, data, seksione, kontakt nga cilësimet e adminit).
export function useContact() {
  const [s, setS] = useState({ public_phone: '', public_email: '' });
  useEffect(() => { fetchSettings().then(setS).catch(() => {}); }, []);
  return s;
}

export function Contact() {
  const s = useContact();
  const parts = [];
  if (s.public_email) parts.push(<a key="e" href={`mailto:${s.public_email}`} className="text-[#0b3b34] font-semibold underline">{s.public_email}</a>);
  if (s.public_phone) parts.push(<a key="p" href={`tel:${s.public_phone}`} className="text-[#0b3b34] font-semibold underline">{s.public_phone}</a>);
  if (!parts.length) return <>formularin e kontaktit te faqja</>;
  return <>{parts.reduce((acc, el, i) => (i ? [...acc, ' ose ', el] : [el]), [])}</>;
}

export default function LegalPage({ title, updated, intro, children, metaDescription }) {
  useEffect(() => {
    document.title = `${title} — Mjeshtri.al`;
    let m = document.head.querySelector('meta[name="description"]');
    if (!m) { m = document.createElement('meta'); m.setAttribute('name', 'description'); document.head.appendChild(m); }
    m.setAttribute('content', metaDescription || title);
    window.scrollTo(0, 0);
  }, [title, metaDescription]);

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-10">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-[#0b3b34] font-semibold mb-6"><ArrowLeft className="w-4 h-4" /> Faqja kryesore</Link>
      <h1 className="font-black text-3xl md:text-4xl text-[#17201e] tracking-tight">{title}</h1>
      <p className="text-sm text-[#687572] mt-2">Përditësuar më {updated}</p>
      {intro && <p className="mt-5 text-[#3a4744] leading-relaxed">{intro}</p>}
      <div className="mt-6 space-y-7 text-[#3a4744] leading-relaxed [&_h2]:font-bold [&_h2]:text-xl [&_h2]:text-[#17201e] [&_h2]:mb-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 [&_a]:text-[#0b3b34] [&_a]:underline">
        {children}
      </div>
    </div>
  );
}
