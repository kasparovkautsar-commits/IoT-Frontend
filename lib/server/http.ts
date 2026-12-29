import { NextResponse, type NextRequest } from 'next/server';

import { readSession } from './auth';

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

const DEVICE_ID = /^[A-Za-z0-9_-]{1,64}$/;

export function problem(status: number, title: string) {
  return NextResponse.json({ title, status }, { status });
}

export function assertDeviceId(deviceId: string) {
  if (!DEVICE_ID.test(deviceId)) {
    throw new HttpError(400, 'deviceId tidak valid.');
  }
}

export function parseLimit(
  request: NextRequest,
  fallback: number,
  maximum: number,
) {
  const value = Number.parseInt(
    request.nextUrl.searchParams.get('limit') ?? '',
    10,
  );

  return value > 0 ? Math.min(value, maximum) : fallback;
}

export function parseDateParam(request: NextRequest, name: string) {
  const raw = request.nextUrl.searchParams.get(name);
  if (!raw) return null;

  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) {
    throw new HttpError(400, `Parameter ${name} tidak valid.`);
  }

  return date;
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new HttpError(400, 'Body harus berupa JSON.');
  }
}

// Browsers always send Origin on cross-site writes, so a mismatch is a forged request.
export function assertSameOrigin(request: NextRequest) {
  if (request.method === 'GET' || request.method === 'HEAD') return;

  const origin = request.headers.get('origin');
  if (!origin) return;

  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');

  if (!URL.canParse(origin) || new URL(origin).host !== host) {
    throw new HttpError(403, 'Origin tidak diizinkan.');
  }
}

type Handler<Params> = (
  request: NextRequest,
  params: Params,
) => Promise<Response>;

export function route<Params = Record<string, never>>(handler: Handler<Params>) {
  return async (
    request: NextRequest,
    context: { params: Promise<Params> },
  ): Promise<Response> => {
    try {
      assertSameOrigin(request);
      return await handler(request, await context.params);
    } catch (error) {
      if (error instanceof HttpError) {
        return problem(error.status, error.message);
      }

      console.error(`${request.method} ${request.nextUrl.pathname}`, error);
      return problem(500, 'Terjadi kesalahan di server.');
    }
  };
}

// proxy.ts only redirects pages; this is what actually protects the data.
export function protectedRoute<Params = Record<string, never>>(
  handler: Handler<Params>,
) {
  return route<Params>(async (request, params) => {
    if (!(await readSession(request))) {
      throw new HttpError(401, 'Sesi tidak valid atau sudah berakhir.');
    }

    return handler(request, params);
  });
}
