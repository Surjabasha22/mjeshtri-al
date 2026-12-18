import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Hammer, Shield, UserPlus, Menu, X } from 'lucide-react';

export default function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  // Klikimi te logoja ose emri: kthen faqen kryesore në gjendjen fillestare (pa kërkime e filtra).
  const goHome = (e) => {
    setOpen(false);
    if (pathname === '/') {
      e.preventDefault();
      navigate('/', { replace: true, state: { reset: Date.now() } });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  const links = [
    { label: 'Kategoritë', href: '/#kategorite' },
    { label: 'Profesionistët', href: '/#profesionistet' },
    { label: 'Si funksionon', href: '/#si-funksionon' },
  ];
  return (
    <header className="sticky top-0 z-50 bg-white/95 border-b border-[#dfe7e4] backdrop-blur-lg">
      <div className="max-w-screen-xl mx-auto px-[12px] min-[380px]:px-[16px] md:px-6 h-[64px] md:h-20 flex items-center justify-between gap-[8px] md:gap-2">
        <Link to="/" onClick={goHome} className="flex items-center gap-x-2 md:gap-x-3 min-w-0 shrink">
          <div className="w-[32px] h-[32px] min-[380px]:w-[36px] min-[380px]:h-[36px] md:w-11 md:h-11 flex-shrink-0 bg-[#0b3b34] rounded-xl md:rounded-2xl flex items-center justify-center text-white">
            <Hammer className="w-[18px] h-[18px] md:w-6 md:h-6" />
          </div>
          <div className="leading-none whitespace-nowrap">
            <span className="font-black text-[clamp(17px,5.4vw,26px)] md:text-3xl tracking-tighter text-[#17201e]">Mjeshtri</span>
            <span className="font-black text-[clamp(17px,5.4vw,26px)] md:text-3xl tracking-tighter text-[#ff7a1a]">.al</span>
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
          <Link to="/regjistrohu" className="flex items-center gap-x-[4px] min-[380px]:gap-x-[6px] md:gap-x-2 px-[10px] min-[380px]:px-[12px] md:px-5 py-[8px] md:py-2.5 bg-[#ff7a1a] hover:bg-[#df5e00] text-white font-bold rounded-2xl text-[12px] min-[380px]:text-[14px] md:text-sm whitespace-nowrap transition-all active:scale-[0.98]">
            <UserPlus className="w-[15px] h-[15px] md:w-4 md:h-4" /> <span>Regjistrohu</span>
          </Link>
          <button className="md:hidden w-[36px] h-[36px] min-[380px]:w-[40px] min-[380px]:h-[40px] shrink-0 flex items-center justify-center border border-[#dfe7e4] rounded-2xl" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="w-[20px] h-[20px]" /> : <Menu className="w-[20px] h-[20px]" />}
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
