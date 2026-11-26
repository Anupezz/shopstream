// api.js — all network access lives here.
const BASE_URL = 'https://fakestoreapi.com';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export class ApiError extends Error {
  constructor(message, status = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** fetch with timeout + retry (exponential backoff) using async/await */
async function request(path, { timeout = 8000, retries = 2 } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const res = await fetch(`${BASE_URL}${path}`, { signal: controller.signal });
      if (!res.ok) throw new ApiError(`Server responded with ${res.status}`, res.status);
      return await res.json();
    } catch (err) {
      lastError =
        err.name === 'AbortError'
          ? new ApiError('The request timed out.')
          : err instanceof ApiError
            ? err
            : new ApiError('Network error — check your connection.');
      // don't retry client errors (4xx)
      if (lastError.status && lastError.status < 500) break;
      if (attempt < retries) await sleep(400 * 2 ** attempt);
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError;
}

function readCache(key) {
  try {
    const raw = JSON.parse(localStorage.getItem(key));
    return raw && typeof raw.time === 'number' ? raw : null;
  } catch {
    return null;
  }
}

function writeCache(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify({ time: Date.now(), data }));
  } catch {
    /* storage full or blocked — ignore */
  }
}

/** Cached GET: fresh cache -> network -> stale cache fallback -> throw */
async function cachedGet(path) {
  const key = `api:${path}`;
  const cached = readCache(key);
  if (cached && Date.now() - cached.time < CACHE_TTL_MS) return { data: cached.data, stale: false };
  try {
    const data = await request(path);
    writeCache(key, data);
    return { data, stale: false };
  } catch (err) {
    if (cached) return { data: cached.data, stale: true }; // offline fallback
    throw err;
  }
}

export const fetchProducts = () => cachedGet('/products');
export const fetchCategories = () => cachedGet('/products/categories');
