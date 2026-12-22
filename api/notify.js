// Njoftim me email (Resend) kur dikush regjistrohet. Nëse çelësat mungojnë, nuk bën asgjë.
// Mjedisi në Netlify: RESEND_API_KEY (e detyrueshme), NOTIFY_EMAIL (opsionale; përndryshe emaili i adminit),
// NOTIFY_FROM (opsionale; përndryshe onboarding@resend.dev, që dërgon vetëm te emaili i llogarisë Resend).
import { sendWebPush } from './webpush.js';
import supabase from './db-client.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function sendEmail(prof, origin) {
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

// Njoftim push te pajisjet e adminit që e kanë aktivizuar (telefon/kompjuter).
export async function pushTo(subs, payload) {
  const pub = process.env.VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv || !subs?.length) return { sent: 0, removed: 0 };
  const vapid = { publicKey: pub, privateKey: priv, subject: process.env.VAPID_SUBJECT || 'mailto:admin@mjeshtri.al' };
  const body = JSON.stringify(payload);
  let sent = 0;
  const dead = [];
  await Promise.all(subs.map(async (s) => {
    try {
      const status = await sendWebPush({ endpoint: s.endpoint, p256dh: s.p256dh, auth: s.auth }, body, vapid);
      if (status >= 200 && status < 300) sent += 1;
      // 404/410: pajisja nuk është më e regjistruar, e heqim.
      else if (status === 404 || status === 410) dead.push(s.id);
      else console.error('push error: status', status);
    } catch (err) {
      console.error('push error:', err?.message || err);
    }
  }));
  if (dead.length) await supabase.from('push_subscriptions').delete().in('id', dead);
  return { sent, removed: dead.length };
}

async function sendPush(prof) {
  try {
    const { data: subs } = await supabase.from('push_subscriptions').select('id, endpoint, p256dh, auth');
    const name = `${prof.first_name} ${prof.last_name}`.trim();
    const job = prof.custom_profession || prof.category_name;
    await pushTo(subs, { title: 'Regjistrim i ri', body: `${name} — ${job}, ${prof.city_name}`, url: '/admin' });
  } catch (err) {
    console.error('push notify error:', err?.message || err);
  }
}

export async function notifyNewRegistration(prof, origin) {
  await Promise.allSettled([sendEmail(prof, origin), sendPush(prof)]);
}
