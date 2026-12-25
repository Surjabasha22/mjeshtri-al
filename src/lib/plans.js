// Ndrysho çmimet këtu. Çmimet janë në Lekë të reja; "të vjetra" = ×10 (si i thotë populli).
export const PLANS = [
  {
    id: 'statik', name: 'Profil statik', monthly: 500, oldLek: '5.000',
    blurb: 'Profili yt në Mjeshtri.al, i pandryshuar gjatë abonimit.',
    items: ['Profil publik me foto, përshkrim dhe kontakt', 'Del në listë dhe në kërkim', 'Të dhënat mbeten siç i regjistron, pa ndryshime'],
  },
  {
    id: 'aktiv', name: 'Profil me ndryshime', monthly: 1000, oldLek: '10.000', featured: true,
    blurb: 'Profil që e përditëson sa herë të duash.',
    items: ['Gjithçka te profili statik', 'Mund të kërkosh ndryshime në profil (foto, përshkrim, kontakt) kur të duash', 'Punimet e reja i shton kur t\'i kesh gati'],
  },
];
export const PERIODS = [
  { months: 1, label: 'Mujore' },
  { months: 3, label: '3 muaj' },
  { months: 6, label: '6 muaj' },
  { months: 12, label: '12 muaj' },
];

export const fmt = (n) => n.toLocaleString('de-DE'); // 1.500
