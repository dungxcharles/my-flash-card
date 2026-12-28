const KV_KEY = 'flashcard_nhat_viet:state:v2';

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function checkAuth(request, env) {
  const secret = env.SYNC_SECRET;
  if (!secret) return true;
  const provided = request.headers.get('x-sync-secret') || '';
  return provided === secret;
}

export async function onRequestGet({ request, env }) {
  if (!env.FLASHCARD_KV) {
    return jsonResponse(
      { error: 'Database not configured', message: 'Chưa gắn KV binding FLASHCARD_KV trên Cloudflare Pages.' },
      503
    );
  }
  if (!checkAuth(request, env)) {
    return jsonResponse({ error: 'Unauthorized', message: 'Sai mã bảo mật SYNC_SECRET.' }, 401);
  }
  try {
    const raw = await env.FLASHCARD_KV.get(KV_KEY);
    if (!raw) {
      return jsonResponse({ exists: false, data: null }, 200);
    }
    return jsonResponse({ exists: true, data: JSON.parse(raw) }, 200);
  } catch (err) {
    return jsonResponse({ error: 'Internal Server Error', message: err.message }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.FLASHCARD_KV) {
    return jsonResponse(
      { error: 'Database not configured', message: 'Chưa gắn KV binding FLASHCARD_KV trên Cloudflare Pages.' },
      503
    );
  }
  if (!checkAuth(request, env)) {
    return jsonResponse({ error: 'Unauthorized', message: 'Sai mã bảo mật SYNC_SECRET.' }, 401);
  }
  try {
    const body = await request.json();
    if (!body || !Array.isArray(body.groups) || typeof body.progress !== 'object') {
      return jsonResponse({ error: 'Invalid payload' }, 400);
    }
    const payload = {
      version: 2,
      updatedAt: Number(body.updatedAt) || Date.now(),
      groups: body.groups,
      cardGroupOverrides: body.cardGroupOverrides || {},
      progress: body.progress || {},
    };
    await env.FLASHCARD_KV.put(KV_KEY, JSON.stringify(payload));
    return jsonResponse({ ok: true, updatedAt: payload.updatedAt }, 200);
  } catch (err) {
    return jsonResponse({ error: 'Internal Server Error', message: err.message }, 500);
  }
}
