import supabase from './db-client.js';
import { corsHeaders, handleOptions } from './admin-auth.js';
import { validateTrack } from './validators.js';

// Numëron klikimet te kontaktet e një profili (telefon, WhatsApp, email, rrjete sociale).
// Nuk ruan asnjë të dhënë personale të vizitorit (pa IP, pa pajisje), vetëm profilin, llojin dhe kohën.
export default async function handler(req, res) {
  corsHeaders(res);
  if (handleOptions(req, res)) return;
  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Metoda nuk lejohet' });
    const t = validateTrack(req.body);
    if (!t) return res.status(400).json({ error: 'Kërkesë e pavlefshme' });

    // Numërohen vetëm profilet e miratuara dhe jo demonstruese.
    const { data: p } = await supabase.from('professionals').select('id')
      .eq('id', t.id).eq('approved', true).eq('is_demo', false).maybeSingle();
    if (!p) return res.status(200).json({ ok: true });

    const { error } = await supabase.from('contact_clicks').insert({ professional_id: t.id, kind: t.kind });
    if (error) throw error;
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('track error:', err);
    return res.status(500).json({ error: 'Gabim në server.' });
  }
}
