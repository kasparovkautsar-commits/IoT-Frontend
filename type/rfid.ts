export type AccessResult = 'granted' | 'denied';

export interface RFIDLog {
  id: string;
  uid: string;
  userName: string | null;
  timestamp: string;
  location: string;
  result: AccessResult;
}

export interface RFIDFeedItem {
  id: string;
  title: string;
  description: string;
  timeLabel: string;
  result: AccessResult;
}