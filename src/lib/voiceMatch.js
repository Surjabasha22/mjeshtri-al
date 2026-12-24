// Kupton një fjali të folur ("më duhet një elektricist në Gjirokastër") dhe e kthen në kategori + qytet.
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ë/g, 'e').replace(/ç/g, 'c').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

// Fjalët (rrënjët) që lidhen me secilën kategori, sipas emrit të saj te databaza.
const SYNONYMS = [
  [/elektric/, ['elektric', 'korrent', 'drita', 'prize', 'siguresa', 'ndricim']],
  [/hidraul/, ['hidraul', 'hidrosanitar', 'tubo', 'tuba', 'ujesjell', 'kanalizim', 'rubinet', 'bojler', 'dush', 'ujit']],
  [/murator/, ['murator', 'ndertim', 'suva', 'tulla', 'betonim', 'rindertim']],
  [/marang/, ['marang', 'dru', 'dyer', 'dollap', 'mobilje druri', 'parket']],
  [/bojaxh/, ['bojaxh', 'boje', 'ngjyr', 'lyerje', 'lyej']],
  [/salda/, ['salda', 'saldim', 'saldoj', 'hekur', 'gardh', 'porte hekuri']],
  [/kondicion|ngroh/, ['kondicion', 'klime', 'klima', 'ngroh', 'kaldaj', 'frigorifer', 'djegur']],
  [/kopsht/, ['kopsht', 'bar', 'bime', 'pemet', 'krasitje', 'lulishte', 'kositje']],
  [/mekanik/, ['mekanik', 'makine', 'automjet', 'servis', 'goma', 'frena', 'motor']],
  [/pastr/, ['pastr', 'pastrues', 'pastroj', 'larje', 'tapet', 'dizinfekt']],
  [/\bit\b|teknolog/, ['kompjuter', 'laptop', 'wifi', 'internet', 'telefon', 'softuer', 'faqe interneti', 'printer', 'teknolog', 'program']],
  [/transport|bartje/, ['transport', 'bartj', 'bart', 'shperngul', 'kamion', 'furgon', 'mallra', 'mobilje', 'ngarkim']],
];

const STOP = new Set(['me', 'duhet', 'duhen', 'nje', 'ne', 'per', 'i', 'e', 'te', 'se', 'dhe', 'ose', 'qe', 'une', 'kerkoj', 'kam', 'nevoje', 'mjeshtër', 'mjeshter', 'mjeshtri', 'profesionist', 'urgjent', 'ju', 'lutem', 'gjej', 'gjeni', 'dua', 'nga', 'me', 'a', 'ka', 'ndonje', 'shume', 'mire', 'afer', 'tek', 'te', 'ketu']);

export function interpretVoice(text, categories = [], cities = []) {
  const t = ` ${norm(text)} `;
  let category = '';
  for (const c of categories) {
    const n = norm(c.name);
    const syn = SYNONYMS.find(([re]) => re.test(n));
    const first = n.split(' ')[0];
    const keys = syn ? syn[1] : (first.length >= 4 && first !== 'te' ? [first] : []);
    if (keys.some((k) => t.includes(` ${k}`) || t.includes(k) && k.length >= 5)) { category = c.name; break; }
  }
  let city = '';
  let cityHit = '';
  for (const c of cities) {
    const n = norm(c.name);
    const stem = n.length > 6 ? n.slice(0, n.length - 2) : n.length > 4 ? n.slice(0, n.length - 1) : n;
    if (t.includes(` ${stem}`)) {
      if (n.length > cityHit.length) { city = c.name; cityHit = n; }
    }
  }
  // Nëse nuk njihet kategoria, përdor fjalën më të gjatë të mbetur si kërkim me tekst.
  let search = '';
  if (!category) {
    const words = norm(text).split(' ').filter((w) => w.length > 3 && !STOP.has(w) && !(cityHit && cityHit.startsWith(w.slice(0, Math.max(4, w.length - 2)))));
    search = words.sort((a, b) => b.length - a.length)[0] || '';
  }
  return { category, city, search };
}
