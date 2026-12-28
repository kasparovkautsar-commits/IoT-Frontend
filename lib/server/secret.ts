import { createHash, timingSafeEqual } from 'node:crypto';

function digest(value: string) {
  return createHash('sha256').update(value).digest();
}

// Fails closed: an unset secret never matches, so a missing env var can't open an endpoint.
export function secretMatches(
  received: string | null,
  expected: string | undefined,
) {
  if (!received || !expected) return false;

  return timingSafeEqual(digest(received), digest(expected));
}
