import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';
import { API_URL, SESSION } from '@/lib/backend';

/**
 * The dashboard's only way to the backend. The login token stays in a cookie that page scripts cannot read;
 * SameSite=strict keeps other websites from using it.
 */
async function forward(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const down = () => Response.json({ error: { code: 'API_DOWN', message: 'The backend does not answer' } }, { status: 502 });
  if (!API_URL) return down();
  if (!['admin', 'auth'].includes(path[0]) || path.some((p) => p === '..' || p === '.')) {
    return Response.json({ error: { code: 'NOT_FOUND', message: 'Not found' } }, { status: 404 });
  }

  const jar = await cookies();
  const token = jar.get(SESSION)?.value;
  const headers = new Headers();
  for (const name of ['content-type', 'x-forwarded-for']) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  if (token) headers.set('authorization', `Bearer ${token}`);

  let answer: Response;
  try {
    answer = await fetch(`${API_URL}/${path.map(encodeURIComponent).join('/')}${request.nextUrl.search}`, {
      method: request.method,
      headers,
      body: request.method === 'GET' ? undefined : await request.arrayBuffer(),
      cache: 'no-store',
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    return down();
  }

  const address = path.join('/');
  if (address === 'auth/login' && answer.ok) {
    const { token: fresh, expiresAt, staff } = await answer.json();
    jar.set(SESSION, fresh, { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production' && request.nextUrl.hostname !== 'localhost', path: '/', expires: new Date(expiresAt) });
    return Response.json({ staff });
  }
  if (address === 'auth/logout') jar.delete(SESSION);

  const out = new Headers({ 'cache-control': 'no-store' });
  for (const name of ['content-type', 'content-disposition']) {
    const value = answer.headers.get(name);
    if (value) out.set(name, value);
  }
  return new Response(answer.status === 204 ? null : answer.body, { status: answer.status, headers: out });
}

export { forward as GET, forward as PATCH, forward as POST };
