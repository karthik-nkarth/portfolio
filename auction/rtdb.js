// Lightweight REST + ETag (If-Match) client for Firebase Realtime Database.
// Designed for Vercel serverless functions: avoids WebSocket cold-start latency
// while preserving strict atomic compare-and-swap transactions for concurrent bids.

export function normalizeRtdbValue(val) {
  if (val === undefined) return null;
  return val;
}

export function createRtdbClient({ databaseURL, getAccessToken, fetchImpl = globalThis.fetch }) {
  const baseUrl = String(databaseURL || '').trim().replace(/\/+$/, '');
  if (!baseUrl || typeof getAccessToken !== 'function') return null;

  let cachedToken = null;
  let tokenExpiresAt = 0;

  async function resolveToken() {
    const now = Date.now();
    if (cachedToken && now < tokenExpiresAt - 60000) {
      return cachedToken;
    }
    const tok = await getAccessToken();
    const accessToken = typeof tok === 'string' ? tok : tok?.access_token;
    if (!accessToken) throw new Error('Failed to obtain Firebase RTDB access token');
    const expiresInMs = typeof tok === 'object' && Number(tok?.expires_in) > 0
      ? Number(tok.expires_in) * 1000
      : 45 * 60 * 1000;
    cachedToken = accessToken;
    tokenExpiresAt = now + expiresInMs;
    return cachedToken;
  }

  function buildUrl(path, queryObj = {}) {
    const cleanPath = String(path || '').replace(/^\/+/, '').replace(/\/+$/, '');
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(queryObj)) {
      if (v !== undefined && v !== null) params.set(k, String(v));
    }
    const qs = params.toString();
    return `${baseUrl}/${cleanPath}.json${qs ? `?${qs}` : ''}`;
  }

  async function getWithEtag(path) {
    const token = await resolveToken();
    const res = await fetchImpl(buildUrl(path), {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'X-Firebase-ETag': 'true'
      }
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      const err = new Error(`RTDB GET ${path} failed (${res.status}): ${errText}`);
      err.status = res.status;
      throw err;
    }
    const etag = res.headers.get('ETag') || res.headers.get('etag') || 'null_etag';
    const data = await res.json().catch(() => null);
    return { exists: data !== null, data, etag };
  }

  async function putWithEtag(path, value, ifMatch) {
    const token = await resolveToken();
    const headers = {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    if (ifMatch !== undefined && ifMatch !== null) {
      headers['If-Match'] = String(ifMatch);
    }
    const res = await fetchImpl(buildUrl(path), {
      method: 'PUT',
      headers,
      body: JSON.stringify(value)
    });
    if (res.status === 412) {
      const latestEtag = res.headers.get('ETag') || res.headers.get('etag') || null;
      const latestData = await res.json().catch(() => null);
      return { preconditionFailed: true, latestEtag, latestData };
    }
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      const err = new Error(`RTDB PUT ${path} failed (${res.status}): ${errText}`);
      err.status = res.status;
      throw err;
    }
    const data = await res.json().catch(() => value);
    return { preconditionFailed: false, data };
  }

  async function set(path, value) {
    const token = await resolveToken();
    const res = await fetchImpl(buildUrl(path), {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(value)
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      const err = new Error(`RTDB SET ${path} failed (${res.status}): ${errText}`);
      err.status = res.status;
      throw err;
    }
    return true;
  }

  async function remove(path) {
    const token = await resolveToken();
    const res = await fetchImpl(buildUrl(path), {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok && res.status !== 404) {
      const errText = await res.text().catch(() => '');
      const err = new Error(`RTDB DELETE ${path} failed (${res.status}): ${errText}`);
      err.status = res.status;
      throw err;
    }
    return true;
  }

  async function queryExpiredKeys(folder, nowMs, limit = 20) {
    const token = await resolveToken();
    const params = new URLSearchParams({
      orderBy: '"expiresAt"',
      endAt: String(nowMs),
      limitToFirst: String(limit)
    });
    const cleanPath = String(folder || '').replace(/^\/+/, '').replace(/\/+$/, '');
    const res = await fetchImpl(`${baseUrl}/${cleanPath}.json?${params.toString()}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) return [];
    const obj = await res.json().catch(() => null);
    if (!obj || typeof obj !== 'object') return [];
    return Object.keys(obj);
  }

  return {
    baseUrl,
    getWithEtag,
    putWithEtag,
    set,
    remove,
    queryExpiredKeys
  };
}
