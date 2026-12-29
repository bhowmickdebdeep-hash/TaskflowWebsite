const BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080').replace(/\/$/, '');

export async function api(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = typeof window !== 'undefined' ? localStorage.getItem('tf_token') : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new Error('Cannot reach the server. If it was idle, wait about a minute and try again.');
  }

  if (res.status === 204) return null;
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }

  if (!res.ok) {
    const isAuthCall = path.startsWith('/api/auth/');
    if (res.status === 401 && !isAuthCall && typeof window !== 'undefined') {
      localStorage.removeItem('tf_token');
      localStorage.removeItem('tf_user');
      window.location.href = '/login';
    }
    let msg = (data && data.message) || `Request failed (${res.status})`;
    if (data && data.errors) msg = Object.values(data.errors).join(', ');
    throw new Error(msg);
  }
  return data;
}
