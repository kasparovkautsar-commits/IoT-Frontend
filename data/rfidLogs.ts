import type {
  RFIDFeedItem,
  RFIDLog,
} from '@/type/rfid';

export const RFID_LOGS: RFIDLog[] = [
  {
    id: 'log-001',
    uid: '0x4F92A1B',
    userName: 'Carter, E.',
    timestamp: '2023-10-27 14:32:01',
    location: 'Main Gate Alpha',
    result: 'granted',
  },
  {
    id: 'log-002',
    uid: '0x8B39C4D',
    userName: null,
    timestamp: '2023-10-27 14:28:15',
    location: 'Server Room B',
    result: 'denied',
  },
  {
    id: 'log-003',
    uid: '0x1A74E9F',
    userName: 'Reyes, M.',
    timestamp: '2023-10-27 13:45:22',
    location: 'Substation 4',
    result: 'granted',
  },
  {
    id: 'log-004',
    uid: '0x3E84B2C',
    userName: 'Williams, J.',
    timestamp: '2023-10-27 11:15:00',
    location: 'Maintenance Bay',
    result: 'denied',
  },
  {
    id: 'log-005',
    uid: '0x9D21F5A',
    userName: 'Chen, L.',
    timestamp: '2023-10-27 09:02:44',
    location: 'Control Room',
    result: 'granted',
  },
  {
    id: 'log-006',
    uid: '0x7F10D8E',
    userName: 'Patel, S.',
    timestamp: '2023-10-27 08:30:10',
    location: 'Main Gate Alpha',
    result: 'granted',
  },
];

export const RFID_LIVE_FEED: RFIDFeedItem[] = [
  {
    id: 'feed-001',
    title: 'E. Carter accessed Main Gate',
    description: 'Main Gate Alpha',
    timeLabel: 'Just now',
    result: 'granted',
  },
  {
    id: 'feed-002',
    title: 'Unauthorized Attempt',
    description: 'UID: 0x8B39C4D | Server Room B',
    timeLabel: '4 mins ago',
    result: 'denied',
  },
  {
    id: 'feed-003',
    title: 'M. Reyes accessed Substation 4',
    description: 'Substation 4',
    timeLabel: '45 mins ago',
    result: 'granted',
  },
  {
    id: 'feed-004',
    title: 'L. Chen accessed Control Room',
    description: 'Control Room',
    timeLabel: '3 hrs ago',
    result: 'granted',
  },
];