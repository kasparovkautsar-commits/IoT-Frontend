// Firmware sends ISO 8601 with "+07:00", or null before NTP sync.
export function parseDeviceTime(raw: string | null | undefined): Date | null {
  if (!raw || !/(?:Z|[+-]\d{2}:\d{2})$/.test(raw)) return null;

  const parsed = new Date(raw);

  return Number.isNaN(parsed.getTime()) ? null : parsed;
}
