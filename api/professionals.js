import supabase from './db-client.js';
import { corsHeaders, handleOptions } from './admin-auth.js';
import { publicCache } from './cache.js';
import { socialUrl } from './validators.js';
import { notifyNewRegistration } from './notify.js';
import { siteUrl } from './site.js';
import { tooMany } from './ratelimit.js';

const COLS = 'id, first_name, last_name, phone, email, category_name, custom_profession, city_name, county, description, experience, profile_photo_url, work_photos, facebook_url, instagram_url, google_maps_url, is_demo, created_at';

// Shton yjet mesatarë, numrin e votave dhe pëlqimet. Nëse tabela nuk ekziston ende, faqja vazhdon pa to.
async function withRatings(rows) {
  try {
    const ids = rows.map((r) => r.id);
    if (!ids.length) return rows;
    const { data, error } = await supabase.rpc('rating_stats', { p_ids: ids });
    if (error) return rows;
    const m = new Map((data || []).map((s) => [s.professional_id, s]));
    return rows.map((r) => {
      const s = m.get(r.id);
      return { ...r, rating_avg: s?.avg_stars != null ? Number(s.avg_stars) : null, rating_count: Number(s?.n_stars || 0), likes: Number(s?.n_likes || 0) };
    });
  } catch { return rows; }
}

// Sa orë zgjat një "radhë" e profileve (merret nga cilësimet e adminit, e ruajtur 60 sekonda).
let rotCache = { v: 6, t: 0 };
async function getRotationHours() {
  if (Date.now() - rotCache.t < 60000) return rotCache.v;
  const { data } = await supabase.from('site_settings').select('rotation_hours').eq('id', 1).maybeSingle();
  rotCache = { v: Math.min(Math.max(Number(data?.rotation_hours) || 6, 1), 168), t: Date.now() };
  return rotCache.v;
}
// Hash i shpejtë 32-bit (FNV-1a + përzierje); mjafton për renditje të rrotulluar dhe kërkon pak CPU.
const rank = (id, seed) => {
  let h = (2166136261 ^ seed) >>> 0;
  for (let i = 0; i < id.length; i += 1) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return h >>> 0;
};

