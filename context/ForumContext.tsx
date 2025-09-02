import React, { createContext, useState, useContext, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Forum, ForumMessage } from '@/types/Forum';
import { generateUniqueId } from '@/utils/helpers';

interface ForumContextType {
  forums: Forum[];
  addForum: (forum: Forum) => Promise<void>;
  sendMessage: (forumId: string, userId: string, userName: string, userAvatar: string, text: string) => Promise<void>;
  getForum: (forumId: string) => Forum | undefined;
  refreshForums: () => Promise<void>;
}

const ForumContext = createContext<ForumContextType | undefined>(undefined);

// Mock initial forums
const INITIAL_FORUMS: Forum[] = [
  {
    id: 'forum1',
    title: 'Basketball Training Tips',
    description: 'Share your best basketball training techniques and drills',
    category: '🏀 Basketball',
    creator: {
      id: 'user2',
      name: 'Sarah Williams',
      avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=300',
    },
    participants: 15,
    messages: [
      {
        id: 'msg1',
        userId: 'user2',
        userName: 'Sarah Williams',
        userAvatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=300',
        text: 'What are your favorite basketball drills for improving shooting accuracy?',
        timestamp: '2023-05-15T14:30:00Z',
      },
      {
        id: 'msg2',
        userId: 'user3',
        userName: 'Mike Chen',
        userAvatar: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=300',
        text: 'I recommend the form shooting drill. Start close to the basket and gradually move back.',
        timestamp: '2023-05-15T14:35:00Z',
      },
    ],
    createdAt: '2023-05-15T14:00:00Z',
  },
  {
    id: 'forum2',
    title: 'Running Routes in the City',
    description: 'Discover and share the best running routes in your area',
    category: '🏃 Running',
    creator: {
      id: 'user4',
      name: 'Emma Lee',
      avatar: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=300',
    },
    participants: 23,
    messages: [
      {
        id: 'msg3',
        userId: 'user4',
        userName: 'Emma Lee',
        userAvatar: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=300',
        text: 'Anyone know good 5K routes with nice scenery?',
        timestamp: '2023-05-14T08:15:00Z',
      },
    ],
    createdAt: '2023-05-14T08:00:00Z',
  },
  {
    id: 'forum3',
    title: 'Yoga for Beginners',
    description: 'Tips and guidance for those starting their yoga journey',
    category: '🧘 Yoga',
    creator: {
      id: 'user5',
      name: 'Lisa Thompson',
      avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=300',
    },
    participants: 31,
    messages: [
      {
        id: 'msg4',
        userId: 'user5',
        userName: 'Lisa Thompson',
        userAvatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=300',
        text: 'What are the essential poses every beginner should learn first?',
        timestamp: '2023-05-13T16:45:00Z',
      },
    ],
    createdAt: '2023-05-13T16:00:00Z',
  },
];

export function ForumProvider({ children }: { children: ReactNode }) {
  const [forums, setForums] = useState<Forum[]>([]);
  
  // Load forums from storage on app start
  React.useEffect(() => {
    loadForums();
  }, []);
  
  const loadForums = async () => {
    try {
      const storedForums = await AsyncStorage.getItem('forums');
      if (storedForums) {
        setForums(JSON.parse(storedForums));
      } else {
        // Initialize with mock forums
        setForums(INITIAL_FORUMS);
        await AsyncStorage.setItem('forums', JSON.stringify(INITIAL_FORUMS));
      }
    } catch (error) {
      console.error('Error loading forums:', error);
      setForums(INITIAL_FORUMS);
    }
  };
  
  const saveForums = async (forumsData: Forum[]) => {
    try {
      await AsyncStorage.setItem('forums', JSON.stringify(forumsData));
      setForums(forumsData);
    } catch (error) {
      console.error('Error saving forums:', error);
    }
  };
  
  const addForum = async (forum: Forum) => {
    const newForums = [forum, ...forums].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    await saveForums(newForums);
  };
  
  const sendMessage = async (forumId: string, userId: string, userName: string, userAvatar: string, text: string) => {
    const message: ForumMessage = {
      id: generateUniqueId(),
      userId,
      userName,
      userAvatar,
      text,
      timestamp: new Date().toISOString(),
    };
    
    const updatedForums = forums.map(forum => {
      if (forum.id === forumId) {
        const updatedMessages = [...forum.messages, message];
        return {
          ...forum,
          messages: updatedMessages,
          lastMessage: message,
          participants: forum.messages.some(m => m.userId === userId) 
            ? forum.participants 
            : forum.participants + 1,
        };
      }
      return forum;
    });
    
    await saveForums(updatedForums);
  };
  
  const getForum = (forumId: string) => {
    return forums.find(forum => forum.id === forumId);
  };
  
  const refreshForums = async () => {
    await loadForums();
  };
  
  return (
    <ForumContext.Provider
      value={{
        forums,
        addForum,
        sendMessage,
        getForum,
        refreshForums,
      }}
    >
      {children}
    </ForumContext.Provider>
  );
}

export function useForum() {
  const context = useContext(ForumContext);
  if (context === undefined) {
    throw new Error('useForum must be used within a ForumProvider');
  }
  return context;
}