import { Link } from 'react-router-dom';
import { useEffect } from 'react';

export default function NotFound() {
  useEffect(() => { document.title = 'Faqja nuk u gjet — Mjeshtri.al'; }, []);
  return (
    <div className="max-w-3xl mx-auto px-4 py-24 text-center">
      <div className="text-6xl font-black text-[#ff7a1a]">404</div>
      <h1 className="mt-3 text-2xl font-black text-[#17201e]">Faqja nuk u gjet</h1>
      <p className="mt-2 text-[#687572]">Adresa që hapëm nuk ekziston ose është hequr.</p>
      <Link to="/" className="inline-block mt-6 px-6 py-3 bg-[#0b3b34] text-white font-bold rounded-2xl">Kthehu te faqja kryesore</Link>
    </div>
  );
}
