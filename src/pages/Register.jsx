import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchCategories, fetchCities, registerProfessional } from '../lib/api';
import ImageUpload from '../components/ImageUpload';
import { ArrowLeft, CheckCircle, Loader2, AlertCircle, UserPlus } from 'lucide-react';

const inputCls = 'w-full border border-[#dfe7e4] rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#ff7a1a]/30';

export default function Register() {
  const [categories, setCategories] = useState([]);
  const [cities, setCities] = useState([]);
  const [form, setForm] = useState({
    first_name: '', last_name: '', phone: '', email: '',
    category_id: '', category_name: '', custom_profession: '',
    city_id: '', city_name: '', county: '',
    new_city: false, new_city_name: '', new_city_county: '',
    experience: '', description: '',
  });
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [workPhotos, setWorkPhotos] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loadingOpts, setLoadingOpts] = useState(true);

  useEffect(() => {
    Promise.all([fetchCategories(), fetchCities()])
      .then(([c, ci]) => { setCategories(c); setCities(ci); })
      .catch(() => {})
      .finally(() => setLoadingOpts(false));
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const onCategoryChange = (e) => {
    const id = e.target.value;
    const cat = categories.find((c) => String(c.id) === id);
    set('category_id', id);
    set('category_name', cat ? cat.name : '');
    set('custom_profession', '');
  };

  const onCityChange = (e) => {
    const v = e.target.value;
    if (v === '__new__') {
      set('new_city', true);
      set('city_id', ''); set('city_name', ''); set('county', '');
    } else {
      const city = cities.find((c) => String(c.id) === v);
      set('new_city', false);
      set('city_id', v);
      set('city_name', city ? city.name : '');
      set('county', city ? city.county : '');
      set('new_city_name', ''); set('new_city_county', '');
    }
  };

  const isOther = (form.category_name || '').toLowerCase() === 'të tjerë';

  const validate = () => {
    if (!form.first_name.trim()) return 'Plotëso emrin.';
    if (!form.last_name.trim()) return 'Plotëso mbiemrin.';
    if (!form.phone.trim()) return 'Plotëso telefonin.';
    if (!form.category_name) return 'Zgjidh kategorinë.';
    if (isOther && !form.custom_profession.trim()) return 'Shkruani profesionin tuaj.';
    if (!form.new_city && !form.city_name) return 'Zgjidh qytetin.';
    if (form.new_city && !form.new_city_name.trim()) return 'Shkruani emrin e qytetit.';
    if (!form.description.trim()) return 'Shkruani një përshkrim.';
    return '';
  };

  const reset = () => {
    setForm({ first_name: '', last_name: '', phone: '', email: '', category_id: '', category_name: '', custom_profession: '', city_id: '', city_name: '', county: '', new_city: false, new_city_name: '', new_city_county: '', experience: '', description: '', facebook_url: '', instagram_url: '', google_maps_url: '' });
    setProfilePhoto(null);
    setWorkPhotos([]);
    setError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    let v = validate();
    if (!v && !consent) v = 'Duhet të pranosh që të dhënat e tua të shfaqen publikisht për të vazhduar.';
    if (v) { setError(v); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    setSubmitting(true);
    setError('');
    try {
      await registerProfessional({
        first_name: form.first_name, last_name: form.last_name, phone: form.phone, email: form.email,
        category_id: form.category_id || null, category_name: form.category_name,
        custom_profession: isOther ? form.custom_profession : '',
        city_id: form.city_id || null, city_name: form.city_name, county: form.county,
        new_city_name: form.new_city ? form.new_city_name : '', new_city_county: form.new_city ? form.new_city_county : '',
        experience: form.experience, description: form.description,
        facebook_url: form.facebook_url, instagram_url: form.instagram_url, google_maps_url: form.google_maps_url,
        profile_photo_url: profilePhoto, work_photos: workPhotos,
        consent: true,
      });
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Regjistrimi dështoi. Provo përsëri.');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-6 py-20 bg-[#fbfdfc]">
        <div className="max-w-md text-center">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-5"><CheckCircle className="w-8 h-8 text-emerald-600" /></div>
          <h1 className="text-3xl font-black tracking-tighter text-[#17201e]">Regjistrimi u dërgua!</h1>
          <p className="mt-3 text-[#687572]">Faleminderit. Profili yt do të shqyrtohet dhe mirëohet nga administratori para se të publikohet në platformë.</p>
          <div className="mt-6 flex gap-3 justify-center flex-wrap">
            <button onClick={() => { reset(); setSuccess(false); }} className="px-6 h-12 border border-[#dfe7e4] font-bold rounded-2xl hover:bg-[#f5f8f7] text-[#17201e]">Regjistro tjetër</button>
            <Link to="/" className="px-6 h-12 bg-[#0b3b34] text-white font-bold rounded-2xl flex items-center hover:bg-[#14584d]">Kthehu në faqe</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#fbfdfc] py-12 md:py-16">
      <div className="max-w-2xl mx-auto px-6">
        <Link to="/" className="inline-flex items-center gap-1 text-sm font-semibold text-[#687572] hover:text-[#0b3b34] mb-4"><ArrowLeft className="w-4 h-4" /> Kthehu</Link>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-11 h-11 bg-[#fff1e6] text-[#ff7a1a] rounded-2xl flex items-center justify-center"><UserPlus className="w-6 h-6" /></div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tighter text-[#17201e]">Regjistrohu si profesionist</h1>
        </div>
        <p className="text-[#687572] mb-8">Plotëso të dhënat. Pas verifikimit nga administratori, profili yt do të publikohet.</p>

        {error && <div className="mb-6 bg-red-50 border border-red-200 text-red-700 text-sm rounded-2xl p-3 flex items-center gap-2"><AlertCircle className="w-4 h-4" /> {error}</div>}

        <form onSubmit={submit} className="bg-white border border-[#dfe7e4] rounded-3xl p-6 md:p-8 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold block mb-1 text-[#17201e]">Emri *</label>
              <input value={form.first_name} onChange={(e) => set('first_name', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="text-sm font-semibold block mb-1 text-[#17201e]">Mbiemri *</label>
              <input value={form.last_name} onChange={(e) => set('last_name', e.target.value)} className={inputCls} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold block mb-1 text-[#17201e]">Telefoni *</label>
              <input value={form.phone} onChange={(e) => set('phone', e.target.value)} className={inputCls} placeholder="+355 ..." />
            </div>
            <div>
              <label className="text-sm font-semibold block mb-1 text-[#17201e]">Email</label>
              <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} className={inputCls} />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold block mb-1 text-[#17201e]">Kategoria *</label>
            <select value={form.category_id} onChange={onCategoryChange} className={inputCls} disabled={loadingOpts}>
              <option value="">Zgjidh kategorinë</option>
              {categories.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
            </select>
          </div>

          {isOther && (
            <div>
              <label className="text-sm font-semibold block mb-1 text-[#17201e]">Profesioni yt *</label>
              <input value={form.custom_profession} onChange={(e) => set('custom_profession', e.target.value)} className={inputCls} placeholder="p.sh. IT, Fotograf, Kukull, Etj." />
              <p className="text-xs text-[#687572] mt-1">Shkruaj profesionin tënd në mënyrë të lirë.</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold block mb-1 text-[#17201e]">Qyteti *</label>
              <select value={form.new_city ? '__new__' : form.city_id} onChange={onCityChange} className={inputCls} disabled={loadingOpts}>
                <option value="">Zgjidh qytetin</option>
                {cities.map((c) => (<option key={c.id} value={c.id}>{c.name}{c.county ? ` (${c.county})` : ''}</option>))}
                <option value="__new__">+ Shto qytet të ri</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold block mb-1 text-[#17201e]">Vite eksperiencë</label>
              <input type="number" min="0" value={form.experience} onChange={(e) => set('experience', e.target.value)} className={inputCls} placeholder="0" />
            </div>
          </div>

          {form.new_city && (
            <div className="grid grid-cols-2 gap-4 bg-[#fff8f2] border border-[#ffe0c2] rounded-2xl p-4">
              <div>
                <label className="text-sm font-semibold block mb-1 text-[#17201e]">Emri i qytetit *</label>
                <input value={form.new_city_name} onChange={(e) => set('new_city_name', e.target.value)} className={inputCls} placeholder="p.sh. Sarandë" />
              </div>
              <div>
                <label className="text-sm font-semibold block mb-1 text-[#17201e]">Qarku</label>
                <input value={form.new_city_county} onChange={(e) => set('new_city_county', e.target.value)} className={inputCls} placeholder="p.sh. Vlorë" />
              </div>
            </div>
          )}

          <div>
            <label className="text-sm font-semibold block mb-1 text-[#17201e]">Përshkrimi profesional *</label>
            <textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={4} className={inputCls} placeholder="Përshkruani shërbimet që ofroni, eksperiencën, etj." />
          </div>

          <div className="rounded-2xl border border-[#dfe7e4] p-4 space-y-3">
            <div>
              <div className="text-sm font-semibold text-[#17201e]">Rrjetet sociale dhe Google Maps (opsionale)</div>
              <p className="text-xs text-[#687572]">Plotëso vetëm ato që ke. Do të shfaqen te profili yt vetëm lidhjet që vendos.</p>
            </div>
            <input value={form.facebook_url} onChange={(e) => set('facebook_url', e.target.value)} className={inputCls} placeholder="Lidhja e Facebook, p.sh. facebook.com/emri-yt" inputMode="url" autoCapitalize="none" />
            <input value={form.instagram_url} onChange={(e) => set('instagram_url', e.target.value)} className={inputCls} placeholder="Instagram, p.sh. @emriyt ose lidhja" autoCapitalize="none" />
            <input value={form.google_maps_url} onChange={(e) => set('google_maps_url', e.target.value)} className={inputCls} placeholder="Lidhja e profilit tënd në Google Maps" inputMode="url" autoCapitalize="none" />
          </div>

          <ImageUpload maxSide={600} quality={0.8} label="Foto e profilit" value={profilePhoto} onChange={setProfilePhoto} hint="Një foto e qartë e juaj ose e logos suaj." />

          <ImageUpload multiple max={6} maxSide={1200} quality={0.78} label="Foto të punimeve" value={workPhotos} onChange={setWorkPhotos} hint="Shtoni deri në 6 foto të punimeve tuaja për të tërhequr klientë." />

          <label className="flex items-start gap-3 text-sm text-[#17201e] bg-[#f5f8f7] rounded-2xl p-4 cursor-pointer">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="w-5 h-5 mt-0.5 shrink-0 accent-[#0b3b34]" />
            <span>Pranoj që emri, telefoni dhe të dhënat e tjera që plotësoj të shfaqen <b>publikisht</b> te Mjeshtri.al dhe që klientët mund të më kontaktojnë. Mund të kërkoj heqjen e profilit në çdo kohë. Lexova <a href="/privatesia" target="_blank" rel="noopener noreferrer" className="underline font-semibold text-[#0b3b34]">Politikën e privatësisë</a> dhe <a href="/kushtet" target="_blank" rel="noopener noreferrer" className="underline font-semibold text-[#0b3b34]">Kushtet e përdorimit</a>.</span>
          </label>

          <button type="submit" disabled={submitting} className="w-full h-14 bg-[#ff7a1a] hover:bg-[#df5e00] text-white font-bold rounded-2xl flex items-center justify-center gap-2 disabled:opacity-60 transition-colors">
            {submitting ? <><Loader2 className="w-5 h-5 animate-spin" /> Duke dërguar...</> : 'Dërgo regjistrimin'}
          </button>
        </form>
      </div>
    </div>
  );
}
