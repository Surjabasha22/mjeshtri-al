import supabase from './db-client.js';
import { corsHeaders, handleOptions } from './admin-auth.js';

const UUID = /^[0-9a-f-]{36}$/i;
const DEVICE = /^[A-Za-z0-9-]{16,64}$/;
const MAX_VOTES_PER_IP_PER_HOUR = 30;

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function clientIp(req) {
  const h = req.headers || {};
  return String(h['cf-connecting-ip'] || h['x-nf-client-connection-ip'] || (h['x-forwarded-for'] || '').split(',')[0] || 'unknown').trim();
}

// Pëlqim (zemër) dhe/ose yje 1-5 për një profil. Një pajisje ka një votë për profil dhe mund ta ndryshojë.
// Ruhen vetëm hash-e (pajisja dhe IP), asnjë e dhënë personale.
export default async function handler(req, res) {
  corsHeaders(res);
  if (handleOptions(req, res)) return;
  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Metoda nuk lejohet' });
    const b = req.body || {};
    const id = String(b.professional_id || '');
    const device = String(b.device || '');
    if (!UUID.test(id) || !DEVICE.test(device)) return res.status(400).json({ error: 'Kërkesë e pavlefshme' });

    const hasStars = b.stars !== undefined && b.stars !== null;
    const stars = hasStars ? Number(b.stars) : null;
    if (hasStars && !(Number.isInteger(stars) && stars >= 1 && stars <= 5)) return res.status(400).json({ error: 'Yjet duhet të jenë nga 1 deri në 5' });
    const hasLiked = typeof b.liked === 'boolean';
    if (!hasStars && !hasLiked) return res.status(400).json({ error: 'Kërkesë e pavlefshme' });

    const { data: p } = await supabase.from('professionals').select('id')
      .eq('id', id).eq('approved', true).eq('is_demo', false).maybeSingle();
    if (!p) return res.status(404).json({ error: 'Profili nuk u gjet' });

    const salt = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').slice(-16);
    const deviceHash = await sha256(`d:${device}:${salt}`);
    const ipHash = await sha256(`i:${clientIp(req)}:${salt}`);

    const since = new Date(Date.now() - 3600 * 1000).toISOString();
    const { count } = await supabase.from('ratings').select('id', { count: 'exact', head: true })
      .eq('ip_hash', ipHash).gte('updated_at', since);
    if ((count || 0) >= MAX_VOTES_PER_IP_PER_HOUR) return res.status(429).json({ error: 'Shumë vota nga ky rrjet. Provo pas pak.' });

    const { data: existing } = await supabase.from('ratings').select('stars, liked')
      .eq('professional_id', id).eq('device_hash', deviceHash).maybeSingle();
    const row = {
      professional_id: id,
      device_hash: deviceHash,
      ip_hash: ipHash,
      stars: hasStars ? stars : (existing?.stars ?? null),
      liked: hasLiked ? b.liked : (existing?.liked ?? false),
      updated_at: new Date().toISOString(),
    };
    const { error } = await supabase.from('ratings').upsert(row, { onConflict: 'professional_id,device_hash' });
    if (error) throw error;

    const { data: s } = await supabase.rpc('rating_stats', { p_ids: [id] });
    const st = (s && s[0]) || {};
    return res.status(200).json({
      ok: true,
      stars: row.stars, liked: row.liked,
      rating_avg: st.avg_stars != null ? Number(st.avg_stars) : null,
      rating_count: Number(st.n_stars || 0),
      likes: Number(st.n_likes || 0),
    });
  } catch (err) {
    console.error('rate error:', err);
    return res.status(500).json({ error: 'Gabim në server.' });
  }
}
