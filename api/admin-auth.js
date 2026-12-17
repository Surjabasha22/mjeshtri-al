import supabase from './db-client.js';

// Verify the request comes from the authenticated administrator.
// The admin is the Supabase auth user whose email matches site_settings.admin_email.
export async function requireAdmin(req) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return { ok: false, status: 401, error: 'Nuk jeni i kyçur.' };

  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return { ok: false, status: 401, error: 'Sesioni i pavlefshëm.' };

  const { data: settings } = await supabase
    .from('site_settings')
    .select('admin_email')
    .limit(1)
    .single();

  if (!user.email_confirmed_at) {
    return { ok: false, status: 403, error: 'Emaili nuk është i konfirmuar.' };
  }

  const adminEmail = (settings?.admin_email || '').toLowerCase().trim();
  const userEmail = (user.email || '').toLowerCase().trim();
  if (!adminEmail || adminEmail !== userEmail) {
    return { ok: false, status: 403, error: 'Nuk keni qasje administratori.' };
  }
  return { ok: true, user, token };
}

export function corsHeaders(res) {
  // Frontend-i dhe /api janë në të njëjtin domen, prandaj CORS s'është i nevojshëm.
  // Nëse vendos SITE_URL, lejohet vetëm ai domen.
  if (process.env.SITE_URL) {
    res.setHeader('Access-Control-Allow-Origin', process.env.SITE_URL);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

export function handleOptions(req, res) {
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return true;
  }
  return false;
}

// Not a route — internal helper module. Provide a default so it is a valid function.
export default async function handler(req, res) {
  corsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  return res.status(404).json({ error: 'Not found' });
}
