export type SettingsTab =
  | 'general'
  | 'network'
  | 'thresholds'
  | 'users';

export type NetworkMode =
  | 'dhcp'
  | 'static';

export type UserStatus =
  | 'active'
  | 'inactive';

export interface GeneralSettings {
  siteName: string;
  timezone: string;
  telemetrySyncInterval: number;
}

export interface NetworkSettings {
  mqttHost: string;
  mqttPort: number;
  backendHost: string;
  networkMode: NetworkMode;
}

export interface ThresholdSettings {
  minimumVoltage: number;
  maximumVoltage: number;
  maximumCurrent: number;
  maximumPower: number;
  minimumFrequency: number;
  maximumFrequency: number;
}

export interface SystemUser {
  id: string;
  name: string;
  email: string;
  role: string;
  accessLevel: string;
  status: UserStatus;
}

export interface SettingsState {
  general: GeneralSettings;
  network: NetworkSettings;
  thresholds: ThresholdSettings;
  users: SystemUser[];
}