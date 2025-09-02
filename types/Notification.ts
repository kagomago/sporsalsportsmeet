export type NotificationType = 'like' | 'comment' | 'follow' | 'event' | 'message';

export interface Notification {
  id: string;
  type: NotificationType;
  userId: string;
  userName: string;
  userAvatar: string;
  message: string;
  timestamp: string;
  read: boolean;
  relatedId?: string;
  previewText?: string;
}