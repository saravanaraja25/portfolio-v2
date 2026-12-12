import { NextResponse, type NextRequest } from 'next/server';

// Guards the CMS (/keystatic) and its API (/api/keystatic).
//
// - Dev (`npm run dev`): open, so you can edit locally.
// - Production without GitHub storage: blocked. Local mode would let anyone
//   write files on the server.
// - Production with GitHub storage: needs a password first (KEYSTATIC_BASIC_AUTH
//   = "user:password"), then GitHub sign-in. Only accounts with write access to
//   the repo can save.

const isProd = process.env.NODE_ENV === 'production';
const githubMode = Boolean(process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO);

// GitHub sends the sign-in redirect here without our password header.
const OAUTH_CALLBACK = '/api/keystatic/github/oauth/callback';

function unauthorized() {
  return new NextResponse('Authentication required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Keystatic", charset="UTF-8"' },
  });
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function proxy(req: NextRequest) {
  if (!isProd) return NextResponse.next();

  if (!githubMode) return new NextResponse('Not found', { status: 404 });

  if (req.nextUrl.pathname === OAUTH_CALLBACK) return NextResponse.next();

  const expected = process.env.KEYSTATIC_BASIC_AUTH;
  if (!expected) return new NextResponse('Not found', { status: 404 }); // fail closed

  const header = req.headers.get('authorization') ?? '';
  const [scheme, encoded] = header.split(' ');
  if (scheme !== 'Basic' || !encoded) return unauthorized();
  let given = '';
  try {
    given = atob(encoded);
  } catch {
    return unauthorized();
  }
  return safeEqual(given, expected) ? NextResponse.next() : unauthorized();
}

export const config = {
  matcher: ['/keystatic', '/keystatic/:path*', '/api/keystatic/:path*'],
};
