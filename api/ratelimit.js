import supabase from './db-client.js';

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function clientIp(req) {
  const h = req.headers || {};
  return String(h['cf-connecting-ip'] || h['x-nf-client-connection-ip'] || (h['x-forwarded-for'] || '').split(',')[0] || 'unknown').trim();
}

// Kufizon sa herë mund ta bëjë një IP një veprim (regjistrim, ngarkim foto) brenda një afati.
// Ruan vetëm hash të IP-së. Nëse baza ka problem, nuk i bllokon përdoruesit e vërtetë (kthen false).
// Kthen true kur kufiri është kaluar.
export async function tooMany(req, kind, max, windowSec) {
  try {
    const salt = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').slice(-16);
    const ipHash = await sha256(`i:${clientIp(req)}:${salt}`);
    const since = new Date(Date.now() - windowSec * 1000).toISOString();
    const { count, error } = await supabase.from('rate_events').select('id', { count: 'exact', head: true })
      .eq('kind', kind).eq('ip_hash', ipHash).gte('created_at', since);
    if (error) return false;
    if ((count || 0) >= max) return true;
    await supabase.from('rate_events').insert({ ip_hash: ipHash, kind });
    // Pastrim i herëpashershëm i rreshtave të vjetër (mbahen 2 ditë).
    if (Math.random() < 0.02) {
      await supabase.from('rate_events').delete().lt('created_at', new Date(Date.now() - 2 * 86400 * 1000).toISOString());
    }
    return false;
  } catch { return false; }
}
