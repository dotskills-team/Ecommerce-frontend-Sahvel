import 'server-only';
import { cookies } from 'next/headers';

export const API_URL = process.env.API_URL?.replace(/\/$/, '');
/** Only the server can read this cookie, so a script in the page can never take the login. */
export const SESSION = 'sahvel-session';

export type Me = { id: string; name: string; username: string; role: 'owner' | 'manager' | 'cashier'; permissions: string[] };

/** Who is logged in. `down` means the backend did not answer. */
export async function getMe(): Promise<{ me?: Me; down?: boolean }> {
  const token = (await cookies()).get(SESSION)?.value;
  if (!API_URL) return { down: true };
  if (!token) return {};
  try {
    const res = await fetch(`${API_URL}/auth/me`, { headers: { authorization: `Bearer ${token}` }, cache: 'no-store', signal: AbortSignal.timeout(8000) });
    if (res.ok) return { me: await res.json() };
    return { down: res.status >= 500 };
  } catch {
    return { down: true };
  }
}
