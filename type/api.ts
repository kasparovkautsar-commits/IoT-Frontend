// Request/response contract of app/api. Route handlers and hooks both import these types.

export type DeviceConnectionStatus = 'unknown' | 'online' | 'offline';

export interface DeviceSummary {
  deviceId: string;
  name: string | null;
  location: string | null;
  status: DeviceConnectionStatus;
  lastSeen: string | null;
  updatedAt: string;
}

export interface DeviceState {
  deviceId: string;
  status: DeviceConnectionStatus;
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

// "dashboard" for commands sent from this app, "rfid"/"boot" for changes made on the device.
export type RelayCommandSource = 'dashboard' | 'rfid' | 'boot' | string;

export interface RelayCommandHistoryItem {
  // Only a UUID for dashboard commands; device-initiated rows use "{source}-{mqtt id}".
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

export interface SessionResponse {
  username: string;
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

// Raw scan log, including rejected scans. `recognized` is decided by the firmware. `scannedAt` is
// always null (the firmware does not send it); use `receivedAt`.
export interface RfidEvent {
  id: number;
  deviceId: string;
  uid: string;
  recognized: boolean;
  scannedAt: string | null;
  receivedAt: string;
}

/** `synced: false` means the device still enforces the previous whitelist. */
export interface WhitelistSyncResponse {
  synced: boolean;
}

export interface RfidEventCountResponse {
  count: number;
}
