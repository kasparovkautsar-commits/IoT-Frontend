import type {
  RelayDevice,
  RelayEvent,
} from '@/type/relay';

export const RELAY_DEVICE: RelayDevice = {
  nodeId: 'RLY-A749-01',
  location: 'Sector 4 Alpha',
  relayState: 'off',
  systemState: 'online',
  interlockEngaged: true,
  protectionState: 'armed',
  lastActivation: '14:02:45 UTC',
  activationDuration: '4h 12m',
};

export const RELAY_EVENTS: RelayEvent[] = [
  {
    id: 'relay-event-001',
    title: 'Auto-Engage',
    description: 'Peak Load Shifting',
    time: '18:00 UTC',
    kind: 'automation',
  },
  {
    id: 'relay-event-002',
    title: 'Maintenance Disconnect',
    description: 'Scheduled Sweep',
    time: '23:30 UTC',
    kind: 'maintenance',
  },
  {
    id: 'relay-event-003',
    title: 'System Restore',
    description: 'Post-Maintenance',
    time: '04:00 UTC',
    kind: 'restore',
  },
];