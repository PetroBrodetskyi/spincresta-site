// Vercel supplies the approximate ISO country of the request's public IP.
// Return only the country code, without storing or returning the IP address.
export function GET(request) {
  const raw = request.headers.get('x-vercel-ip-country') || '';
  const country = /^[A-Z]{2}$/.test(raw) && !['XX', 'ZZ'].includes(raw) ? raw : null;
  return Response.json({ country }, {
    headers: {
      'Cache-Control': 'private, no-store',
      'CDN-Cache-Control': 'no-store',
      'Vercel-CDN-Cache-Control': 'no-store',
    },
  });
}
