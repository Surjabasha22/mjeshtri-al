// Njoftim me email (Resend) kur dikush regjistrohet. Nëse çelësat mungojnë, nuk bën asgjë.
// Mjedisi në Netlify: RESEND_API_KEY (e detyrueshme), NOTIFY_EMAIL (opsionale; përndryshe emaili i adminit),
// NOTIFY_FROM (opsionale; përndryshe onboarding@resend.dev, që dërgon vetëm te emaili i llogarisë Resend).
import supabase from './db-client.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function notifyNewRegistration(prof, origin) {
  try {
    const key = process.env.RESEND_API_KEY;
    if (!key) return;
    let to = process.env.NOTIFY_EMAIL;
    if (!to) {
      const { data } = await supabase.from('site_settings').select('admin_email').eq('id', 1).maybeSingle();
      to = data?.admin_email;
    }
    if (!to) return;
    const from = process.env.NOTIFY_FROM || 'Mjeshtri.al <onboarding@resend.dev>';
    const name = `${prof.first_name} ${prof.last_name}`.trim();
    const job = prof.custom_profession || prof.category_name;
    const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#17201e">
      <h2 style="margin:0 0 8px">Regjistrim i ri te Mjeshtri.al</h2>
      <p style="margin:0 0 4px"><b>${esc(name)}</b> — ${esc(job)}</p>
      <p style="margin:0 0 4px">${esc(prof.city_name)}${prof.county ? ', ' + esc(prof.county) : ''}</p>
      <p style="margin:0 0 16px">Telefoni: ${esc(prof.phone)}</p>
      <p style="margin:0"><a href="${esc(origin)}/admin" style="background:#0b3b34;color:#fff;padding:10px 16px;border-radius:10px;text-decoration:none">Hap panelin dhe miratoje</a></p>
      <p style="margin:16px 0 0;color:#687572;font-size:13px">Profili nuk shfaqet publikisht derisa ta miratosh.</p></div>`;
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 4000);
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to: [to], subject: `Regjistrim i ri: ${name} (${job})`, html }),
        signal: ctrl.signal,
      });
      if (!r.ok) console.error('notify: Resend status', r.status);
    } finally {
      clearTimeout(t);
    }
  } catch (err) {
    console.error('notify error:', err?.message || err);
  }
}
