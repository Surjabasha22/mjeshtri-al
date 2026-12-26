import { useState, useEffect, useCallback } from 'react';
import {
  adminFetchAll, adminApprove, adminDelete, adminAddCity, adminDeleteCity,
  adminUpdateSettings, adminUpdateAccount, fetchCities, fetchSettings,
} from '../lib/api';
import ProfessionalModal from './ProfessionalModal';
import EditProfileModal from './EditProfileModal';
import PushToggle from './PushToggle';
import StatsPanel from './StatsPanel';
import SubscriptionsPanel from './SubscriptionsPanel';
import { fmtDateTime } from '../lib/subscription';
import { professionLabel, initials } from './ProfessionalCard';
import {
  Hammer, LogOut, Users, MapPin, Settings, Lock, Check, X, Trash2, Plus,
  Pencil, BarChart3, Loader2, CheckCircle, Clock, Eye, Save, AlertCircle, Phone, Mail, Building2,
} from 'lucide-react';

const inputCls = 'w-full border border-[#dfe7e4] rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#ff7a1a]/30';

export default function AdminDashboard({ token, onLogout }) {
  const [tab, setTab] = useState('pending');
  const [pros, setPros] = useState([]);
  const [proStatus, setProStatus] = useState('pending');
  const [loadingPros, setLoadingPros] = useState(true);
  const [cities, setCities] = useState([]);
  const [loadingCities, setLoadingCities] = useState(true);
  const [newCity, setNewCity] = useState({ name: '', county: '' });
  const [settings, setSettings] = useState({ public_phone: '', public_email: '', rotation_hours: 6 });
  const [account, setAccount] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [viewPro, setViewPro] = useState(null);
  const [editPro, setEditPro] = useState(null);
  const [statsView, setStatsView] = useState('subs');

  const loadPros = useCallback(async (status) => {
    setLoadingPros(true);
    try { setPros(await adminFetchAll(token, status)); } catch { setPros([]); }
    finally { setLoadingPros(false); }
  }, [token]);

  const loadCities = useCallback(async () => {
    setLoadingCities(true);
    try { setCities(await fetchCities(true)); } catch { setCities([]); }
    finally { setLoadingCities(false); }
  }, []);

  useEffect(() => { loadPros(proStatus); }, [loadPros, proStatus]);
  useEffect(() => { loadCities(); }, [loadCities]);
  useEffect(() => { fetchSettings(true).then(setSettings).catch(() => {}); }, []);

  const flash = (m, e = '') => { setMsg(m); setErr(e); setTimeout(() => { setMsg(''); setErr(''); }, 3500); };

  const onApprove = async (id, approved) => {
    setBusy(true);
    try { await adminApprove(token, id, approved); flash(approved ? 'Profili u miratua.' : 'Profili u heq.'); loadPros(proStatus); } catch (e) { flash('', 'Veprimi dështoi.'); } finally { setBusy(false); }
  };
  const onDelete = async (id) => {
    if (!confirm('Të fshihet ky profil përfundimisht?')) return;
    setBusy(true);
    try { await adminDelete(token, id); flash('Profili u fshi.'); loadPros(proStatus); } catch { flash('', 'Fshirja dështoi.'); } finally { setBusy(false); }
  };
  const onAddCity = async (e) => {
    e.preventDefault();
    if (!newCity.name.trim()) return flash('', 'Shkruaj emrin e qytetit.');
    setBusy(true);
    try { await adminAddCity(token, newCity.name, newCity.county); setNewCity({ name: '', county: '' }); flash('Qyteti u shtua.'); loadCities(); } catch (e) { flash('', e.message || 'Shtimi dështoi.'); } finally { setBusy(false); }
  };
  const onDeleteCity = async (id) => {
    if (!confirm('Të fshihet ky qytet?')) return;
    setBusy(true);
    try { await adminDeleteCity(token, id); flash('Qyteti u fshi.'); loadCities(); } catch { flash('', 'Fshirja dështoi.'); } finally { setBusy(false); }
  };
  const onSaveSettings = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { const s = await adminUpdateSettings(token, settings.public_phone, settings.public_email, settings.rotation_hours); setSettings(s); flash('Cilësimet u ruajtën.'); } catch { flash('', 'Ruajtja dështoi.'); } finally { setBusy(false); }
  };
  const onSaveAccount = async (e) => {
    e.preventDefault();
    if (!account.email.trim() && !account.password.trim()) return flash('', 'Plotëso email ose fjalëkalim.');
    setBusy(true);
    try {
      const payload = {};
      if (account.email.trim()) payload.email = account.email.trim();
      if (account.password.trim()) payload.password = account.password.trim();
      await adminUpdateAccount(token, payload);
      setAccount({ email: '', password: '' });
      flash('Llogaria u përditësua. Kyçu përsëri.');
    } catch (e) { flash('', e.message || 'Përditësimi dështoi.'); } finally { setBusy(false); }
  };

  const tabs = [
    { id: 'pending', label: 'Në pritje', icon: Clock },
    { id: 'approved', label: 'Të miratuar', icon: CheckCircle },
    { id: 'all', label: 'Të gjithë', icon: Users },
    { id: 'stats', label: 'Statistika', icon: BarChart3 },
    { id: 'cities', label: 'Qytetet', icon: MapPin },
    { id: 'settings', label: 'Cilësimet', icon: Settings },
    { id: 'account', label: 'Llogaria', icon: Lock },
  ];

  const isProTab = ['pending', 'approved', 'all'].includes(tab);

  return (
    <div className="min-h-screen bg-[#f5f8f7]">
      <div className="bg-[#0b3b34] text-white">
        <div className="max-w-screen-xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-x-3">
            <div className="w-9 h-9 bg-white/10 rounded-2xl flex items-center justify-center"><Hammer className="w-5 h-5" /></div>
            <div><span className="font-black text-lg">Mjeshtri.al</span><span className="text-white/60 text-sm ml-2 hidden sm:inline">Paneli i administratorit</span></div>
          </div>
          <button onClick={onLogout} className="flex items-center gap-x-2 px-4 py-2 text-sm font-semibold bg-white/10 hover:bg-white/20 rounded-2xl transition-colors"><LogOut className="w-4 h-4" /> Dil</button>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 py-8">
        <PushToggle token={token} />
        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => { setTab(t.id); if (['pending', 'approved', 'all'].includes(t.id)) setProStatus(t.id); }} className={`flex items-center gap-x-2 px-4 py-2 rounded-2xl text-sm font-semibold transition-colors ${tab === t.id ? 'bg-[#0b3b34] text-white' : 'bg-white border border-[#dfe7e4] text-[#17201e] hover:bg-[#eef3f1]'}`}>
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </div>

        {msg && <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-2xl p-3 flex items-center gap-2"><CheckCircle className="w-4 h-4" /> {msg}</div>}
        {err && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-2xl p-3 flex items-center gap-2"><AlertCircle className="w-4 h-4" /> {err}</div>}

        {isProTab && (
          <div>
            {loadingPros ? (
              <div className="flex justify-center py-16"><Loader2 className="w-7 h-7 text-[#687572] animate-spin" /></div>
            ) : pros.length === 0 ? (
              <div className="bg-white border border-[#dfe7e4] rounded-3xl p-12 text-center text-[#687572]">Nuk ka profile në këtë kategori.</div>
            ) : (
              <div className="space-y-3">
                {pros.map((p) => {
                  const lbl = professionLabel(p);
                  const init = initials(p);
                  return (
                    <div key={p.id} className="bg-white border border-[#dfe7e4] rounded-3xl p-4 flex items-center gap-4 flex-wrap">
                      {p.profile_photo_url ? (
                        <img src={p.profile_photo_url} className="w-14 h-14 rounded-2xl object-cover" alt="" />
                      ) : (
                        <div className="w-14 h-14 rounded-2xl bg-[#0b3b34] text-white flex items-center justify-center font-bold">{init}</div>
                      )}
                      <div className="flex-1 min-w-[180px]">
                        <div className="font-bold text-[#17201e] flex items-center gap-2">{p.first_name} {p.last_name}
                          {p.is_demo && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">Demonstrim</span>}
                          {p.approved ? <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">I miratuar</span> : <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Në pritje</span>}
                        </div>
                        <div className="text-sm text-[#ff7a1a] font-semibold">{lbl}</div>
                        <div className="text-xs text-[#687572] mt-0.5">{p.city_name}{p.county ? `, ${p.county}` : ''} • {p.phone}{p.email ? ` • ${p.email}` : ''}</div>
                        <div className="text-xs text-[#687572] mt-0.5">Regjistruar: <b className="text-[#17201e]">{fmtDateTime(p.created_at)}</b></div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setEditPro(p)} className="h-10 px-3 bg-[#ff7a1a] hover:bg-[#df5e00] text-white rounded-2xl text-sm font-semibold flex items-center gap-1" title="Ndrysho"><Pencil className="w-4 h-4" /> Ndrysho</button>
                        <button onClick={() => setViewPro(p)} className="w-10 h-10 border border-[#dfe7e4] rounded-2xl flex items-center justify-center hover:bg-[#f5f8f7] text-[#17201e]" title="Shiko"><Eye className="w-4 h-4" /></button>
                        {p.approved ? (
                          <button onClick={() => onApprove(p.id, false)} disabled={busy} className="h-10 px-3 border border-[#dfe7e4] rounded-2xl text-sm font-semibold hover:bg-[#f5f8f7] text-[#17201e] flex items-center gap-1"><X className="w-4 h-4" /> Hiq</button>
                        ) : (
                          <button onClick={() => onApprove(p.id, true)} disabled={busy} className="h-10 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-sm font-semibold flex items-center gap-1"><Check className="w-4 h-4" /> Mirato</button>
                        )}
                        <button onClick={() => onDelete(p.id)} disabled={busy} className="w-10 h-10 border border-red-200 text-red-600 rounded-2xl flex items-center justify-center hover:bg-red-50" title="Fshi"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'stats' && (
          <>
            <div className="flex gap-2 mb-4">
              {[['subs', 'Regjistrimet dhe abonimet'], ['clicks', 'Klikimet']].map(([id, lb]) => (
                <button key={id} onClick={() => setStatsView(id)} className={`px-4 h-10 rounded-2xl text-sm font-semibold border ${statsView === id ? 'bg-[#ff7a1a] text-white border-[#ff7a1a]' : 'bg-white border-[#dfe7e4] text-[#17201e]'}`}>{lb}</button>
              ))}
            </div>
            {statsView === 'subs' ? <SubscriptionsPanel token={token} /> : <StatsPanel token={token} />}
          </>
        )}
        {tab === 'cities' && (
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              <div className="bg-white border border-[#dfe7e4] rounded-3xl p-6">
                <h3 className="font-bold text-[#17201e] mb-4 flex items-center gap-2"><Plus className="w-4 h-4 text-[#ff7a1a]" /> Shto qytet</h3>
                <form onSubmit={onAddCity} className="space-y-3">
                  <div>
                    <label className="text-sm font-semibold block mb-1 text-[#17201e]">Emri i qytetit</label>
                    <input value={newCity.name} onChange={(e) => setNewCity({ ...newCity, name: e.target.value })} className={inputCls} placeholder="p.sh. Sarandë" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold block mb-1 text-[#17201e]">Qarku</label>
                    <input value={newCity.county} onChange={(e) => setNewCity({ ...newCity, county: e.target.value })} className={inputCls} placeholder="p.sh. Vlorë" />
                  </div>
                  <button type="submit" disabled={busy} className="w-full h-12 bg-[#0b3b34] hover:bg-[#14584d] text-white font-bold rounded-2xl disabled:opacity-60">Shto qytetin</button>
                </form>
              </div>
            </div>
            <div className="md:col-span-2">
              <div className="bg-white border border-[#dfe7e4] rounded-3xl p-6">
                <h3 className="font-bold text-[#17201e] mb-4">Qytetet ({cities.length})</h3>
                {loadingCities ? (
                  <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 text-[#687572] animate-spin" /></div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-2 max-h-[60vh] overflow-y-auto thin-scroll">
                    {cities.map((c) => (
                      <div key={c.id} className="flex items-center justify-between border border-[#dfe7e4] rounded-2xl px-4 py-2.5">
                        <div className="text-sm"><span className="font-semibold text-[#17201e]">{c.name}</span> <span className="text-[#687572]">• {c.county || '—'}</span></div>
                        <button onClick={() => onDeleteCity(c.id)} className="text-red-500 hover:bg-red-50 w-8 h-8 rounded-xl flex items-center justify-center"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <div className="max-w-lg">
            <div className="bg-white border border-[#dfe7e4] rounded-3xl p-6">
              <h3 className="font-bold text-[#17201e] mb-1">Cilësimet e faqes</h3>
              <p className="text-sm text-[#687572] mb-4">Telefoni dhe emaili publik të cilët shfaqen në fund të faqes.</p>
              <form onSubmit={onSaveSettings} className="space-y-4">
                <div>
                  <label className="text-sm font-semibold block mb-1 text-[#17201e]">Telefoni publik</label>
                  <div className="relative"><Phone className="absolute left-3 top-3 w-4 h-4 text-[#82908d]" /><input value={settings.public_phone || ''} onChange={(e) => setSettings({ ...settings, public_phone: e.target.value })} className={inputCls + ' pl-9'} placeholder="p.sh. +355 69 000 0000" /></div>
                </div>
                <div>
                  <label className="text-sm font-semibold block mb-1 text-[#17201e]">Email publik</label>
                  <div className="relative"><Mail className="absolute left-3 top-3 w-4 h-4 text-[#82908d]" /><input value={settings.public_email || ''} onChange={(e) => setSettings({ ...settings, public_email: e.target.value })} className={inputCls + ' pl-9'} placeholder="p.sh. info@mjeshtri.al" /></div>
                </div>
                <div>
                  <label className="text-sm font-semibold block mb-1 text-[#17201e]">Rrotullimi i profileve (në orë)</label>
                  <input type="number" min="1" max="168" value={settings.rotation_hours ?? 6} onChange={(e) => setSettings({ ...settings, rotation_hours: e.target.value })} className={inputCls} />
                  <p className="text-xs text-[#687572] mt-1">Profilet që shfaqen të parat te faqja kryesore ndryshojnë çdo kaq orë, që të gjithë të kenë shfaqje të barabartë. P.sh. 6 = katër herë në ditë.</p>
                </div>
                <button type="submit" disabled={busy} className="w-full h-12 bg-[#0b3b34] hover:bg-[#14584d] text-white font-bold rounded-2xl flex items-center justify-center gap-2 disabled:opacity-60"><Save className="w-4 h-4" /> Ruaj cilësimet</button>
              </form>
            </div>
          </div>
        )}

        {tab === 'account' && (
          <div className="max-w-lg">
            <div className="bg-white border border-[#dfe7e4] rounded-3xl p-6">
              <h3 className="font-bold text-[#17201e] mb-1">Llogaria ime</h3>
              <p className="text-sm text-[#687572] mb-4">Ndrysho emailin ose fjalëkalimin tënd të administratorit.</p>
              <form onSubmit={onSaveAccount} className="space-y-4">
                <div>
                  <label className="text-sm font-semibold block mb-1 text-[#17201e]">Email i ri</label>
                  <div className="relative"><Mail className="absolute left-3 top-3 w-4 h-4 text-[#82908d]" /><input type="email" value={account.email} onChange={(e) => setAccount({ ...account, email: e.target.value })} className={inputCls + ' pl-9'} placeholder="email i ri (opsional)" /></div>
                </div>
                <div>
                  <label className="text-sm font-semibold block mb-1 text-[#17201e]">Fjalëkalim i ri</label>
                  <div className="relative"><Lock className="absolute left-3 top-3 w-4 h-4 text-[#82908d]" /><input type="password" value={account.password} onChange={(e) => setAccount({ ...account, password: e.target.value })} className={inputCls + ' pl-9'} placeholder="fjalëkalim i ri (opsional)" /></div>
                </div>
                <button type="submit" disabled={busy} className="w-full h-12 bg-[#ff7a1a] hover:bg-[#df5e00] text-white font-bold rounded-2xl flex items-center justify-center gap-2 disabled:opacity-60"><Save className="w-4 h-4" /> Përditëso llogarinë</button>
                <p className="text-xs text-[#687572]">Pas ndryshimit të emailit, kyçu përsëri me të dhënat e reja.</p>
              </form>
            </div>
          </div>
        )}
      </div>

      {viewPro && <ProfessionalModal pro={viewPro} onClose={() => setViewPro(null)} noTrack />}
      {editPro && <EditProfileModal pro={editPro} token={token} onClose={() => setEditPro(null)} onSaved={() => { setEditPro(null); flash('Profili u ruajt.'); loadPros(proStatus); }} />}
    </div>
  );
}
