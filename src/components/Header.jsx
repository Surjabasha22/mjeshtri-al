import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Hammer, Shield, UserPlus, Menu, X } from 'lucide-react';

export default function Header() {
  const [open, setOpen] = useState(false);
  const links = [
    { label: 'Kategoritë', href: '/#kategorite' },
    { label: 'Profesionistët', href: '/#profesionistet' },
    { label: 'Si funksionon', href: '/#si-funksionon' },
  ];
  return (
    <header className="sticky top-0 z-50 bg-white/95 border-b border-[#dfe7e4] backdrop-blur-lg">
      <div className="max-w-screen-xl mx-auto px-4 md:px-6 h-16 md:h-20 flex items-center justify-between gap-2">
        <Link to="/" className="flex items-center gap-x-2 md:gap-x-3 min-w-0">
          <div className="w-9 h-9 md:w-11 md:h-11 flex-shrink-0 bg-[#0b3b34] rounded-xl md:rounded-2xl flex items-center justify-center text-white">
            <Hammer className="w-5 h-5 md:w-6 md:h-6" />
          </div>
          <div className="leading-none">
            <span className="font-black text-2xl md:text-3xl tracking-tighter text-[#17201e]">Mjeshtri</span>
            <span className="font-black text-2xl md:text-3xl tracking-tighter text-[#ff7a1a]">.al</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-x-9 text-sm font-semibold">
          {links.map((l) => (
            <a key={l.label} href={l.href} className="hover:text-[#ff7a1a] transition-colors text-[#17201e]">{l.label}</a>
          ))}
        </nav>

        <div className="flex items-center gap-x-2 md:gap-x-3 flex-shrink-0">
          <Link to="/admin" className="hidden md:flex items-center gap-x-2 px-4 py-2 text-sm font-semibold border border-[#dfe7e4] hover:bg-[#f5f8f7] rounded-2xl transition-colors text-[#17201e]">
            <Shield className="w-4 h-4" /> <span>Paneli</span>
          </Link>
          <Link to="/regjistrohu" className="flex items-center gap-x-1.5 md:gap-x-2 px-3 md:px-5 py-2 md:py-2.5 bg-[#ff7a1a] hover:bg-[#df5e00] text-white font-bold rounded-2xl text-sm transition-all active:scale-[0.98]">
            <UserPlus className="w-4 h-4" /> <span>Regjistrohu</span>
          </Link>
          <button className="md:hidden w-10 h-10 flex items-center justify-center border border-[#dfe7e4] rounded-2xl" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-[#dfe7e4] bg-white px-6 py-4 space-y-3">
          {links.map((l) => (
            <a key={l.label} href={l.href} onClick={() => setOpen(false)} className="block font-semibold text-[#17201e]">{l.label}</a>
          ))}
          <Link to="/admin" onClick={() => setOpen(false)} className="block font-semibold text-[#17201e]">Paneli i administratorit</Link>
        </div>
      )}
    </header>
  );
}
