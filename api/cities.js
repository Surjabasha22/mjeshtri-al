import supabase from './db-client.js';
import { publicCache } from './cache.js';
import { corsHeaders, handleOptions, requireAdmin } from './admin-auth.js';

export default async function handler(req, res) {
  corsHeaders(res);
  if (handleOptions(req, res)) return;

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('cities')
        .select('*')
        .order('name', { ascending: true });
      if (error) throw error;
      publicCache(res, 300, 600);
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const admin = await requireAdmin(req);
      if (!admin.ok) return res.status(admin.status).json({ error: admin.error });
      const { name, county } = req.body || {};
      if (!name || !name.trim()) return res.status(400).json({ error: 'Emri i qytetit mungon' });
      const { data, error } = await supabase
        .from('cities')
        .insert({ name: name.trim(), county: (county || '').trim() })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'DELETE') {
      const admin = await requireAdmin(req);
      if (!admin.ok) return res.status(admin.status).json({ error: admin.error });
      const { id } = req.body || {};
      if (!id) return res.status(400).json({ error: 'ID mungon' });
      const { error } = await supabase.from('cities').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Metoda nuk lejohet' });
  } catch (err) {
    console.error('cities error:', err);
    res.status(500).json({ error: err.message });
  }
}
