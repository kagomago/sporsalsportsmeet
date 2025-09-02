export interface ForumMessage {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  timestamp: string;
}

export interface Forum {
  id: string;
  title: string;
  description: string;
  category: string;
  creator: {
    id: string;
    name: string;
    avatar: string;
  };
  participants: number;
  lastMessage?: ForumMessage;
  messages: ForumMessage[];
  createdAt: string;
}