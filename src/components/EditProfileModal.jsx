import { useState, useEffect } from 'react';
import { X, Loader2, Save, AlertCircle } from 'lucide-react';
import { fetchCategories, fetchCities, adminUpdateProfile } from '../lib/api';
import ImageUpload from './ImageUpload';
import { useBackClose } from '../lib/useBackClose';

const inputCls = 'w-full border border-[#dfe7e4] rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#ff7a1a]/30';
const labelCls = 'text-sm font-semibold block mb-1 text-[#17201e]';

// Dritare e adminit për të ndryshuar çdo gjë te një profil (të dhëna, foto, lidhje, miratim).
export default function EditProfileModal({ pro, token, onClose, onSaved }) {
  useBackClose(onClose);
  const [categories, setCategories] = useState([]);
  const [cities, setCities] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [f, setF] = useState({
    first_name: pro.first_name || '', last_name: pro.last_name || '',
    phone: pro.phone || '', email: pro.email || '',
    category_id: pro.category_id ? String(pro.category_id) : '',
    custom_profession: pro.custom_profession || '',
    city_id: pro.city_id ? String(pro.city_id) : '', city_name: pro.city_name || '', county: pro.county || '',
    experience: pro.experience ?? 0, description: pro.description || '',
    facebook_url: pro.facebook_url || '', instagram_url: pro.instagram_url || '', google_maps_url: pro.google_maps_url || '',
    approved: !!pro.approved, is_demo: !!pro.is_demo,
  });
  const [profilePhoto, setProfilePhoto] = useState(pro.profile_photo_url || null);
  const [workPhotos, setWorkPhotos] = useState(Array.isArray(pro.work_photos) ? pro.work_photos : []);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    fetchCategories(true).then(setCategories).catch(() => {});
    fetchCities(true).then(setCities).catch(() => {});
  }, []);

  const cat = categories.find((c) => String(c.id) === String(f.category_id));
  const isOther = (cat ? cat.name : pro.category_name || '').toLowerCase() === 'të tjerë';

  const onCity = (e) => {
    const v = e.target.value;
    const c = cities.find((x) => String(x.id) === v);
    setF((p) => ({ ...p, city_id: v, city_name: c ? c.name : p.city_name, county: c ? c.county : p.county }));
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const fields = {
        first_name: f.first_name, last_name: f.last_name, phone: f.phone, email: f.email,
        custom_profession: isOther ? f.custom_profession : '',
        city_name: f.city_name, county: f.county,
        experience: f.experience, description: f.description,
        facebook_url: f.facebook_url, instagram_url: f.instagram_url, google_maps_url: f.google_maps_url,
        profile_photo_url: profilePhoto, work_photos: workPhotos,
        approved: f.approved, is_demo: f.is_demo,
      };
      if (f.category_id) fields.category_id = f.category_id;
      if (f.city_id) fields.city_id = f.city_id;
      const saved = await adminUpdateProfile(token, pro.id, fields);
      onSaved(saved);
    } catch (err) {
      setError(err.message || 'Ruajtja dështoi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-[400] flex items-start sm:items-center justify-center p-3 overflow-y-auto" onClick={onClose}>
      <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="bg-white max-w-2xl w-full rounded-3xl my-4 relative">
        <div className="flex items-center justify-between p-5 border-b border-[#dfe7e4]">
          <h3 className="font-black text-lg text-[#17201e]">Ndrysho profilin</h3>
          <button type="button" onClick={onClose} aria-label="Mbyll" className="w-9 h-9 rounded-full bg-[#f5f8f7] flex items-center justify-center"><X className="w-4 h-4" /></button>
        </div>

        <div className="p-5 space-y-4">
          {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-2xl p-3 flex items-center gap-2"><AlertCircle className="w-4 h-4 shrink-0" /> {error}</div>}

          <div className="grid grid-cols-2 gap-3">
            <div><label className={labelCls}>Emri</label><input value={f.first_name} onChange={(e) => set('first_name', e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>Mbiemri</label><input value={f.last_name} onChange={(e) => set('last_name', e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>Telefoni</label><input value={f.phone} onChange={(e) => set('phone', e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>Email</label><input value={f.email} onChange={(e) => set('email', e.target.value)} className={inputCls} /></div>
          </div>

          <div>
            <label className={labelCls}>Kategoria</label>
            <select value={f.category_id} onChange={(e) => set('category_id', e.target.value)} className={inputCls}>
              <option value="">{pro.category_name || 'Zgjidh kategorinë'}</option>
              {categories.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
            </select>
          </div>
          {isOther && (
            <div><label className={labelCls}>Profesioni</label><input value={f.custom_profession} onChange={(e) => set('custom_profession', e.target.value)} className={inputCls} /></div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Qyteti</label>
              <select value={f.city_id} onChange={onCity} className={inputCls}>
                <option value="">{f.city_name || 'Zgjidh qytetin'}</option>
                {cities.map((c) => (<option key={c.id} value={c.id}>{c.name}{c.county ? ` (${c.county})` : ''}</option>))}
              </select>
            </div>
            <div><label className={labelCls}>Vite eksperiencë</label><input type="number" min="0" value={f.experience} onChange={(e) => set('experience', e.target.value)} className={inputCls} /></div>
          </div>

          <div><label className={labelCls}>Përshkrimi</label><textarea rows={4} value={f.description} onChange={(e) => set('description', e.target.value)} className={inputCls} /></div>

          <div className="rounded-2xl border border-[#dfe7e4] p-4 space-y-3">
            <div className="text-sm font-semibold text-[#17201e]">Rrjetet sociale (lëri bosh për t'i hequr)</div>
            <input value={f.facebook_url} onChange={(e) => set('facebook_url', e.target.value)} className={inputCls} placeholder="Facebook" autoCapitalize="none" />
            <input value={f.instagram_url} onChange={(e) => set('instagram_url', e.target.value)} className={inputCls} placeholder="Instagram" autoCapitalize="none" />
            <input value={f.google_maps_url} onChange={(e) => set('google_maps_url', e.target.value)} className={inputCls} placeholder="Google Maps" autoCapitalize="none" />
          </div>

          <ImageUpload maxSide={600} quality={0.8} label="Foto e profilit" value={profilePhoto} onChange={setProfilePhoto} />
          <ImageUpload multiple max={6} maxSide={1200} quality={0.78} label="Foto të punimeve" value={workPhotos} onChange={setWorkPhotos} hint="Prek X mbi një foto për ta hequr." />

          <div className="rounded-2xl bg-[#f5f8f7] p-4 space-y-3">
            <label className="flex items-center gap-3 text-sm font-semibold text-[#17201e]"><input type="checkbox" checked={f.approved} onChange={(e) => set('approved', e.target.checked)} className="w-5 h-5 accent-[#0b3b34]" /> I miratuar (shfaqet publikisht)</label>
            <label className="flex items-center gap-3 text-sm font-semibold text-[#17201e]"><input type="checkbox" checked={f.is_demo} onChange={(e) => set('is_demo', e.target.checked)} className="w-5 h-5 accent-[#0b3b34]" /> Profil demonstrues (pa kontakte, nuk shfaqet te Google)</label>
          </div>
        </div>

        <div className="p-5 border-t border-[#dfe7e4] flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 h-12 border border-[#dfe7e4] rounded-2xl font-bold text-[#17201e]">Anulo</button>
          <button type="submit" disabled={saving} className="flex-1 h-12 bg-[#0b3b34] hover:bg-[#14584d] text-white font-bold rounded-2xl flex items-center justify-center gap-2 disabled:opacity-60">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Ruaj ndryshimet
          </button>
        </div>
      </form>
    </div>
  );
}
