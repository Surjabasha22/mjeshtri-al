import { useState, useEffect, useCallback } from 'react';
import { fetchCities, fetchCategories, fetchProfessionals } from '../lib/api';
import ProfessionalCard from './ProfessionalCard';
import ProfessionalModal from './ProfessionalModal';
import { Search, X, Loader2, SearchX } from 'lucide-react';

const PAGE = 12;

export default function ProfessionalsDirectory({ externalSearch = '', externalCategory = '', externalCity = '', nonce = 0, resetKey = 0 }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [county, setCounty] = useState('');
  const [city, setCity] = useState('');
  const [cities, setCities] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pros, setPros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    Promise.all([fetchCities(), fetchCategories()]).then(([c, cat]) => {
      setCities(c);
      setCategories(cat);
    }).catch(() => {});
  }, []);

  // Kërkim ose kategori e re nga lart (faqja kryesore).
  useEffect(() => {
    if (nonce === 0) return;
    setSearch(externalSearch);
    setCategory(externalCategory);
    setCounty('');
    setCity(externalCity);
  }, [nonce]);
  // Klikim te logoja: pastro gjithçka.
  useEffect(() => {
    if (resetKey === 0) return;
    setSearch(''); setCategory(''); setCounty(''); setCity('');
  }, [resetKey]);

  const counties = [...new Set(cities.map((c) => c.county).filter(Boolean))].sort();
  const cityOptions = county ? cities.filter((c) => c.county === county) : cities;

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchProfessionals({ search, category, county, city, limit: PAGE });
      const list = Array.isArray(data) ? data : [];
      setHasMore(list.length > PAGE);
      setPros(list.slice(0, PAGE));
    } catch (e) {
      setError('Gabim gjatë ngarkimit të të dhënave.');
      setPros([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, county, city]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const data = await fetchProfessionals({ search, category, county, city, limit: PAGE, offset: pros.length });
      const list = Array.isArray(data) ? data : [];
      setHasMore(list.length > PAGE);
      setPros((prev) => [...prev, ...list.slice(0, PAGE)]);
    } catch (e) {
      setError('Gabim gjatë ngarkimit të të dhënave.');
    } finally {
      setLoadingMore(false);
    }
  };

  const clearFilters = () => { setSearch(''); setCategory(''); setCounty(''); setCity(''); };
  const activeFilters = [search, category, county, city].filter(Boolean).length;

  return (
    <section id="profesionistet" className="py-16 md:py-20 bg-[#f5f8f7] scroll-mt-20">
      <div className="max-w-screen-xl mx-auto px-6">
        <div className="flex items-end justify-between mb-8 flex-wrap gap-4">
          <div>
            <span className="text-xs font-bold tracking-[1.5px] text-[#14584d]">DIREKTORIA</span>
            <h2 className="text-3xl md:text-4xl font-black tracking-tighter mt-1 text-[#17201e]">Profesionistët</h2>
          </div>
          {activeFilters > 0 && (
            <button onClick={clearFilters} className="text-sm font-semibold text-[#ff7a1a] hover:underline flex items-center gap-1">
              <X className="w-4 h-4" /> Pastro filtrat ({activeFilters})
            </button>
          )}
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-3 bg-white border border-[#dfe7e4] p-6 rounded-3xl h-fit lg:sticky lg:top-24">
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold mb-1.5 text-[#17201e]">Kërko</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-[#82908d]" />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} type="text" placeholder="Emër ose aftësi" className="w-full pl-9 pr-4 py-2.5 border border-[#dfe7e4] rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-[#ff7a1a]/30" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5 text-[#17201e]">Kategoria</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border border-[#dfe7e4] rounded-2xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#ff7a1a]/30">
                  <option value="">Të gjitha</option>
                  {categories.map((c) => (<option key={c.id} value={c.name}>{c.name}</option>))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5 text-[#17201e]">Qarku</label>
                <select value={county} onChange={(e) => { setCounty(e.target.value); setCity(''); }} className="w-full border border-[#dfe7e4] rounded-2xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#ff7a1a]/30">
                  <option value="">Të gjitha</option>
                  {counties.map((c) => (<option key={c} value={c}>{c}</option>))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5 text-[#17201e]">Qyteti</label>
                <select value={city} onChange={(e) => setCity(e.target.value)} className="w-full border border-[#dfe7e4] rounded-2xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#ff7a1a]/30">
                  <option value="">Të gjitha</option>
                  {cityOptions.map((c) => (<option key={c.id} value={c.name}>{c.name}</option>))}
                </select>
              </div>
              <button onClick={load} className="w-full h-12 bg-[#0b3b34] hover:bg-[#14584d] text-white font-bold rounded-2xl transition-colors">Apliko filtrat</button>
            </div>
          </div>

          <div className="lg:col-span-9">
            {loading ? (
              <div className="flex justify-center py-20"><Loader2 className="w-7 h-7 text-[#687572] animate-spin" /></div>
            ) : error ? (
              <div className="text-center py-20 text-red-600">{error}</div>
            ) : pros.length === 0 ? (
              <div className="text-center py-20">
                <SearchX className="w-10 h-10 mx-auto text-[#9aa6a3]" />
                <p className="mt-4 font-semibold text-[#17201e]">Nuk u gjet asnjë profesionist</p>
                <p className="text-sm text-[#687572] mt-1">Provo të zgjerosh kriteret e kërkimit ose <a href="/regjistrohu" className="text-[#ff7a1a] font-semibold">regjistrohu</a> si profesionist.</p>
              </div>
            ) : (
              <>
                <div className="text-sm text-[#687572] mb-4">{hasMore ? `Po shfaqen ${pros.length} profesionistët më të rinj` : `${pros.length} profesionist${pros.length === 1 ? '' : 'ë'} të gjetur`}</div>
                <div className="grid sm:grid-cols-2 gap-5">
                  {pros.map((p) => (<ProfessionalCard key={p.id} pro={p} onView={setSelected} />))}
                </div>
                {hasMore && (
                  <div className="text-center mt-8">
                    <button onClick={loadMore} disabled={loadingMore} className="px-8 py-3.5 bg-[#0b3b34] hover:bg-[#14584d] disabled:opacity-60 text-white font-bold rounded-2xl transition-colors">
                      {loadingMore ? 'Duke ngarkuar…' : 'Shfaq më shumë'}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      {selected && <ProfessionalModal pro={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
