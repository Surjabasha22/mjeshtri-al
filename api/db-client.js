import { createClient } from '@supabase/supabase-js';
import { triggerRestore } from './db-wake.js';

// Klienti krijohet vetëm kur përdoret për herë të parë (në Cloudflare variablat e mjedisit
// nuk janë gati në ngarkimin e modulit, vetëm gjatë kërkesës).
let client = null;
function get() {
  if (!client) {
    client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: { persistSession: false, autoRefreshToken: false },
        global: {
          fetch: async (url, options) => {
            const res = await fetch(url, options);
            if (!res.ok && res.status >= 500) triggerRestore();
            return res;
          },
        },
      }
    );
  }
  return client;
}

const supabase = new Proxy({}, {
  get(_, prop) {
    const c = get();
    const v = c[prop];
    return typeof v === 'function' ? v.bind(c) : v;
  },
});

export default supabase;
