const REDIS_KEY = 'flashcard_nhat_viet:state:v2';

function getRedisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return { url, token };
}

async function redisCommand(url, token, commandArray) {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commandArray),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Upstash Redis HTTP ${res.status}: ${text}`);
  }
  return res.json();
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  const { url, token } = getRedisConfig();
  if (!url || !token) {
    return res.status(503).json({
      error: 'Database not configured',
      message: 'Chưa kết nối Upstash Redis trên Vercel.',
    });
  }

  const secret = process.env.SYNC_SECRET;
  if (secret) {
    const provided = req.headers['x-sync-secret'] || '';
    if (provided !== secret) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Sai mã bảo mật SYNC_SECRET.',
      });
    }
  }

  try {
    if (req.method === 'GET') {
      const data = await redisCommand(url, token, ['GET', REDIS_KEY]);
      if (!data.result) {
        return res.status(200).json({ exists: false, data: null });
      }
      const parsed = typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
      return res.status(200).json({ exists: true, data: parsed });
    }

    if (req.method === 'POST') {
      let body = req.body;
      if (typeof body === 'string') {
        body = JSON.parse(body);
      }
      if (!body || !Array.isArray(body.groups) || typeof body.progress !== 'object') {
        return res.status(400).json({ error: 'Invalid payload' });
      }
      const payload = {
        version: 2,
        updatedAt: Number(body.updatedAt) || Date.now(),
        groups: body.groups,
        cardGroupOverrides: body.cardGroupOverrides || {},
        progress: body.progress || {},
      };
      await redisCommand(url, token, ['SET', REDIS_KEY, JSON.stringify(payload)]);
      return res.status(200).json({ ok: true, updatedAt: payload.updatedAt });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    console.error('Sync API error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: err.message });
  }
};
