import { useState } from 'react';
import { Star, Heart } from 'lucide-react';
import { rateProfessional, myVote } from '../lib/api';

// Përmbledhje e vogël për kartën: ★ 4.5 (12) · ♥ 3
export function RatingSummary({ pro }) {
  const n = pro.rating_count || 0;
  const likes = pro.likes || 0;
  if (!n && !likes) return null;
  return (
    <div className="mt-1 flex items-center gap-3 text-xs text-[#687572]">
      {n > 0 && (
        <span className="inline-flex items-center gap-1 font-semibold text-[#17201e]">
          <Star className="w-3.5 h-3.5 fill-[#ffb400] text-[#ffb400]" /> {Number(pro.rating_avg).toFixed(1)} <span className="font-normal text-[#687572]">({n})</span>
        </span>
      )}
      {likes > 0 && <span className="inline-flex items-center gap-1"><Heart className="w-3.5 h-3.5 fill-[#e5484d] text-[#e5484d]" /> {likes}</span>}
    </div>
  );
}

// Kutia e vlerësimit (modal dhe faqja e profilit): yje 1-5 dhe zemër.
export default function RatingBox({ pro }) {
  const initial = myVote(pro.id);
  const [stars, setStars] = useState(initial.stars || 0);
  const [liked, setLiked] = useState(!!initial.liked);
  const [stats, setStats] = useState({ avg: pro.rating_avg, n: pro.rating_count || 0, likes: pro.likes || 0 });
  const [hover, setHover] = useState(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  if (pro.is_demo) return null;

  const send = async (patch, rollback) => {
    if (busy) return;
    setBusy(true); setMsg('');
    try {
      const d = await rateProfessional(pro.id, patch);
      setStats({ avg: d.rating_avg, n: d.rating_count, likes: d.likes });
      setStars(d.stars || 0); setLiked(!!d.liked);
      setMsg(patch.stars ? 'Faleminderit për vlerësimin!' : '');
    } catch (e) {
      rollback();
      setMsg(e.message || 'Nuk u ruajt. Provo përsëri.');
    } finally { setBusy(false); }
  };

  const shown = hover || stars;
  return (
    <div className="mb-5 rounded-2xl bg-[#f5f8f7] p-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <div className="font-semibold text-[#17201e] text-sm">Vlerëso këtë mjeshtër</div>
          <div className="flex items-center mt-1" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Vlerësimi nga 1 deri në 5 yje">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n} type="button" role="radio" aria-checked={stars === n} aria-label={`${n} yje`}
                onMouseEnter={() => setHover(n)} onFocus={() => setHover(n)} onBlur={() => setHover(0)}
                onClick={() => { const prev = stars; setStars(n); send({ stars: n }, () => setStars(prev)); }}
                className="p-1 -m-0.5"
              >
                <Star className={`w-7 h-7 transition-colors ${n <= shown ? 'fill-[#ffb400] text-[#ffb400]' : 'text-[#c3cdca]'}`} />
              </button>
            ))}
          </div>
        </div>
        <button
          type="button" aria-pressed={liked}
          onClick={() => { const prev = liked; setLiked(!prev); send({ liked: !prev }, () => setLiked(prev)); }}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border font-semibold text-sm transition-colors ${liked ? 'bg-[#fff0f0] border-[#f5c2c4] text-[#c2272d]' : 'bg-white border-[#dfe7e4] text-[#17201e] hover:border-[#e5484d]'}`}
        >
          <Heart className={`w-5 h-5 ${liked ? 'fill-[#e5484d] text-[#e5484d]' : ''}`} /> {liked ? 'Të pëlqen' : 'Pëlqe'}
        </button>
      </div>
      <div className="mt-2 text-xs text-[#687572]">
        {stats.n > 0 ? `${Number(stats.avg).toFixed(1)} nga 5 · ${stats.n} vlerësim${stats.n === 1 ? '' : 'e'}` : 'Ende pa vlerësime'}
        {stats.likes > 0 ? ` · ${stats.likes} pëlqime` : ''}
      </div>
      {msg && <div className="mt-1 text-xs font-semibold text-[#14584d]" role="status">{msg}</div>}
    </div>
  );
}
