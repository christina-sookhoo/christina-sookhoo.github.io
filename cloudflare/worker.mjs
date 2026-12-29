const privateHeaders = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'Vary': 'Authorization',
};

async function equalCredentials(actual, expected) {
  const encode = new TextEncoder();
  const [left, right] = await Promise.all([
    crypto.subtle.digest('SHA-256', encode.encode(actual)),
    crypto.subtle.digest('SHA-256', encode.encode(expected)),
  ]);
  const a = new Uint8Array(left);
  const b = new Uint8Array(right);
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a[i] ^ b[i];
  return difference === 0;
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).protocol !== 'https:') {
      const url = new URL(request.url);
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 308);
    }
    if (!env.SITE_PASSWORD || env.SITE_PASSWORD.length < 16) {
      return new Response('This website is temporarily private.', {
        status: 503,
        headers: privateHeaders,
      });
    }
    const authorization = request.headers.get('Authorization') || '';
    let credentials = '';
    try {
      if (/^Basic /i.test(authorization)) {
        credentials = new TextDecoder('utf-8', { fatal: true }).decode(
          Uint8Array.from(atob(authorization.slice(6)), c => c.charCodeAt(0)),
        );
      }
    } catch { /* Malformed credentials are rejected below. */ }
    if (!await equalCredentials(credentials, `visitor:${env.SITE_PASSWORD}`)) {
      return new Response('Please sign in to view this website.', {
        status: 401,
        headers: {
          ...privateHeaders,
          'WWW-Authenticate': 'Basic realm="Christina Sookhoo", charset="UTF-8"',
        },
      });
    }
    const assetRequest = new Request(request);
    assetRequest.headers.delete('Authorization');
    const asset = await env.ASSETS.fetch(assetRequest);
    const response = new Response(asset.body, asset);
    for (const [key, value] of Object.entries(privateHeaders)) response.headers.set(key, value);
    return response;
  },
};
