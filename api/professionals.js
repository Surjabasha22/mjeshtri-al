import supabase from './db-client.js';
import { corsHeaders, handleOptions } from './admin-auth.js';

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
          .select('id, first_name, last_name, phone, email, category_name, custom_profession, city_name, county, description, experience, profile_photo_url, work_photos, created_at')
          .eq('id', id).eq('approved', true).maybeSingle();
        if (oneErr) throw oneErr;
        if (!one) return res.status(404).json({ error: 'Profili nuk u gjet' });
        return res.status(200).json(one);
      }
      let q = supabase
        .from('professionals')
        .select('id, first_name, last_name, phone, email, category_name, custom_profession, city_name, county, description, experience, profile_photo_url, work_photos, created_at')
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
      // Kërkojmë një më shumë se madhësia e faqes, që klienti të dijë nëse ka edhe.
      q = q.order('created_at', { ascending: false }).range(offset, offset + pageSize);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const b = req.body || {};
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
        approved: false,
      };

      const { data, error } = await supabase
        .from('professionals')
        .insert(prof)
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json({ ok: true, id: data.id });
    }

    res.status(405).json({ error: 'Metoda nuk lejohet' });
  } catch (err) {
    console.error('professionals error:', err);
    res.status(500).json({ error: 'Gabim në server. Provo përsëri.' });
  }
}
