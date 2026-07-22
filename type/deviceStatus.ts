export type DeviceStatus =
  | 'online'
  | 'connected'
  | 'healthy'
  | 'degraded'
  | 'offline'
  | 'error';

export type DeviceKind =
  | 'esp32'
  | 'mqtt'
  | 'backend'
  | 'postgresql';

export type MetricTone =
  | 'default'
  | 'cyan'
  | 'success'
  | 'warning'
  | 'danger';

export interface DeviceMetric {
  id: string;
  label: string;
  value: string;
  tone?: MetricTone;
}

export interface DeviceProgress {
  value: number;
  max: number;
  label?: string;
}

export interface DeviceSystem {
  id: string;
  kind: DeviceKind;
  name: string;
  identifier?: string;
  status: DeviceStatus;
  primaryLabel: string;
  primaryValue: string;
  metrics: DeviceMetric[];
  progress?: DeviceProgress;
}

export type SystemEventLevel =
  | 'info'
  | 'warning'
  | 'error';

export interface SystemEvent {
  id: string;
  timestamp: string;
  level: SystemEventLevel;
  message: string;
}