export default async function handler(req, res) {
  corsHeaders(res);
  if (handleOptions(req, res)) return;

  try {
    if (req.method === 'GET') {
      const { category, city, county, search, id } = req.query;
      if (id) {
        if (!/^[0-9a-f-]{36}$/i.test(String(id))) return res.status(404).json({ error: 'Profili nuk u gjet' });
        const { data: one, error: oneErr } = await supabase
          .from('professionals')
          .select(COLS)
          .eq('id', id).eq('approved', true).maybeSingle();
        if (oneErr) throw oneErr;
        if (!one) return res.status(404).json({ error: 'Profili nuk u gjet' });
        publicCache(res, 60, 120);
        return res.status(200).json((await withRatings([one]))[0]);
      }
      // 1) Marrim vetëm ID-të e profileve që përputhen me filtrat.
      let q = supabase
        .from('professionals')
        .select('id, created_at')
        .eq('approved', true);

      if (category) {
        q = q.ilike('category_name', category);
      }
      if (city) {
        q = q.ilike('city_name', city);
      }
      if (county) {
        q = q.ilike('county', county);
      }
      if (search) {
        // Heq karakteret që kanë kuptim në sintaksën e filtrit PostgREST.
        const term = String(search).replace(/[^\p{L}\p{N}\s'-]/gu, ' ').trim().slice(0, 60);
        if (!term) return res.status(200).json([]);
        q = q.or(
          `first_name.ilike.%${term}%,last_name.ilike.%${term}%,custom_profession.ilike.%${term}%,category_name.ilike.%${term}%,city_name.ilike.%${term}%,county.ilike.%${term}%,description.ilike.%${term}%`
        );
      }

      const pageSize = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 48);
      const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);

      const { data: rows, error: listErr } = await q.order('created_at', { ascending: false }).limit(5000);
      if (listErr) throw listErr;
      let ordered = (rows || []).map((r) => r.id);

      // 2) Pa kërkim me tekst: radhitja rrotullohet çdo X orë, që të gjithë profilet të shfaqen herë pas here.
      //    Brenda së njëjtës periudhë radhitja është e qëndrueshme (faqet "Shfaq më shumë" nuk ngatërrohen).
      if (!search) {
        const hours = await getRotationHours();
        const seed = Math.floor(Date.now() / (hours * 3600 * 1000));
        ordered = ordered
          .map((id) => [rank(id, seed), id])
          .sort((x, y) => x[0] - y[0])
          .map((x) => x[1]);
      }

      // 3) Marrim të dhënat e plota vetëm për faqen e kërkuar (një më shumë, që klienti të dijë nëse ka edhe).
      const pageIds = ordered.slice(offset, offset + pageSize + 1);
      if (!pageIds.length) return res.status(200).json([]);
      const { data: full, error } = await supabase.from('professionals').select(COLS).in('id', pageIds);
      if (error) throw error;
      const byId = new Map((full || []).map((r) => [r.id, r]));
      if (!search) publicCache(res, 60, 120); // kërkimet me tekst nuk ruhen
      return res.status(200).json(await withRatings(pageIds.map((i) => byId.get(i)).filter(Boolean)));
    }

    if (req.method === 'POST') {
      const b = req.body || {};
      // Deri në 5 regjistrime në orë për rrjet, dhe 15 në ditë.
      if (await tooMany(req, 'register', 5, 3600) || await tooMany(req, 'register-day', 15, 86400)) {
        return res.status(429).json({ error: 'Shumë regjistrime nga ky rrjet. Provo përsëri më vonë.' });
      }
      if (b.consent !== true) {
        return res.status(400).json({ error: 'Duhet të pranosh që të dhënat e tua të shfaqen publikisht.' });
      }
      if (!b.first_name || !b.last_name || !b.phone) {
        return res.status(400).json({ error: 'Plotëso fushat e detyrueshme' });
      }
      if (!b.category_name && !b.category_id) {
        return res.status(400).json({ error: 'Zgjidh kategorinë' });
      }

      const str = (v, max) => String(v ?? '').trim().slice(0, max);

      // Kategoria merret nga databaza (jo nga klienti).
      let categoryId = null;
      let categoryName = str(b.category_name, 80);
      if (b.category_id) {
        const { data: cat } = await supabase
          .from('categories').select('id, name').eq('id', b.category_id).maybeSingle();
        if (!cat) return res.status(400).json({ error: 'Kategori e pavlefshme' });
        categoryId = cat.id;
        categoryName = cat.name;
      }

      // Qyteti: nga lista, ose emër i ri (ruhet si tekst; admini mund ta shtojë në listë).
      let cityId = null;
      let cityName = '';
      let county = '';
      if (b.city_id) {
        const { data: city } = await supabase
          .from('cities').select('id, name, county').eq('id', b.city_id).maybeSingle();
        if (!city) return res.status(400).json({ error: 'Qytet i pavlefshëm' });
        cityId = city.id; cityName = city.name; county = city.county;
      } else if (b.new_city_name && String(b.new_city_name).trim()) {
        cityName = str(b.new_city_name, 80);
        county = str(b.new_city_county, 80);
      }

      if (!cityName) {
        return res.status(400).json({ error: 'Zgjidh ose shto qytetin' });
      }
      const phoneDigits = String(b.phone).replace(/\D/g, '');
      if (phoneDigits.length < 8 || phoneDigits.length > 15) {
        return res.status(400).json({ error: 'Numri i telefonit nuk është i vlefshëm' });
      }
      const email = str(b.email, 120);
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: 'Emaili nuk është i vlefshëm' });
      }

      const fb = socialUrl(b.facebook_url, 'facebook');
      const ig = socialUrl(b.instagram_url, 'instagram');
      const gm = socialUrl(b.google_maps_url, 'maps');
      if (fb === 'INVALID') return res.status(400).json({ error: 'Lidhja e Facebook nuk është e vlefshme (përdor lidhjen e faqes ose profilit tënd).' });
      if (ig === 'INVALID') return res.status(400).json({ error: 'Lidhja e Instagram nuk është e vlefshme (shkruaj @emriyt ose lidhjen e profilit).' });
      if (gm === 'INVALID') return res.status(400).json({ error: 'Lidhja e Google Maps nuk është e vlefshme (kopjo lidhjen nga Google Maps).' });

      // Lejo vetëm foto të ngarkuara te bucket-i ynë.
      const okBase = `${(process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '')}/storage/v1/object/public/mjeshtri/`;
      const okUrl = (u) => typeof u === 'string' && u.startsWith(okBase);
      const profilePhoto = okUrl(b.profile_photo_url) ? b.profile_photo_url : null;
      const workPhotos = (Array.isArray(b.work_photos) ? b.work_photos : []).filter(okUrl).slice(0, 6);

      const isOther = (categoryName || '').toLowerCase() === 'të tjerë';
      if (isOther && !b.custom_profession) {
        return res.status(400).json({ error: 'Shkruani profesionin tuaj' });
      }

      const prof = {
        first_name: str(b.first_name, 60),
        last_name: str(b.last_name, 60),
        phone: str(b.phone, 30),
        email,
        category_id: categoryId,
        category_name: categoryName,
        custom_profession: isOther ? str(b.custom_profession, 80) : null,
        city_id: cityId,
        city_name: cityName,
        county,
        description: str(b.description, 1500),
        experience: Math.min(Math.max(Number(b.experience) || 0, 0), 70),
        profile_photo_url: profilePhoto,
        work_photos: workPhotos,
        facebook_url: fb,
        instagram_url: ig,
        google_maps_url: gm,
        consented_at: new Date().toISOString(),
        approved: false,
      };

      const { data, error } = await supabase
        .from('professionals')
        .insert(prof)
        .select()
        .single();
      if (error) throw error;
      await notifyNewRegistration(prof, siteUrl());
      return res.status(201).json({ ok: true, id: data.id });
    }

    res.status(405).json({ error: 'Metoda nuk lejohet' });
  } catch (err) {
    console.error('professionals error:', err);
    res.status(500).json({ error: 'Gabim në server. Provo përsëri.' });
  }
}
