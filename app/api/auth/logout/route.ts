import { NextResponse } from 'next/server';

import { SESSION_COOKIE, sessionCookieOptions } from '@/lib/server/auth';
import { route } from '@/lib/server/http';

export const POST = route(async () => {
  const response = new NextResponse(null, { status: 204 });
  response.cookies.set(SESSION_COOKIE, '', sessionCookieOptions(0));

  return response;
});
