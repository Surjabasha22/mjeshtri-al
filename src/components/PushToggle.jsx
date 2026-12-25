import { useEffect, useState } from 'react';
import { Bell, BellOff, Loader2, Send } from 'lucide-react';
import { fetchPushKey, savePushSubscription, deletePushSubscription, sendTestPush } from '../lib/api';

function keyToBytes(base64) {
  const pad = '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

// Kutia e adminit për të aktivizuar njoftimet push në këtë pajisje.
export default function PushToggle({ token }) {
  const supported = typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const [state, setState] = useState(supported ? 'checking' : 'unsupported'); // checking | unsupported | denied | off | on
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!supported) return;
    (async () => {
      try {
        const reg = await navigator.serviceWorker.getRegistration('/sw.js');
        const sub = reg ? await reg.pushManager.getSubscription() : null;
        if (!sub) { setState(Notification.permission === 'denied' ? 'denied' : 'off'); return; }
        // Abonimi i shfletuesit duhet të jetë edhe te serveri. Nëse çelësi VAPID ka ndryshuar, abonimi i vjetër nuk vlen më.
        try {
          const { publicKey } = await fetchPushKey();
          const cur = sub.options?.applicationServerKey ? new Uint8Array(sub.options.applicationServerKey) : null;
          const want = publicKey ? keyToBytes(publicKey) : null;
          if (cur && want && (cur.length !== want.length || cur.some((v, i) => v !== want[i]))) {
            await sub.unsubscribe();
            setState('off'); setMsg('Çelësat e njoftimeve ndryshuan. Shtyp Aktivizo përsëri.');
            return;
          }
          await savePushSubscription(token, sub.toJSON()); // riruan nëse mungon (idempotent)
        } catch { /* nëse rrjeti dështon, e lëmë siç është */ }
        setState('on');
      } catch { setState('off'); }
    })();
  }, [supported, token]);

  const enable = async () => {
    setBusy(true); setMsg('');
    try {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') { setState('denied'); return; }
      const { publicKey } = await fetchPushKey();
      if (!publicKey) throw new Error('Njoftimet nuk janë konfiguruar ende në server.');
      const reg = await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyToBytes(publicKey) });
      await savePushSubscription(token, sub.toJSON());
      setState('on');
      setMsg('Njoftimet u aktivizuan në këtë pajisje.');
    } catch (e) {
      setMsg(e.message || 'Aktivizimi dështoi.');
    } finally { setBusy(false); }
  };

  const disable = async () => {
    setBusy(true); setMsg('');
    try {
      const reg = await navigator.serviceWorker.getRegistration('/sw.js');
      const sub = reg ? await reg.pushManager.getSubscription() : null;
      if (sub) { await deletePushSubscription(token, sub.endpoint).catch(() => {}); await sub.unsubscribe(); }
      setState('off');
    } catch (e) { setMsg(e.message || 'Çaktivizimi dështoi.'); } finally { setBusy(false); }
  };

  const test = async () => {
    setBusy(true); setMsg('');
    try {
      const r = await sendTestPush(token);
      if (r.sent) setMsg('U dërgua një njoftim prove. Duhet të të vijë brenda disa sekondash.');
      else if (r.removed) {
        // Shërbimi push na tha që pajisja nuk është më e vlefshme; e pastrojmë dhe kërkojmë aktivizim të ri.
        try { const reg = await navigator.serviceWorker.getRegistration('/sw.js'); const s = reg && await reg.pushManager.getSubscription(); if (s) await s.unsubscribe(); } catch { /* asgjë */ }
        setState('off'); setMsg('Kjo pajisje nuk ishte më e vlefshme. Shtyp Aktivizo për ta rregjistruar përsëri.');
      } else setMsg('Njoftimi nuk u dërgua (asnjë pajisje e regjistruar ose gabim te shërbimi push). Çaktivizo dhe aktivizo përsëri.');
    } catch (e) { setMsg(e.message || 'Testi dështoi.'); } finally { setBusy(false); }
  };

  if (state === 'checking') return null;
  return (
    <div className="bg-white border border-[#dfe7e4] rounded-3xl p-4 mb-4 flex flex-col sm:flex-row sm:items-center gap-3">
      <div className="flex items-center gap-3 flex-1">
        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${state === 'on' ? 'bg-emerald-100 text-emerald-700' : 'bg-[#f5f8f7] text-[#687572]'}`}>
          {state === 'on' ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
        </div>
        <div className="text-sm">
          <div className="font-bold text-[#17201e]">Njoftime për regjistrime të reja</div>
          <div className="text-[#687572]">
            {state === 'on' && 'Aktive në këtë pajisje. Të vjen njoftim sapo dikush regjistrohet.'}
            {state === 'off' && 'Aktivizoji që të njoftohesh në telefon pa hapur panelin.'}
            {state === 'denied' && 'Njoftimet janë bllokuar. Lejoji te cilësimet e faqes në shfletues (ikona e bravës pranë adresës).'}
            {state === 'unsupported' && 'Kjo pajisje nuk i mbështet. Në iPhone: Share → Add to Home Screen, pastaj hape faqen nga ekrani fillestar.'}
          </div>
          {msg && <div className="text-[#0b3b34] font-medium mt-1">{msg}</div>}
        </div>
      </div>
      <div className="flex gap-2">
        {state === 'off' && <button onClick={enable} disabled={busy} className="h-10 px-4 bg-[#0b3b34] text-white rounded-2xl text-sm font-bold flex items-center gap-2 disabled:opacity-60">{busy && <Loader2 className="w-4 h-4 animate-spin" />} Aktivizo</button>}
        {state === 'on' && (
          <>
            <button onClick={test} disabled={busy} className="h-10 px-4 border border-[#dfe7e4] rounded-2xl text-sm font-bold text-[#17201e] flex items-center gap-2 disabled:opacity-60"><Send className="w-4 h-4" /> Prove</button>
            <button onClick={disable} disabled={busy} className="h-10 px-4 border border-[#dfe7e4] rounded-2xl text-sm font-bold text-[#687572] disabled:opacity-60">Çaktivizo</button>
          </>
        )}
      </div>
    </div>
  );
}
