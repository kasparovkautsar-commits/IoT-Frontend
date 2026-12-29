// Preview and production share one EMQX broker. Production owns the real devices, every other
// environment only simulated ones ("sim..."), so a preview can never switch a real relay or
// overwrite the real RFID whitelist.
const SIMULATED = /^sim/i;

export function isProduction() {
  return process.env.VERCEL_ENV === 'production';
}

export function isDeviceInScope(deviceId: string) {
  return SIMULATED.test(deviceId) !== isProduction();
}

export function whitelistTopic() {
  return isProduction() ? 'rfid/cards' : 'dev/rfid/cards';
}
