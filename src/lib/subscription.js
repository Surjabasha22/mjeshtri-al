// Llogaritja e gjendjes së abonimit të një profili (muaji falas nis nga data e regjistrimit).
export const isoDate = (d) => d.toISOString().slice(0, 10);
export function addMonths(dateStr, n) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1 + n, 1));
  const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  t.setUTCDate(Math.min(d, last));
  return isoDate(t);
}
export const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000); // b - a
export const fmtDate = (s) => (s ? s.slice(0, 10).split('-').reverse().join('.') : '—');
// Data dhe ora e regjistrimit sipas orës së Shqipërisë.
export function fmtDateTime(iso) {
  try {
    return new Intl.DateTimeFormat('sq-AL', { timeZone: 'Europe/Tirane', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })
      .format(new Date(iso)).replace(',', '');
  } catch { return fmtDate(iso); }
}

// status: free | paid | expiring | expired | due
export function subStatus(p, today) {
  if (p.paid_until) {
    const left = daysBetween(today, p.paid_until);
    if (left < 0) return { key: 'expired', days: -left, end: p.paid_until };
    return { key: left <= 7 ? 'expiring' : 'paid', days: left, end: p.paid_until };
  }
  const freeEnd = addMonths(String(p.created_at).slice(0, 10), 1);
  const left = daysBetween(today, freeEnd);
  if (left >= 0) return { key: 'free', days: left, end: freeEnd };
  return { key: 'due', days: -left, end: freeEnd };
}

export const STATUS_META = {
  free:     { label: 'Muaj falas', cls: 'bg-sky-100 text-sky-700', order: 3 },
  paid:     { label: 'Paguar', cls: 'bg-emerald-100 text-emerald-700', order: 4 },
  expiring: { label: 'Skadon së shpejti', cls: 'bg-amber-100 text-amber-700', order: 1 },
  expired:  { label: 'Skaduar', cls: 'bg-red-100 text-red-700', order: 0 },
  due:      { label: 'Falasi mbaroi, s\'ka pagesë', cls: 'bg-red-100 text-red-700', order: 0 },
};
export function statusText(s) {
  if (s.key === 'free') return s.days === 0 ? 'Falasi përfundon sot' : `Falasi përfundon pas ${s.days} ditësh (${fmtDate(s.end)})`;
  if (s.key === 'paid' || s.key === 'expiring') return s.days === 0 ? `Skadon sot` : `Paguar deri ${fmtDate(s.end)} (edhe ${s.days} ditë)`;
  if (s.key === 'expired') return `Skadoi më ${fmtDate(s.end)} (${s.days} ditë më parë)`;
  return `Falasi mbaroi më ${fmtDate(s.end)} (${s.days} ditë më parë)`;
}
