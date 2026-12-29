import { createHash } from 'node:crypto';

import { compare } from 'bcryptjs';
import { jwtVerify, SignJWT } from 'jose';
import type { NextRequest } from 'next/server';

export const SESSION_COOKIE = 'miota_session';
export const SESSION_SECONDS = 24 * 60 * 60;

const MIN_SECRET_LENGTH = 32;

function readConfig() {
  const username = process.env.AUTH_USERNAME;
  const encodedHash = process.env.AUTH_PASSWORD_HASH_B64;
  const secret = process.env.AUTH_SESSION_SECRET;

  if (!username || !encodedHash || !secret || secret.length < MIN_SECRET_LENGTH) {
    throw new Error(
      'AUTH_USERNAME, AUTH_PASSWORD_HASH_B64, dan AUTH_SESSION_SECRET (minimal 32 karakter) wajib diisi.',
    );
  }

  return {
    username,
    // Base64 because bcrypt hashes contain "$", which .env files expand.
    passwordHash: Buffer.from(encodedHash, 'base64').toString('utf8'),
    key: new TextEncoder().encode(secret),
  };
}

// Embedded in the token so changing the password signs everyone out.
function credentialVersion(passwordHash: string) {
  return createHash('sha256').update(passwordHash).digest('hex').slice(0, 16);
}

export async function verifyCredentials(username: string, password: string) {
  const config = readConfig();
  // Always run the comparison so a wrong username takes as long as a wrong password.
  const passwordMatches = await compare(password, config.passwordHash);

  return passwordMatches && username === config.username;
}

export async function createSessionToken(username: string) {
  const { key, passwordHash } = readConfig();

  return new SignJWT({ v: credentialVersion(passwordHash) })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(username)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(key);
}

export async function readSession(
  request: NextRequest,
): Promise<{ username: string } | null> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const { key, passwordHash } = readConfig();

  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] });

    if (!payload.sub || payload.v !== credentialVersion(passwordHash)) {
      return null;
    }

    return { username: payload.sub };
  } catch {
    return null;
  }
}

export function sessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
  };
}
