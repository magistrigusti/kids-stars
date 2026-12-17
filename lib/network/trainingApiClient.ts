const KNOWN_API = 'https://kids-stars-clerk.onrender.com';
const REMOTE_API = process.env.NEXT_PUBLIC_KINGSTARS_API_ORIGIN === KNOWN_API ? KNOWN_API : null;

type Endpoint = '/api/network/profile' | '/api/network/progress';
type GetToken = () => Promise<string | null>;

export async function trainingApiFetch(
  endpoint: Endpoint,
  getToken: GetToken,
  init: RequestInit = {},
  stillCurrent = () => true,
) {
  const headers = new Headers(init.headers);
  if (REMOTE_API) {
    const token = await getToken();
    if (!token || !stillCurrent() || init.signal?.aborted) throw new Error('No current Clerk session');
    headers.set('Authorization', 'Bearer ' + token);
    return fetch(REMOTE_API + endpoint, { ...init, headers, cache: 'no-store', credentials: 'omit', redirect: 'error' });
  }
  if (!stillCurrent()) throw new Error('Session changed');
  return fetch(endpoint, { ...init, headers, cache: 'no-store' });
}
