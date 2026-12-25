import supabase from './db-client.js';
import { corsHeaders, handleOptions } from './admin-auth.js';
import { tooMany } from './ratelimit.js';

const MAX_BYTES = 4 * 1024 * 1024; // 4MB (Netlify pranon ~6MB për kërkesë)

// Njohim llojin nga bajtet e para të skedarit, jo nga ç'thotë klienti.
function detectImage(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { type: 'image/jpeg', ext: 'jpg' };
  if (buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { type: 'image/png', ext: 'png' };
  if (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') return { type: 'image/webp', ext: 'webp' };
  return null;
}

export default async function handler(req, res) {
  corsHeaders(res);
  if (handleOptions(req, res)) return;

  try {
    if (req.method === 'POST') {
      // Deri në 30 foto në orë për rrjet (profili lejon 7, ndaj mbetet shumë vend edhe për rrjete të përbashkëta).
      if (await tooMany(req, 'upload', 30, 3600)) return res.status(429).json({ error: 'Shumë ngarkime nga ky rrjet. Provo pas pak.' });
      const { fileBase64 } = req.body || {};
      if (!fileBase64 || typeof fileBase64 !== 'string') {
        return res.status(400).json({ error: 'Mungon skedari' });
      }
      if (fileBase64.length > MAX_BYTES * 1.4) {
        return res.status(413).json({ error: 'Fotoja është shumë e madhe (max 4MB).' });
      }
      const buffer = Buffer.from(fileBase64, 'base64');
      if (buffer.length > MAX_BYTES) {
        return res.status(413).json({ error: 'Fotoja është shumë e madhe (max 4MB).' });
      }
      const img = detectImage(buffer);
      if (!img) {
        return res.status(400).json({ error: 'Lejohen vetëm foto JPG, PNG ose WEBP.' });
      }
      const safeName = `photo_${Date.now()}_${Math.random().toString(36).slice(2, 10)}.${img.ext}`;
      const { error } = await supabase.storage
        .from('mjeshtri')
        .upload(safeName, buffer, { contentType: img.type, upsert: false });
      if (error) throw error;
      const { data: urlData } = supabase.storage.from('mjeshtri').getPublicUrl(safeName);
      return res.status(200).json({ url: urlData.publicUrl });
    }
    res.status(405).json({ error: 'Metoda nuk lejohet' });
  } catch (err) {
    console.error('upload error:', err);
    res.status(500).json({ error: 'Ngarkimi dështoi.' });
  }
}
