import supabase from './db-client.js';
import { publicCache } from './cache.js';
import { corsHeaders, handleOptions, requireAdmin } from './admin-auth.js';

export default async function handler(req, res) {
  corsHeaders(res);
  if (handleOptions(req, res)) return;

  try {
    if (req.method === 'GET') {
      const { data } = await supabase
        .from('site_settings')
        .select('public_phone, public_email, rotation_hours')
        .limit(1)
        .single();
      publicCache(res, 120, 300);
      return res.status(200).json(data || { public_phone: '', public_email: '', rotation_hours: 6 });
    }

    if (req.method === 'PUT') {
      const admin = await requireAdmin(req);
      if (!admin.ok) return res.status(admin.status).json({ error: admin.error });
      const { public_phone, public_email, rotation_hours } = req.body || {};
      const hours = Math.min(Math.max(parseInt(rotation_hours, 10) || 6, 1), 168);
      const { data, error } = await supabase
        .from('site_settings')
        .update({
          public_phone: public_phone || '',
          public_email: public_email || '',
          rotation_hours: hours,
          updated_at: new Date().toISOString(),
        })
        .eq('id', 1)
        .select('public_phone, public_email, rotation_hours')
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    res.status(405).json({ error: 'Metoda nuk lejohet' });
  } catch (err) {
    console.error('settings error:', err);
    res.status(500).json({ error: err.message });
  }
}
