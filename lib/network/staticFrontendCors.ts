const FRONTEND = 'https://kids-stars.onrender.com';

export function staticFrontendOrigin(): string | null {
  return process.env.KINGSTARS_STATIC_FRONTEND_ORIGIN === FRONTEND ? FRONTEND : null;
}

function allowedOrigin(request: Request) {
  const origin = request.headers.get('origin');
  return origin && origin === staticFrontendOrigin() ? origin : null;
}

export function corsReply(request: Request, response: Response): Response {
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.append('Vary', 'Origin');
  const origin = allowedOrigin(request);
  if (origin) response.headers.set('Access-Control-Allow-Origin', origin);
  return response;
}

export function corsPreflight(request: Request, methods: readonly string[]): Response {
  const origin = allowedOrigin(request);
  const method = request.headers.get('access-control-request-method')?.toUpperCase();
  const requestedHeaders = (request.headers.get('access-control-request-headers') ?? '')
    .split(',').map(h => h.trim().toLowerCase()).filter(Boolean);
  if (!origin || !method || !methods.includes(method) ||
      requestedHeaders.some(h => h !== 'authorization' && h !== 'content-type')) {
    return new Response(null, { status: 403, headers: { Vary: 'Origin, Access-Control-Request-Method, Access-Control-Request-Headers' } });
  }
  return new Response(null, { status: 204, headers: {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': methods.join(', '),
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '300',
    Vary: 'Origin, Access-Control-Request-Method, Access-Control-Request-Headers',
  } });
}

export function rejectOtherOrigin(request: Request, requireBearer = true): Response | null {
  const origin = request.headers.get('origin');
  if (!origin) return null;
  const serverOrigin = new URL(request.url).origin;
  if (origin === serverOrigin || origin === process.env.RENDER_EXTERNAL_URL) return null;
  if (!allowedOrigin(request)) return corsReply(request, Response.json({ error: 'Forbidden' }, { status: 403 }));
  if (requireBearer && !/^Bearer [^\s]+$/i.test(request.headers.get('authorization') ?? '')) {
    return corsReply(request, Response.json({ error: 'Unauthorized' }, { status: 401 }));
  }
  return null;
}
