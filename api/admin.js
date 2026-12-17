import supabase from './db-client.js';
import { corsHeaders, handleOptions, requireAdmin } from './admin-auth.js';

export default async function handler(req, res) {
  corsHeaders(res);
  if (handleOptions(req, res)) return;

  try {
    if (req.method === 'GET') {
      const admin = await requireAdmin(req);
      if (!admin.ok) return res.status(admin.status).json({ error: admin.error });
      const { status } = req.query;
      let q = supabase.from('professionals').select('*').order('created_at', { ascending: false });
      if (status === 'pending') q = q.eq('approved', false);
      if (status === 'approved') q = q.eq('approved', true);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'PUT') {
      const admin = await requireAdmin(req);
      if (!admin.ok) return res.status(admin.status).json({ error: admin.error });
      const { id, approved } = req.body || {};
      if (!id) return res.status(400).json({ error: 'ID mungon' });
      const { data, error } = await supabase
        .from('professionals')
        .update({ approved: !!approved })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const admin = await requireAdmin(req);
      if (!admin.ok) return res.status(admin.status).json({ error: admin.error });
      const { id } = req.body || {};
      if (!id) return res.status(400).json({ error: 'ID mungon' });
      const { error } = await supabase.from('professionals').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Metoda nuk lejohet' });
  } catch (err) {
    console.error('admin error:', err);
    res.status(500).json({ error: err.message });
  }
}
