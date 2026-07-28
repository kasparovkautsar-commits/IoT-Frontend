import type { DeviceSystem } from '@/type/deviceStatus';

export const DEVICE_SYSTEMS: DeviceSystem[] = [
  {
    id: 'device-esp32-01',
    kind: 'esp32',
    name: 'ESP32',
    identifier: 'NODE_01',
    status: 'online',
    primaryLabel: 'IP Address',
    primaryValue: '192.168.1.104',
    metrics: [
      {
        id: 'esp32-signal',
        label: 'Signal',
        value: '-68 dBm',
        tone: 'cyan',
      },
      {
        id: 'esp32-last-communication',
        label: 'Last Comm',
        value: '0s ago',
      },
    ],
  },
  {
    id: 'device-mqtt-broker',
    kind: 'mqtt',
    name: 'MQTT',
    identifier: 'BROKER',
    status: 'connected',
    primaryLabel: 'Messages/sec',
    primaryValue: '1,402',
    metrics: [
      {
        id: 'mqtt-latency',
        label: 'Latency',
        value: '12ms',
        tone: 'success',
      },
      {
        id: 'mqtt-uptime',
        label: 'Uptime',
        value: '14d 2h',
      },
    ],
  },
  {
    id: 'device-backend-api',
    kind: 'backend',
    name: 'BACKEND',
    identifier: 'API',
    status: 'degraded',
    primaryLabel: 'Response Time',
    primaryValue: '450ms',
    metrics: [
      {
        id: 'backend-error-rate',
        label: 'Error Rate',
        value: '2.4%',
        tone: 'danger',
      },
      {
        id: 'backend-instances',
        label: 'Instances',
        value: '3/4',
      },
    ],
  },
  {
    id: 'device-postgresql',
    kind: 'postgresql',
    name: 'POSTGRESQL',
    status: 'healthy',
    primaryLabel: 'Active Conns',
    primaryValue: '42 / 100',
    progress: {
      value: 42,
      max: 100,
      label: 'Connection pool usage',
    },
    metrics: [
      {
        id: 'postgres-pool-status',
        label: 'Pool Status',
        value: 'Optimal',
        tone: 'success',
      },
      {
        id: 'postgres-load',
        label: 'Load',
        value: '14%',
      },
    ],
  },
];