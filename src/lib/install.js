import { useEffect, useState } from 'react';

// Ruan ofertën e instalimit të shfletuesit që në ngarkim të faqes (mund të vijë para se të hapet karta),
// dhe e ndan mes kartës së faqes kryesore dhe lidhjes në footer.
let deferred = null;
let installed = false;
const subs = new Set();
const emit = () => subs.forEach((f) => f());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; emit(); });
  window.addEventListener('appinstalled', () => { installed = true; deferred = null; emit(); });
}

const isStandalone = () =>
  (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
  (typeof navigator !== 'undefined' && navigator.standalone === true);

export function useInstall() {
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((n) => n + 1);
    subs.add(f);
    return () => { subs.delete(f); };
  }, []);
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const available = !installed && !isStandalone() && (!!deferred || isIOS || isAndroid);

  // Kthen 'prompted' kur shfletuesi e instalon vetë, ose 'help' kur duhen treguar hapat.
  const install = async () => {
    if (deferred) {
      const p = deferred;
      deferred = null;
      emit();
      p.prompt();
      try { const r = await p.userChoice; if (r.outcome === 'accepted') { installed = true; emit(); } } catch { /* ignore */ }
      return 'prompted';
    }
    return 'help';
  };
  return { available, isIOS, install };
}
