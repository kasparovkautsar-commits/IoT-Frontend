import type {
  TopbarActivity,
  TopbarNotification,
  TopbarSearchItem,
} from '@/type/topbarNote';

export const TOPBAR_NOTIFICATIONS: TopbarNotification[] = [
  {
    id: 'notification-001',
    title: 'Backend API degraded',
    description:
      'Response time exceeded the configured threshold.',
    time: '2 mins ago',
    level: 'warning',
    read: false,
    href: '/devices',
  },
  {
    id: 'notification-002',
    title: 'Relay connection restored',
    description:
      'Relay controller returned to a synchronized state.',
    time: '12 mins ago',
    level: 'success',
    read: false,
    href: '/relay',
  },
  {
    id: 'notification-003',
    title: 'Unauthorized RFID attempt',
    description:
      'Unknown UID attempted access at Server Room B.',
    time: '35 mins ago',
    level: 'error',
    read: false,
    href: '/rfid',
  },
];

export const TOPBAR_ACTIVITIES: TopbarActivity[] = [
  {
    id: 'activity-001',
    title: 'Configuration opened',
    description:
      'System settings page was accessed.',
    time: 'Just now',
  },
  {
    id: 'activity-002',
    title: 'Device status synchronized',
    description:
      'System health data was refreshed.',
    time: '8 mins ago',
  },
  {
    id: 'activity-003',
    title: 'Relay switched off',
    description:
      'Main relay control changed to OFF.',
    time: '18 mins ago',
  },
  {
    id: 'activity-004',
    title: 'RFID access granted',
    description:
      'Operator access was accepted at Main Gate Alpha.',
    time: '42 mins ago',
  },
];

export const TOPBAR_SEARCH_ITEMS: TopbarSearchItem[] = [
  {
    id: 'search-dashboard',
    label: 'Dashboard',
    description: 'Open dashboard overview',
    href: '/',
    keywords: ['home', 'overview', 'dashboard'],
  },
  {
    id: 'search-monitoring',
    label: 'Energy Monitoring',
    description: 'View PZEM energy telemetry',
    href: '/monitoring',
    keywords: [
      'voltage',
      'current',
      'power',
      'energy',
      'frequency',
      'pzem',
    ],
  },
  {
    id: 'search-rfid',
    label: 'RFID Logs',
    description: 'View RFID access activity',
    href: '/rfid',
    keywords: ['rfid', 'uid', 'access', 'logs'],
  },
  {
    id: 'search-relay',
    label: 'Relay Control',
    description: 'Control the main relay',
    href: '/relay',
    keywords: ['relay', 'breaker', 'switch'],
  },
  {
    id: 'search-devices',
    label: 'Device Status',
    description: 'View system and device health',
    href: '/devices',
    keywords: [
      'esp32',
      'mqtt',
      'backend',
      'database',
      'health',
    ],
  },
  {
    id: 'search-settings',
    label: 'System Configuration',
    description: 'Manage dashboard settings',
    href: '/settings',
    keywords: [
      'settings',
      'network',
      'threshold',
      'user',
      'configuration',
    ],
  },
];