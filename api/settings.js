import supabase from './db-client.js';
import { corsHeaders, handleOptions, requireAdmin } from './admin-auth.js';

export default async function handler(req, res) {
  corsHeaders(res);
  if (handleOptions(req, res)) return;

  try {
    if (req.method === 'GET') {
      const { data } = await supabase
        .from('site_settings')
        .select('public_phone, public_email')
        .limit(1)
        .single();
      return res.status(200).json(data || { public_phone: '', public_email: '' });
    }

    if (req.method === 'PUT') {
      const admin = await requireAdmin(req);
      if (!admin.ok) return res.status(admin.status).json({ error: admin.error });
      const { public_phone, public_email } = req.body || {};
      const { data, error } = await supabase
        .from('site_settings')
        .update({
          public_phone: public_phone || '',
          public_email: public_email || '',
          updated_at: new Date().toISOString(),
        })
        .eq('id', 1)
        .select('public_phone, public_email')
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
