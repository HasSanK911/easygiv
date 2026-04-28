export type NotificationChannel = 'push' | 'email' | 'sms';

export interface AppNotification {
  id: number;
  userId: number;
  type: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  channel: NotificationChannel[];
  isRead: boolean;
  sentAt: string | null;
  createdAt: string;
}
