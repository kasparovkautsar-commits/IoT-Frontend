// Mirrors clean-backend-dotnet/docs/API_REFERENCE.md — keep in sync with that file, not the
// other way around. Field names are camelCase exactly as the backend sends them.

export type DeviceConnectionStatus = 'unknown' | 'online' | 'offline';

export interface DeviceSummary {
  deviceId: string;
  name: string | null;
  location: string | null;
  status: DeviceConnectionStatus;
  updatedAt: string;
}

export interface DeviceState {
  deviceId: string;
  status: DeviceConnectionStatus;
  voltageA: number | null;
  voltageB: number | null;
  currentB: number | null;
  powerB: number | null;
  energyB: number | null;
  frequencyB: number | null;
  relayState: boolean | null;
  lastSeen: string | null;
}

export interface TelemetryRecord {
  id: number;
  deviceId: string;
  voltageA: number | null;
  voltageB: number | null;
  currentB: number | null;
  powerB: number | null;
  energyB: number | null;
  frequencyB: number | null;
  deviceTimestamp: string | null;
  receivedAt: string;
}

export interface TelemetryQuery {
  from?: string;
  to?: string;
  limit?: number;
}

export type RelayCommandStatus =
  | 'pending'
  | 'sent'
  | 'executed'
  | 'failed'
  | 'timeout';

export interface RelayCommandResponse {
  commandId: string;
  deviceId: string;
  requestedState: boolean;
  status: RelayCommandStatus;
}

export interface CommandStatusResponse {
  commandId: string;
  deviceId: string;
  requestedState: boolean;
  actualState: boolean | null;
  status: RelayCommandStatus;
  requestedAt: string;
  sentAt: string | null;
  acknowledgedAt: string | null;
  errorMessage: string | null;
}

// Source of the relay change, as reported by the ESP32 in relay/state — "dashboard" for
// commands sent from this app, "rfid"/"boot" for changes triggered directly on the device.
export type RelayCommandSource = 'dashboard' | 'rfid' | 'boot' | string;

export interface RelayCommandHistoryItem {
  // Not a GUID for device-initiated rows ("rfid-<guid>"/"boot-<guid>") — see
  // docs/API_INTEGRATION.md. Don't assume this parses as a UUID.
  commandId: string;
  deviceId: string;
  requestedState: boolean;
  actualState: boolean | null;
  source: RelayCommandSource;
  status: RelayCommandStatus;
  requestedAt: string;
  sentAt: string | null;
  acknowledgedAt: string | null;
  errorMessage: string | null;
}

export type DependencyStatus = 'up' | 'down';

export interface HealthResponse {
  status: 'ok' | 'degraded';
  application: string;
  timestamp: string;
  dependencies: {
    postgres: DependencyStatus;
    mqtt: DependencyStatus;
  };
  // Only populated when dependencies.postgres === 'up'.
  postgresPool: {
    activeConnections: number;
    maxConnections: number;
  } | null;
}

export interface ProblemDetails {
  type?: string;
  title: string;
  status: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  expiresAt: string;
}

// Global whitelist entry — not per-device. `label` is free text, not a user/account identity.
export interface RfidCard {
  uid: string;
  label: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AddRfidCardRequest {
  uid: string;
  label?: string;
}

export interface UpdateRfidCardRequest {
  isActive?: boolean;
  label?: string;
}

// Raw scan log, including rejected scans. `recognized` is decided by firmware locally, backend
// just records it. `scannedAt` is usually null (firmware doesn't send it yet) — use `receivedAt`.
export interface RfidEvent {
  id: number;
  deviceId: string;
  uid: string;
  recognized: boolean;
  scannedAt: string | null;
  receivedAt: string;
}
