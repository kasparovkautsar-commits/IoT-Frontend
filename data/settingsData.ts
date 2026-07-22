import type { SettingsState } from '@/type/settings';

export const INITIAL_SETTINGS: SettingsState = {
  general: {
    siteName: 'Substation Alpha-1',
    timezone: 'America/New_York',
    telemetrySyncInterval: 500,
  },

  network: {
    mqttHost: 'mqtt-broker.internal',
    mqttPort: 1883,
    backendHost: 'api.miota.internal',
    networkMode: 'dhcp',
  },

  thresholds: {
    minimumVoltage: 190,
    maximumVoltage: 240,
    maximumCurrent: 10,
    maximumPower: 2200,
    minimumFrequency: 49,
    maximumFrequency: 51,
  },

  users: [
    {
      id: '884-X9',
      name: 'Operator Alpha',
      email: 'operator.alpha@miota.local',
      role: 'System Admin',
      accessLevel: 'Level 4 Access',
      status: 'active',
    },
    {
      id: '731-K2',
      name: 'Operator Beta',
      email: 'operator.beta@miota.local',
      role: 'Maintenance Operator',
      accessLevel: 'Level 2 Access',
      status: 'active',
    },
    {
      id: '426-R7',
      name: 'Auditor Gamma',
      email: 'auditor.gamma@miota.local',
      role: 'System Auditor',
      accessLevel: 'Read Only',
      status: 'inactive',
    },
  ],
};