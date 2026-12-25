import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error('Mungojnë VITE_SUPABASE_URL ose VITE_SUPABASE_ANON_KEY te variablat e mjedisit (Cloudflare Pages).');
}

// Vlerat bosh e pengojnë rrëzimin e gjithë faqes; vetëm hyrja e adminit nuk do të punojë.
const supabase = createClient(url || 'https://placeholder.supabase.co', key || 'placeholder-key');

export default supabase;
