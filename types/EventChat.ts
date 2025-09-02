export interface EventChatMessage {
  id: string;
  eventId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  timestamp: string;
}

export interface EventChat {
  id: string;
  eventId: string;
  participants: string[]; // Array of user IDs
  messages: EventChatMessage[];
  createdAt: string;
}