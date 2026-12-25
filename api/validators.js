// Pastron dhe kontrollon lidhjet sociale; kthen null nëse është bosh, ose 'INVALID'.
export function socialUrl(value, kind) {
  let s = String(value ?? '').trim();
  if (!s) return null;
  if (s.length > 300) return 'INVALID';
  if (kind === 'instagram' && /^@?[A-Za-z0-9._]{2,30}$/.test(s)) {
    return `https://www.instagram.com/${s.replace(/^@/, '')}`;
  }
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  let u;
  try { u = new URL(s); } catch { return 'INVALID'; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return 'INVALID';
  const host = u.hostname.toLowerCase().replace(/^(www|m|web|l)\./, '');
  const is = (h) => host === h || host.endsWith(`.${h}`);
  const path = u.pathname.toLowerCase();
  let ok = false;
  if (kind === 'facebook') ok = is('facebook.com') || is('fb.com') || is('fb.me');
  else if (kind === 'instagram') ok = is('instagram.com') || is('instagr.am');
  else if (kind === 'maps') {
    ok = host === 'maps.google.com' || host === 'maps.app.goo.gl' || host === 'g.page' || host === 'share.google'
      || ((host === 'google.com' || host === 'google.al' || host === 'goo.gl') && path.startsWith('/maps'));
  }
  if (!ok) return 'INVALID';
  u.protocol = 'https:';
  return u.toString();
}


const strOf = (v, max) => String(v ?? '').trim().slice(0, max);

// Ndërton përditësimin e një profili nga fushat që dërgon admini. Kthon { error } ose { update }.
// category/city: rreshtat e gjetur në databazë (ose null). existing: profili aktual.
export function buildProfileUpdate({ fields: f, existing, category, city, photoBase }) {
  const u = {};
  const bad = (error) => ({ error });
  const okUrl = (x) => typeof x === 'string' && photoBase && x.startsWith(photoBase);

  if ('first_name' in f) { const v = strOf(f.first_name, 60); if (!v) return bad('Emri nuk mund të jetë bosh'); u.first_name = v; }
  if ('last_name' in f) { const v = strOf(f.last_name, 60); if (!v) return bad('Mbiemri nuk mund të jetë bosh'); u.last_name = v; }

  const isDemo = 'is_demo' in f ? !!f.is_demo : !!existing?.is_demo;
  if ('is_demo' in f) u.is_demo = isDemo;

  if ('phone' in f) {
    const v = strOf(f.phone, 30);
    const digits = v.replace(/\D/g, '');
    if (!v && !isDemo) return bad('Numri i telefonit është i detyrueshëm');
    if (v && (digits.length < 8 || digits.length > 15)) return bad('Numri i telefonit nuk është i vlefshëm');
    u.phone = v;
  }
  if ('email' in f) {
    const v = strOf(f.email, 120);
    if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return bad('Emaili nuk është i vlefshëm');
    u.email = v;
  }

  if ('category_id' in f) {
    if (!category) return bad('Kategori e pavlefshme');
    u.category_id = category.id; u.category_name = category.name;
  }
  const catName = (u.category_name ?? existing?.category_name ?? '').toLowerCase();
  if ('custom_profession' in f || 'category_id' in f) {
    const v = strOf(f.custom_profession, 80);
    if (catName === 'të tjerë') {
      if (!v) return bad('Shkruaj profesionin (kategoria "Të tjerë")');
      u.custom_profession = v;
    } else {
      u.custom_profession = null;
    }
  }

  if ('city_id' in f || 'city_name' in f) {
    if (f.city_id) {
      if (!city) return bad('Qytet i pavlefshëm');
      u.city_id = city.id; u.city_name = city.name; u.county = city.county;
    } else {
      const name = strOf(f.city_name, 80);
      if (!name) return bad('Qyteti është i detyrueshëm');
      u.city_id = null; u.city_name = name; u.county = strOf(f.county, 80);
    }
  }

  if ('description' in f) u.description = strOf(f.description, 1500);
  if ('experience' in f) u.experience = Math.min(Math.max(Number(f.experience) || 0, 0), 70);

  for (const [key, kind, label] of [['facebook_url', 'facebook', 'Facebook'], ['instagram_url', 'instagram', 'Instagram'], ['google_maps_url', 'maps', 'Google Maps']]) {
    if (key in f) {
      const v = socialUrl(f[key], kind);
      if (v === 'INVALID') return bad(`Lidhja e ${label} nuk është e vlefshme`);
      u[key] = v;
    }
  }

  if ('profile_photo_url' in f) u.profile_photo_url = f.profile_photo_url && okUrl(f.profile_photo_url) ? f.profile_photo_url : null;
  if ('work_photos' in f) u.work_photos = (Array.isArray(f.work_photos) ? f.work_photos : []).filter(okUrl).slice(0, 6);
  if ('approved' in f) u.approved = !!f.approved;

  if (!Object.keys(u).length) return bad('Asnjë ndryshim për t\'u ruajtur');
  return { update: u };
}

export const TRACK_KINDS = ['phone', 'whatsapp', 'email', 'facebook', 'instagram', 'maps'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Kontrollon trupin e një klikimi: { professional_id, kind }. Kthon { id, kind } ose null.
export function validateTrack(body) {
  const id = body && body.professional_id;
  const kind = body && body.kind;
  if (typeof id !== 'string' || !UUID.test(id)) return null;
  if (!TRACK_KINDS.includes(kind)) return null;
  return { id, kind };
}

// Muaji "YYYY-MM" (default: muaji aktual në orën e Tiranës).
export function parseMonth(value) {
  if (typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value)) return value;
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Tirane' }).slice(0, 7);
}

// ---- Abonimet ----
// Çmimet mujore në Lekë të reja (duhet të përputhen me src/lib/plans.js).
export const PLAN_PRICES = { statik: 500, aktiv: 1000 };
export const PAY_METHODS = ['kesh', 'banke'];
const isoDate = (d) => d.toISOString().slice(0, 10);
export const todayISO = () => isoDate(new Date());
// Shton muaj kalendarikë te një datë YYYY-MM-DD (31 janar + 1 muaj = 28/29 shkurt).
export function addMonths(dateStr, n) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1 + n, 1));
  const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  t.setUTCDate(Math.min(d, last));
  return isoDate(t);
}
export const isDateStr = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
