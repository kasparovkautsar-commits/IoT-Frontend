import { NextResponse } from 'next/server';
import { z } from 'zod';

import {
  createSessionToken,
  SESSION_COOKIE,
  SESSION_SECONDS,
  sessionCookieOptions,
  verifyCredentials,
} from '@/lib/server/auth';
import { getDb } from '@/lib/server/db/client';
import { HttpError, readJson, route } from '@/lib/server/http';
import {
  clearFailedLogins,
  isLoginBlocked,
  recordFailedLogin,
} from '@/lib/server/services/login';

const credentialsSchema = z.object({
  username: z.string().min(1).max(100),
  // bcrypt only looks at the first 72 bytes.
  password: z.string().min(1).max(72),
});

export const POST = route(async (request) => {
  const body = credentialsSchema.safeParse(await readJson(request));
  if (!body.success) {
    throw new HttpError(400, 'Username dan password wajib diisi.');
  }

  const db = getDb();
  // Set by Vercel itself; a client-supplied value is overwritten.
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';

  if (await isLoginBlocked(db, ip)) {
    throw new HttpError(
      429,
      'Terlalu banyak percobaan login. Coba lagi dalam 15 menit.',
    );
  }

  const { username, password } = body.data;

  if (!(await verifyCredentials(username, password))) {
    await recordFailedLogin(db, ip);
    throw new HttpError(401, 'Username atau password salah.');
  }

  await clearFailedLogins(db, ip);

  const response = NextResponse.json({ username });
  response.cookies.set(
    SESSION_COOKIE,
    await createSessionToken(username),
    sessionCookieOptions(SESSION_SECONDS),
  );

  return response;
});
