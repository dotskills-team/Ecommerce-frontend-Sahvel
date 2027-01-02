import type { NextRequest } from 'next/server';
import { API_URL } from '@/lib/backend';

/** Passes the customer's order, or the review of one, to the backend, which checks everything and works out the price itself. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ step?: string[] }> }) {
  const step = (await params).step?.join('/') ?? '';
  if (!['', 'quote', 'track', 'review'].includes(step)) return Response.json({ error: { code: 'NOT_FOUND' } }, { status: 404 });
  try {
    const from = request.headers.get('x-forwarded-for');
    const res = await fetch(`${API_URL}${step === 'review' ? '/reviews' : `/orders${step && `/${step}`}`}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(from && { 'x-forwarded-for': from }) },
      body: await request.text(),
      cache: 'no-store',
      signal: AbortSignal.timeout(20_000),
    });
    return new Response(res.body, { status: res.status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  } catch {
    return Response.json({ error: { code: 'API_DOWN' } }, { status: 502 });
  }
}
