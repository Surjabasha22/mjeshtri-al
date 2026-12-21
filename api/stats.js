import supabase from './db-client.js';
import { corsHeaders, handleOptions } from './admin-auth.js';
import { publicCache } from './cache.js';

export default async function handler(req, res) {
  corsHeaders(res);
  if (handleOptions(req, res)) return;

  try {
    if (req.method === 'GET') {
      const [profRes, cityRes, catRes] = await Promise.all([
        supabase.from('professionals').select('*', { count: 'exact', head: true }).eq('approved', true),
        supabase.from('cities').select('*', { count: 'exact', head: true }),
        supabase.from('categories').select('*', { count: 'exact', head: true }),
      ]);
      publicCache(res, 300, 600);
      return res.status(200).json({
        professionals: profRes.count || 0,
        cities: cityRes.count || 0,
        categories: catRes.count || 0,
      });
    }
    res.status(405).json({ error: 'Metoda nuk lejohet' });
  } catch (err) {
    console.error('stats error:', err);
    res.status(500).json({ error: err.message });
  }
}
