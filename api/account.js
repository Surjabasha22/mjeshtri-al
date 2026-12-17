import supabase from './db-client.js';
import { corsHeaders, handleOptions, requireAdmin } from './admin-auth.js';

export default async function handler(req, res) {
  corsHeaders(res);
  if (handleOptions(req, res)) return;

  try {
    if (req.method === 'PUT') {
      const admin = await requireAdmin(req);
      if (!admin.ok) return res.status(admin.status).json({ error: admin.error });
      const { email, password } = req.body || {};
      const updates = {};
      if (email && email.trim()) updates.email = email.trim();
      if (password && password.trim()) updates.password = password.trim();
      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ error: 'Asgjë për të përditësuar' });
      }
      const { data, error } = await supabase.auth.admin.updateUserById(admin.user.id, updates);
      if (error) throw error;
      // Keep the admin-email reference in sync so future logins are recognised.
      if (updates.email) {
        await supabase
          .from('site_settings')
          .update({ admin_email: updates.email, updated_at: new Date().toISOString() })
          .eq('id', 1);
      }
      return res.status(200).json({ ok: true, email: data.user?.email || updates.email });
    }
    res.status(405).json({ error: 'Metoda nuk lejohet' });
  } catch (err) {
    console.error('account error:', err);
    res.status(500).json({ error: err.message });
  }
}
