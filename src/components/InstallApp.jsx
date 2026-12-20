import { useState } from 'react';
import { Hammer, X } from 'lucide-react';
import { useInstall } from '../lib/install';
import InstallHelp from './InstallHelp';

const KEY = 'mjeshtri-install-closed';

// Kartë e vogël "Instalo aplikacionin". X e mbyll vetëm për këtë vizitë; herën tjetër shfaqet përsëri.
export default function InstallApp() {
  const { available, isIOS, install } = useInstall();
  const [closed, setClosed] = useState(() => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } });
  const [help, setHelp] = useState(false);

  const close = () => { try { sessionStorage.setItem(KEY, '1'); } catch { /* ignore */ } setClosed(true); };
  const onInstall = async () => { if ((await install()) === 'help') setHelp(true); };

  if (!available || closed) return null;
  return (
    <>
      <div className="max-w-screen-xl mx-auto px-4 md:px-6 mt-4">
        <div className="flex items-center gap-3 bg-[#0b3b34] text-white rounded-2xl pl-3 pr-2 py-2.5 shadow-sm">
          <div className="w-10 h-10 shrink-0 rounded-xl bg-white/10 flex items-center justify-center"><Hammer className="w-5 h-5 text-[#ff7a1a]" /></div>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="font-bold text-sm truncate">Instalo Mjeshtri.al si aplikacion</div>
            <div className="text-xs text-white/70 truncate">Falas · pa App Store e Play Store</div>
          </div>
          <button onClick={onInstall} className="shrink-0 h-9 px-4 bg-[#ff7a1a] hover:bg-[#df5e00] text-white text-sm font-bold rounded-xl transition-colors">Instalo</button>
          <button onClick={close} aria-label="Mbyll" className="shrink-0 w-8 h-8 rounded-full text-white/60 hover:text-white flex items-center justify-center"><X className="w-4 h-4" /></button>
        </div>
      </div>
      {help && <InstallHelp isIOS={isIOS} onClose={() => setHelp(false)} />}
    </>
  );
}
