import { CloudAuth, CloudProvider } from './types';
import { cloudConfigs, getClientId } from './config';

const STORAGE_KEY = 'pdforge-cloud-auth';

export function getStoredAuth(provider: CloudProvider): CloudAuth | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem(`${STORAGE_KEY}-${provider}`);
    if (!stored) return null;
    const auth: CloudAuth = JSON.parse(stored);
    if (auth.expiresAt < Date.now()) return null;
    return auth;
  } catch {
    return null;
  }
}

export function storeAuth(auth: CloudAuth): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(`${STORAGE_KEY}-${auth.provider}`, JSON.stringify(auth));
}

export function clearAuth(provider: CloudProvider): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(`${STORAGE_KEY}-${provider}`);
}

export function initiateOAuth(provider: CloudProvider): void {
  const config = cloudConfigs.find((c) => c.id === provider);
  if (!config) return;

  const clientId = getClientId(provider);
  if (!clientId) {
    console.warn(
      `No client ID configured for ${provider}. Set NEXT_PUBLIC_${provider.toUpperCase().replace('-', '_')}_CLIENT_ID`
    );
    return;
  }

  const redirectUri = `${window.location.origin}/api/cloud/callback`;
  const state = btoa(JSON.stringify({ provider, nonce: crypto.randomUUID() }));

  sessionStorage.setItem('cloud-oauth-state', state);

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'token',
    scope: config.scopes.join(' '),
    state,
  });

  if (provider === 'google-drive') {
    params.set('response_type', 'code');
    params.set('access_type', 'offline');
    params.set('prompt', 'consent');
  }

  window.location.href = `${config.authUrl}?${params.toString()}`;
}

export function handleOAuthCallback(): CloudAuth | null {
  if (typeof window === 'undefined') return null;

  const hash = window.location.hash.substring(1);
  const params = new URLSearchParams(hash);

  const accessToken = params.get('access_token');
  const state = params.get('state');

  if (!accessToken || !state) return null;

  const storedState = sessionStorage.getItem('cloud-oauth-state');
  if (state !== storedState) return null;

  try {
    const decoded = JSON.parse(atob(state)) as { provider: CloudProvider };
    const expiresIn = parseInt(params.get('expires_in') || '3600', 10);

    const auth: CloudAuth = {
      provider: decoded.provider,
      accessToken,
      expiresAt: Date.now() + expiresIn * 1000,
    };

    storeAuth(auth);
    sessionStorage.removeItem('cloud-oauth-state');
    window.history.replaceState(null, '', window.location.pathname);

    return auth;
  } catch {
    return null;
  }
}
