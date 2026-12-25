const API = '/api';

async function j(r) {
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'Gabim në server');
  return data;
}

export async function fetchCategories(fresh = false) {
  return j(await fetch(`${API}/categories${fresh ? `?_=${Date.now()}` : ''}`));
}

export async function fetchCities(fresh = false) {
  return j(await fetch(`${API}/cities${fresh ? `?_=${Date.now()}` : ''}`));
}

export async function fetchSettings(fresh = false) {
  return j(await fetch(`${API}/settings${fresh ? `?_=${Date.now()}` : ''}`));
}

export async function fetchStats() {
  return j(await fetch(`${API}/stats`));
}

export async function fetchProfessionals(params = {}) {
  const qs = new URLSearchParams();
  if (params.category) qs.set('category', params.category);
  if (params.city) qs.set('city', params.city);
  if (params.county) qs.set('county', params.county);
  if (params.search) qs.set('search', params.search);
  if (params.limit) qs.set('limit', params.limit);
  if (params.offset) qs.set('offset', params.offset);
  const r = await fetch(`${API}/professionals?${qs.toString()}`);
  return j(r);
}

export async function fetchProfessional(id) {
  return j(await fetch(`${API}/professionals?id=${encodeURIComponent(id)}`));
}

export async function registerProfessional(payload) {
  return j(await fetch(`${API}/professionals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }));
}

// Zvogëlon foton (max 1600px, JPEG) para ngarkimit, që fotot nga telefoni të mos e kalojnë kufirin.
function compressImage(file, maxSide = 1600, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Foto e pavlefshme'))), 'image/jpeg', quality);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Foto e pavlefshme')); };
    img.src = url;
  });
}

export async function uploadPhoto(file, opts = {}) {
  const blob = await compressImage(file, opts.maxSide || 1200, opts.quality || 0.78);
  const base64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
  const data = await j(await fetch(`${API}/upload`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileName: 'photo.jpg', fileBase64: base64, contentType: 'image/jpeg' }),
  }));
  return data.url;
}

// ---- Admin helpers (require the admin session token) ----

export async function checkAdmin(token) {
  if (!token) return false;
  const r = await fetch(`${API}/admin`, { headers: { Authorization: `Bearer ${token}` } });
  return r.ok;
}

export async function adminFetchAll(token, status = 'all') {
  return j(await fetch(`${API}/admin?status=${status}`, {
    headers: { Authorization: `Bearer ${token}` },
  }));
}

export async function adminApprove(token, id, approved) {
  return j(await fetch(`${API}/admin`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ id, approved }),
  }));
}

export async function adminUpdateProfile(token, id, fields) {
  return j(await fetch(`${API}/admin`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ id, fields }),
  }));
}

export async function adminDelete(token, id) {
  return j(await fetch(`${API}/admin`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ id }),
  }));
}

export async function adminAddCity(token, name, county) {
  return j(await fetch(`${API}/cities`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ name, county }),
  }));
}

export async function adminDeleteCity(token, id) {
  return j(await fetch(`${API}/cities`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ id }),
  }));
}

export async function adminUpdateSettings(token, public_phone, public_email, rotation_hours) {
  return j(await fetch(`${API}/settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ public_phone, public_email, rotation_hours }),
  }));
}

export async function adminUpdateAccount(token, payload) {
  return j(await fetch(`${API}/account`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  }));
}


// ---- Njoftime push (admin)
export async function fetchPushKey() {
  return j(await fetch(`${API}/push`));
}
export async function savePushSubscription(token, subscription) {
  return j(await fetch(`${API}/push`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ subscription }),
  }));
}
export async function deletePushSubscription(token, endpoint) {
  return j(await fetch(`${API}/push`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ endpoint }),
  }));
}
export async function sendTestPush(token) {
  return j(await fetch(`${API}/push`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ test: true }),
  }));
}


// ---- Matja e klikimeve te kontaktet
export function trackClick(id, kind) {
  try {
    if (!id) return;
    const key = `trk:${id}:${kind}`;
    const last = Number(localStorage.getItem(key) || 0);
    if (Date.now() - last < 10 * 60 * 1000) return; // i njëjti person nuk numërohet disa herë brenda 10 minutave
    localStorage.setItem(key, String(Date.now()));
    const body = JSON.stringify({ professional_id: id, kind });
    if (navigator.sendBeacon && navigator.sendBeacon(`${API}/track`, new Blob([body], { type: 'application/json' }))) return;
    fetch(`${API}/track`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
  } catch { /* nuk e prish faqen */ }
}

export async function adminStats(token, month) {
  const qs = new URLSearchParams({ stats: '1' });
  if (month) qs.set('month', month);
  return j(await fetch(`${API}/admin?${qs}`, { headers: { Authorization: `Bearer ${token}` } }));
}


// ---- Pëlqime dhe yje
function deviceId() {
  try {
    let d = localStorage.getItem('mj:device');
    if (!d) {
      d = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}-${Math.random().toString(16).slice(2)}`).replace(/[^A-Za-z0-9-]/g, '');
      localStorage.setItem('mj:device', d);
    }
    return d;
  } catch { return 'anon-' + Math.random().toString(16).slice(2).padEnd(16, '0'); }
}

export function myVote(id) {
  try { return JSON.parse(localStorage.getItem(`mj:vote:${id}`) || '{}'); } catch { return {}; }
}

export async function rateProfessional(id, patch) {
  const data = await j(await fetch(`${API}/rate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ professional_id: id, device: deviceId(), ...patch }),
  }));
  try { localStorage.setItem(`mj:vote:${id}`, JSON.stringify({ stars: data.stars, liked: data.liked })); } catch { /* s'është kritike */ }
  return data;
}

export async function adminSubs(token) {
  return j(await fetch(`${API}/admin?subs=1`, { headers: { Authorization: `Bearer ${token}` } }));
}
export async function adminSubUpdate(token, id, sub) {
  return j(await fetch(`${API}/admin`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ id, sub }),
  }));
}
export async function adminPay(token, id, payment) {
  return j(await fetch(`${API}/admin`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ id, payment }),
  }));
}
export async function adminUndoPayment(token, payment_id) {
  return j(await fetch(`${API}/admin`, {
    method: 'DELETE', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ payment_id }),
  }));
}
