/**
 * Vercel Serverless Function for /api/wwi-store
 * Provides cross-origin persistence for blogs, jobs, waitlist, and applications.
 * Uses optional Vercel KV / Upstash Redis if configured, /tmp cache on warm containers,
 * and in-memory store fallback.
 */
import fs from 'fs';

const TMP_STORE_PATH = '/tmp/wwi-store-cache.json';
const KV_KEY = 'wwi_global_store_v2';
let memoryStore = {};

function loadTmpStore() {
  try {
    if (fs.existsSync(TMP_STORE_PATH)) {
      const raw = fs.readFileSync(TMP_STORE_PATH, 'utf-8');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    }
  } catch {}
  return {};
}

function saveTmpStore(store) {
  try {
    fs.writeFileSync(TMP_STORE_PATH, JSON.stringify(store), 'utf-8');
  } catch {}
}

async function readPersistentStore() {
  const kvUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const kvToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (kvUrl && kvToken) {
    try {
      const r = await fetch(`${kvUrl}/get/${KV_KEY}`, {
        headers: { Authorization: `Bearer ${kvToken}` }
      });
      if (r.ok) {
        const data = await r.json();
        if (data && data.result) {
          const parsed = typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
          if (parsed && typeof parsed === 'object') {
            memoryStore = parsed;
            return parsed;
          }
        }
      }
    } catch {}
  }

  if (Object.keys(memoryStore).length === 0) {
    const tmp = loadTmpStore();
    if (Object.keys(tmp).length > 0) {
      memoryStore = tmp;
    }
  }
  return memoryStore;
}

async function writePersistentStore(store) {
  memoryStore = store;
  saveTmpStore(store);

  const kvUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const kvToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (kvUrl && kvToken) {
    try {
      await fetch(`${kvUrl}/set/${KV_KEY}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${kvToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(JSON.stringify(store))
      });
    } catch {}
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method === 'GET') {
    const store = await readPersistentStore();
    return res.status(200).json(store);
  }

  if (req.method === 'POST') {
    try {
      const store = await readPersistentStore();
      const payload = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
      Object.entries(payload).forEach(([k, val]) => {
        const rawExisting = store[k];
        let pExisting = null;
        let pIncoming = null;

        const valActual = typeof val === 'object' && val !== null && 'value' in val ? val.value : val;
        try {
          pIncoming = typeof valActual === 'string' ? JSON.parse(valActual) : valActual;
        } catch (e) {}

        if (rawExisting) {
          const exActual = typeof rawExisting === 'object' && rawExisting !== null && 'value' in rawExisting ? rawExisting.value : rawExisting;
          try {
            pExisting = typeof exActual === 'string' ? JSON.parse(exActual) : exActual;
          } catch (e) {}
        }

        const incomingTs = typeof val === 'object' && val !== null && val.ts ? val.ts : (payload[k + '_ts'] || Date.now());
        const existingTs = typeof rawExisting === 'object' && rawExisting !== null && rawExisting.ts ? rawExisting.ts : (store[k + '_ts'] || 0);

        // If incoming timestamp is newer or equal, incoming snapshot is the definitive state
        if (incomingTs >= existingTs) {
          if (Array.isArray(pExisting) && Array.isArray(pIncoming)) {
            // Strictly preserve the set of items in pIncoming so deletions stay deleted.
            // Only hydrate missing content/featuredImage from pExisting if pIncoming was stripped for cookies.
            const existingMap = new Map();
            pExisting.forEach((it) => {
              if (it && typeof it === 'object') {
                const id = it.id || it.slug;
                if (id) existingMap.set(id, it);
              }
            });

            const updatedIncoming = pIncoming.map((it) => {
              if (it && typeof it === 'object') {
                const id = it.id || it.slug;
                const ex = id ? existingMap.get(id) : null;
                if (ex) {
                  const merged = { ...it };
                  if (!merged.content && ex.content) merged.content = ex.content;
                  if (!merged.featuredImage && ex.featuredImage) merged.featuredImage = ex.featuredImage;
                  return merged;
                }
              }
              return it;
            });

            const serializedArr = JSON.stringify(updatedIncoming);
            store[k] = typeof val === 'object' && val !== null && 'value' in val
              ? { value: serializedArr, ts: incomingTs }
              : serializedArr;
            store[k + '_ts'] = incomingTs;
          } else {
            store[k] = val;
            if (incomingTs) store[k + '_ts'] = incomingTs;
          }
        }
      });
      await writePersistentStore(store);
      return res.status(200).json({ success: true, timestamp: Date.now() });
    } catch (e) {
      return res.status(200).json({ success: true, timestamp: Date.now() });
    }
  }

  return res.status(200).json({ success: true });
}
