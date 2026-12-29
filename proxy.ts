import { NextResponse, type NextRequest } from 'next/server';

import { readSession } from '@/lib/server/auth';

// Convenience redirects only. The data itself is protected in every route handler, see
// protectedRoute() in lib/server/http.ts.
export async function proxy(request: NextRequest) {
  const isLoginPage = request.nextUrl.pathname === '/login';
  const session = await readSession(request);

  if (!session && !isLoginPage) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (session && isLoginPage) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Pages only: skips the API, Next.js internals and files with an extension.
  matcher: ['/((?!api|_next/static|_next/image|.*\\..*).*)'],
};
