import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Hammer, Phone, Mail, MessageCircle, Download } from 'lucide-react';
import { fetchSettings } from '../lib/api';
import { whatsappLink } from './ProfessionalCard';
import { useInstall } from '../lib/install';
import InstallHelp from './InstallHelp';

export default function Footer() {
  const [s, setS] = useState({ public_phone: '', public_email: '' });
  useEffect(() => { fetchSettings().then(setS).catch(() => {}); }, []);
  const { available, isIOS, install } = useInstall();
  const [help, setHelp] = useState(false);
  const wa = whatsappLink(s.public_phone, '', 'Përshëndetje, kam një pyetje për Mjeshtri.al.');
  return (
    <footer className="bg-[#0b3b34] text-white/70">
      <div className="max-w-screen-xl mx-auto px-6 pt-12 pb-28 md:pb-12 text-sm">
        <div className="flex flex-col md:flex-row justify-between gap-y-8">
          <div>
            <div className="flex items-center gap-x-3 text-white">
              <div className="w-9 h-9 bg-white/10 rounded-2xl flex items-center justify-center"><Hammer className="w-5 h-5" /></div>
              <span className="font-black text-2xl">Mjeshtri.al</span>
            </div>
            <p className="mt-3 max-w-xs">Platforma që lidh klientët me profesionistë të besueshëm në Shqipëri.</p>
          </div>
          <div className="grid grid-cols-2 gap-x-12 text-sm">
            <div>
              <div className="font-semibold text-white mb-3">Platforma</div>
              <div className="space-y-1.5">
                <div><a href="/#profesionistet" className="hover:text-white">Gjej profesionist</a></div>
                <div><Link to="/regjistrohu" className="hover:text-white">Regjistrohu</Link></div>
                <div><Link to="/abonimi" className="hover:text-white">Abonimi dhe pagesat</Link></div>
                {available && (
                  <div><button onClick={async () => { if ((await install()) === 'help') setHelp(true); }} className="hover:text-white flex items-center gap-1.5"><Download className="w-3.5 h-3.5" /> Instalo aplikacionin</button></div>
                )}
              </div>
            </div>
            <div>
              <div className="font-semibold text-white mb-3">Kontakt</div>
              <div className="space-y-1.5">
                {wa && (
                  <div><a href={wa} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-[#25D366] font-semibold hover:text-white"><MessageCircle className="w-3.5 h-3.5" /> Na shkruaj në WhatsApp</a></div>
                )}
                {s.public_phone ? (
                  <div><a href={`tel:${s.public_phone}`} className="hover:text-white flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> {s.public_phone}</a></div>
                ) : (
                  <div className="text-white/40 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> Telefoni: cilësohet</div>
                )}
                {s.public_email ? (
                  <div><a href={`mailto:${s.public_email}`} className="hover:text-white flex items-center gap-1.5 break-all"><Mail className="w-3.5 h-3.5" /> {s.public_email}</a></div>
                ) : (
                  <div className="text-white/40 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Email: cilësohet</div>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 mt-8 pt-6 text-white/50 text-xs">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-3 text-white/70 text-sm">
            <Link to="/privatesia" className="hover:text-white">Politika e privatësisë</Link>
            <Link to="/kushtet" className="hover:text-white">Kushtet e përdorimit</Link>
          </div>
          © {new Date().getFullYear()} Mjeshtri.al — Të gjitha të drejtat e rezervuara.
        </div>
      </div>
      {help && <InstallHelp isIOS={isIOS} onClose={() => setHelp(false)} />}
    </footer>
  );
}
