import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  if (error) {
    return NextResponse.redirect(
      new URL(`/?cloud_error=${encodeURIComponent(error)}`, request.url)
    );
  }

  if (code && state) {
    try {
      const decoded = JSON.parse(atob(state));
      const provider = decoded.provider;

      const tokenConfigs: Record<string, { tokenUrl: string; clientId: string; clientSecret: string }> = {
        'google-drive': {
          tokenUrl: 'https://oauth2.googleapis.com/token',
          clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '',
          clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
        },
      };

      const config = tokenConfigs[provider];
      if (config && config.clientSecret) {
        const response = await fetch(config.tokenUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            code,
            client_id: config.clientId,
            client_secret: config.clientSecret,
            redirect_uri: `${request.nextUrl.origin}/api/cloud/callback`,
            grant_type: 'authorization_code',
          }),
        });

        const tokens = await response.json();

        if (tokens.access_token) {
          const hash = new URLSearchParams({
            access_token: tokens.access_token,
            expires_in: String(tokens.expires_in || 3600),
            state,
          }).toString();

          return NextResponse.redirect(
            new URL(`/?cloud_auth=true#${hash}`, request.url)
          );
        }
      }
    } catch (err) {
      console.error('OAuth callback error:', err);
    }
  }

  return NextResponse.redirect(new URL('/', request.url));
}
