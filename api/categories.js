import supabase from './db-client.js';
import { corsHeaders, handleOptions } from './admin-auth.js';
import { publicCache } from './cache.js';

export default async function handler(req, res) {
  corsHeaders(res);
  if (handleOptions(req, res)) return;

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true });
      if (error) throw error;
      publicCache(res, 300, 600);
      return res.status(200).json(data);
    }
    res.status(405).json({ error: 'Metoda nuk lejohet' });
  } catch (err) {
    console.error('categories error:', err);
    res.status(500).json({ error: err.message });
  }
}
