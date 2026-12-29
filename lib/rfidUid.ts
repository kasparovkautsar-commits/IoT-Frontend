// Must stay identical to isCanonicalUid()/MAX_WHITELIST_CARDS in the firmware: a single UID it
// considers invalid makes the device reject the whole list and keep honouring revoked cards.
const CANONICAL_UID = /^(?:[0-9A-F]{8}|[0-9A-F]{14}|[0-9A-F]{20})$/;

export const MAX_ACTIVE_CARDS = 100;
export const UID_FORMAT_MESSAGE =
  'UID harus 8, 14, atau 20 karakter heksadesimal (0-9, A-F).';

/** Accepts "04:a1:b2:c3", "04 A1 B2 C3" and similar; returns null when it isn't a card UID. */
export function normalizeUid(raw: string): string | null {
  const uid = raw.replace(/[\s:-]/g, '').toUpperCase();

  return CANONICAL_UID.test(uid) ? uid : null;
}
