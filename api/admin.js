import supabase from './db-client.js';
import { corsHeaders, handleOptions, requireAdmin } from './admin-auth.js';
import { buildProfileUpdate, parseMonth, TRACK_KINDS } from './validators.js';

export default async function handler(req, res) {
  corsHeaders(res);
  if (handleOptions(req, res)) return;

  try {
    if (req.method === 'GET') {
      const admin = await requireAdmin(req);
      if (!admin.ok) return res.status(admin.status).json({ error: admin.error });
      // Statistika mujore e klikimeve te kontaktet.
      if (req.query.stats !== undefined) {
        const month = parseMonth(req.query.month);
        const { data: agg, error: aggErr } = await supabase.rpc('contact_stats', { p_month: `${month}-01` });
        if (aggErr) throw aggErr;
        const ids = [...new Set((agg || []).map((r) => r.professional_id))];
        let people = [];
        if (ids.length) {
          const { data: pp, error: ppErr } = await supabase.from('professionals')
            .select('id, first_name, last_name, phone, category_name, custom_profession, city_name').in('id', ids);
          if (ppErr) throw ppErr;
          people = pp || [];
        }
        const totals = Object.fromEntries(TRACK_KINDS.map((k) => [k, 0]));
        const byId = new Map(people.map((p) => [p.id, { ...p, counts: Object.fromEntries(TRACK_KINDS.map((k) => [k, 0])), total: 0 }]));
        for (const r of agg || []) {
          const row = byId.get(r.professional_id);
          if (!row) continue;
          const n = Number(r.n) || 0;
          row.counts[r.kind] = n; row.total += n; totals[r.kind] += n;
        }
        const rows = [...byId.values()].sort((a, b) => b.total - a.total);
        return res.status(200).json({ month, totals, total: rows.reduce((a, r) => a + r.total, 0), rows });
      }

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
      const { id, approved, fields } = req.body || {};
      if (!id) return res.status(400).json({ error: 'ID mungon' });

      // Ndryshim i plotë i profilit nga paneli.
      if (fields && typeof fields === 'object') {
        const { data: existing } = await supabase.from('professionals').select('id, is_demo, category_name').eq('id', id).maybeSingle();
        if (!existing) return res.status(404).json({ error: 'Profili nuk u gjet' });
        const category = fields.category_id
          ? (await supabase.from('categories').select('id, name').eq('id', fields.category_id).maybeSingle()).data
          : null;
        const city = fields.city_id
          ? (await supabase.from('cities').select('id, name, county').eq('id', fields.city_id).maybeSingle()).data
          : null;
        const photoBase = `${(process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '')}/storage/v1/object/public/mjeshtri/`;
        const built = buildProfileUpdate({ fields, existing, category, city, photoBase });
        if (built.error) return res.status(400).json({ error: built.error });
        const { data: saved, error: saveErr } = await supabase
          .from('professionals').update(built.update).eq('id', id).select().single();
        if (saveErr) throw saveErr;
        return res.status(200).json(saved);
      }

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
