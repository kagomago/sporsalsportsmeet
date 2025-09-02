import { Message, Conversation } from '@/types/Message';
import { User } from '@/types/User';

export const MOCK_USERS: User[] = [
  {
    id: 'user2',
    name: 'Sarah Williams',
    email: 'sarah@example.com',
    avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Yoga instructor | Fitness enthusiast',
    followers: 1532,
    following: 247,
  },
  {
    id: 'user3',
    name: 'Mike Chen',
    email: 'mike@example.com',
    avatar: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Soccer player | Coach',
    followers: 832,
    following: 347,
  },
  {
    id: 'user4',
    name: 'Emma Lee',
    email: 'emma@example.com',
    avatar: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Sports lover | Soccer enthusiast',
    followers: 532,
    following: 247,
  },
];

export const MOCK_MESSAGES: Message[] = [
  {
    id: 'msg1',
    senderId: 'user2',
    receiverId: 'user1',
    text: 'Hey! Are you joining the yoga session tomorrow?',
    timestamp: '2023-05-15T14:30:00Z',
    read: false,
  },
  {
    id: 'msg2',
    senderId: 'user1',
    receiverId: 'user2',
    text: 'Yes, definitely! What time does it start?',
    timestamp: '2023-05-15T14:32:00Z',
    read: true,
  },
  {
    id: 'msg3',
    senderId: 'user2',
    receiverId: 'user1',
    text: '7:30 AM at Sunrise Park. Bring your own mat!',
    timestamp: '2023-05-15T14:35:00Z',
    read: false,
  },
  {
    id: 'msg4',
    senderId: 'user3',
    receiverId: 'user1',
    text: 'Great basketball game today! Thanks for joining.',
    timestamp: '2023-05-14T18:45:00Z',
    read: true,
  },
  {
    id: 'msg5',
    senderId: 'user1',
    receiverId: 'user3',
    text: 'It was awesome! Let me know when the next game is.',
    timestamp: '2023-05-14T18:47:00Z',
    read: true,
  },
  {
    id: 'msg6',
    senderId: 'user4',
    receiverId: 'user1',
    text: 'Hi! I saw your post about the soccer match. Can I join?',
    timestamp: '2023-05-13T16:20:00Z',
    read: true,
  },
];

export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv1',
    participants: [
      {
        id: 'user1',
        name: 'Alex Johnson',
        email: 'alex@example.com',
        avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=300',
        bio: 'Sports enthusiast | Runner | Basketball player',
        followers: 532,
        following: 247,
      },
      MOCK_USERS[0]
    ],
    lastMessage: MOCK_MESSAGES[2],
    unreadCount: 2,
  },
  {
    id: 'conv2',
    participants: [
      {
        id: 'user1',
        name: 'Alex Johnson',
        email: 'alex@example.com',
        avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=300',
        bio: 'Sports enthusiast | Runner | Basketball player',
        followers: 532,
        following: 247,
      },
      MOCK_USERS[1]
    ],
    lastMessage: MOCK_MESSAGES[4],
    unreadCount: 0,
  },
  {
    id: 'conv3',
    participants: [
      {
        id: 'user1',
        name: 'Alex Johnson',
        email: 'alex@example.com',
        avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=300',
        bio: 'Sports enthusiast | Runner | Basketball player',
        followers: 532,
        following: 247,
      },
      MOCK_USERS[2]
    ],
    lastMessage: MOCK_MESSAGES[5],
    unreadCount: 0,
  },
];