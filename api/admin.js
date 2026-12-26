import supabase from './db-client.js';
import { corsHeaders, handleOptions, requireAdmin } from './admin-auth.js';
import {
  buildProfileUpdate, parseMonth, TRACK_KINDS, PLAN_PRICES, PAY_METHODS, addMonths, todayISO, isDateStr,
} from './validators.js';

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

      // Abonimet: profilet e vërteta, me datën e regjistrimit, planin dhe pagesat.
      if (req.query.subs !== undefined) {
        const { data: rows, error: e1 } = await supabase.from('professionals')
          .select('id, first_name, last_name, phone, category_name, custom_profession, city_name, approved, created_at, sub_plan, paid_until, sub_note')
          .eq('is_demo', false).order('created_at', { ascending: false });
        if (e1) throw e1;
        const { data: pays, error: e2 } = await supabase.from('subscription_payments')
          .select('id, professional_id, plan, months, amount_lek, method, paid_at, period_start, period_end')
          .order('paid_at', { ascending: false }).limit(1000);
        if (e2) throw e2;
        return res.status(200).json({ rows: rows || [], payments: pays || [], today: todayISO(), prices: PLAN_PRICES });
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
      const { id, approved, fields, sub, payment } = req.body || {};
      if (!id) return res.status(400).json({ error: 'ID mungon' });

      // Ndryshim i planit / datës / shënimit të abonimit.
      if (sub && typeof sub === 'object') {
        const u = {};
        if ('plan' in sub) { if (sub.plan !== null && !PLAN_PRICES[sub.plan]) return res.status(400).json({ error: 'Plan i pavlefshëm' }); u.sub_plan = sub.plan; }
        if ('paid_until' in sub) { if (sub.paid_until !== null && !isDateStr(sub.paid_until)) return res.status(400).json({ error: 'Datë e pavlefshme' }); u.paid_until = sub.paid_until; }
        if ('note' in sub) u.sub_note = sub.note ? String(sub.note).slice(0, 300) : null;
        if (!Object.keys(u).length) return res.status(400).json({ error: 'Asgjë për të ndryshuar' });
        const { data, error } = await supabase.from('professionals').update(u).eq('id', id).eq('is_demo', false).select('id, sub_plan, paid_until, sub_note').single();
        if (error) throw error;
        return res.status(200).json(data);
      }

      // Regjistro një pagesë dhe zgjat abonimin.
      if (payment && typeof payment === 'object') {
        const months = Number(payment.months);
        if (!Number.isInteger(months) || months < 1 || months > 24) return res.status(400).json({ error: 'Muaj të pavlefshëm' });
        const method = PAY_METHODS.includes(payment.method) ? payment.method : 'kesh';
        const { data: p } = await supabase.from('professionals').select('id, created_at, sub_plan, paid_until, is_demo').eq('id', id).maybeSingle();
        if (!p || p.is_demo) return res.status(404).json({ error: 'Profili nuk u gjet' });
        const plan = payment.plan || p.sub_plan || 'statik';
        if (!PLAN_PRICES[plan]) return res.status(400).json({ error: 'Plan i pavlefshëm' });
        // Periudha fillon pas muajit falas ose pas datës së paguar, cilado është më e vonë (dhe jo para sot).
        const freeEnd = addMonths(String(p.created_at).slice(0, 10), 1);
        const start = [todayISO(), p.paid_until, freeEnd].filter(Boolean).sort().pop();
        const end = addMonths(start, months);
        const amount = PLAN_PRICES[plan] * months;
        const { error: payErr } = await supabase.from('subscription_payments').insert({
          professional_id: id, plan, months, amount_lek: amount, method, period_start: start, period_end: end,
        });
        if (payErr) throw payErr;
        const { data, error } = await supabase.from('professionals').update({ sub_plan: plan, paid_until: end }).eq('id', id).select('id, sub_plan, paid_until, sub_note').single();
        if (error) throw error;
        return res.status(200).json({ ...data, amount_lek: amount, period_start: start });
      }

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
      const { id, payment_id } = req.body || {};
      if (payment_id) {
        const { data: pay } = await supabase.from('subscription_payments').select('id, professional_id').eq('id', payment_id).maybeSingle();
        if (!pay) return res.status(404).json({ error: 'Pagesa nuk u gjet' });
        const { error: dErr } = await supabase.from('subscription_payments').delete().eq('id', payment_id);
        if (dErr) throw dErr;
        // paid_until = fundi i pagesës më të fundit që mbetet.
        const { data: last } = await supabase.from('subscription_payments').select('period_end')
          .eq('professional_id', pay.professional_id).order('period_end', { ascending: false }).limit(1);
        await supabase.from('professionals').update({ paid_until: last?.[0]?.period_end || null }).eq('id', pay.professional_id);
        return res.status(200).json({ ok: true });
      }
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
