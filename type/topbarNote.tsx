export type NotificationLevel =
  | 'info'
  | 'success'
  | 'warning'
  | 'error';

export interface TopbarNotification {
  id: string;
  title: string;
  description: string;
  time: string;
  level: NotificationLevel;
  read: boolean;
  href?: string;
}

export interface TopbarActivity {
  id: string;
  title: string;
  description: string;
  time: string;
}

export interface TopbarSearchItem {
  id: string;
  label: string;
  description: string;
  href: string;
  keywords: string[];
}