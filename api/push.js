import supabase from './db-client.js';
import { corsHeaders, handleOptions, requireAdmin } from './admin-auth.js';
import { pushTo } from './notify.js';

const isB64Url = (x) => typeof x === 'string' && /^[A-Za-z0-9_-]{10,300}$/.test(x);

export default async function handler(req, res) {
  corsHeaders(res);
  if (handleOptions(req, res)) return;
  try {
    // Çelësi publik (nuk është sekret) që shfletuesi e përdor për t'u abonuar.
    if (req.method === 'GET') {
      return res.status(200).json({ publicKey: process.env.VAPID_PUBLIC_KEY || '' });
    }

    const admin = await requireAdmin(req);
    if (!admin.ok) return res.status(admin.status).json({ error: admin.error });
    const b = req.body || {};

    if (req.method === 'POST' && b.test) {
      const { data: subs } = await supabase.from('push_subscriptions').select('id, endpoint, p256dh, auth');
      const r = await pushTo(subs, { title: 'Njoftim prove', body: 'Njoftimet funksionojnë. Do të njoftohesh për çdo regjistrim të ri.', url: '/admin' });
      return res.status(200).json(r);
    }

    if (req.method === 'POST') {
      const sub = b.subscription || {};
      const { endpoint, keys } = sub;
      if (typeof endpoint !== 'string' || !/^https:\/\//.test(endpoint) || endpoint.length > 1000 || !isB64Url(keys?.p256dh) || !isB64Url(keys?.auth)) {
        return res.status(400).json({ error: 'Abonim i pavlefshëm' });
      }
      const { error } = await supabase.from('push_subscriptions')
        .upsert({ endpoint, p256dh: keys.p256dh, auth: keys.auth }, { onConflict: 'endpoint' });
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'DELETE') {
      if (typeof b.endpoint !== 'string') return res.status(400).json({ error: 'Endpoint mungon' });
      const { error } = await supabase.from('push_subscriptions').delete().eq('endpoint', b.endpoint);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Metoda nuk lejohet' });
  } catch (err) {
    console.error('push api error:', err);
    res.status(500).json({ error: 'Gabim në server.' });
  }
}
