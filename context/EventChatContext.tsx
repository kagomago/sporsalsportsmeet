import React, { createContext, useState, useContext, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { EventChat, EventChatMessage } from '@/types/EventChat';
import { generateUniqueId } from '@/utils/helpers';

interface EventChatContextType {
  chats: EventChat[];
  createEventChat: (eventId: string, creatorId: string) => Promise<void>;
  joinEventChat: (eventId: string, userId: string) => Promise<void>;
  sendMessage: (eventId: string, senderId: string, senderName: string, senderAvatar: string, text: string) => Promise<void>;
  getEventChat: (eventId: string) => EventChat | undefined;
  isUserInEventChat: (eventId: string, userId: string) => boolean;
}

const EventChatContext = createContext<EventChatContextType | undefined>(undefined);

export function EventChatProvider({ children }: { children: ReactNode }) {
  const [chats, setChats] = useState<EventChat[]>([]);
  
  // Load chats from storage on app start
  React.useEffect(() => {
    loadChats();
  }, []);
  
  const loadChats = async () => {
    try {
      const storedChats = await AsyncStorage.getItem('eventChats');
      if (storedChats) {
        setChats(JSON.parse(storedChats));
      }
    } catch (error) {
      console.error('Error loading event chats:', error);
    }
  };
  
  const saveChats = async (chatsData: EventChat[]) => {
    try {
      await AsyncStorage.setItem('eventChats', JSON.stringify(chatsData));
      setChats(chatsData);
    } catch (error) {
      console.error('Error saving event chats:', error);
    }
  };
  
  const createEventChat = async (eventId: string, creatorId: string) => {
    const newChat: EventChat = {
      id: generateUniqueId(),
      eventId,
      participants: [creatorId],
      messages: [],
      createdAt: new Date().toISOString(),
    };
    
    const updatedChats = [...chats, newChat];
    await saveChats(updatedChats);
    console.log('Created event chat for event:', eventId);
  };
  
  const joinEventChat = async (eventId: string, userId: string) => {
    const updatedChats = chats.map(chat => {
      if (chat.eventId === eventId && !chat.participants.includes(userId)) {
        return {
          ...chat,
          participants: [...chat.participants, userId]
        };
      }
      return chat;
    });
    
    await saveChats(updatedChats);
    console.log('User joined event chat:', eventId, userId);
  };
  
  const sendMessage = async (eventId: string, senderId: string, senderName: string, senderAvatar: string, text: string) => {
    const message: EventChatMessage = {
      id: generateUniqueId(),
      eventId,
      senderId,
      senderName,
      senderAvatar,
      text,
      timestamp: new Date().toISOString(),
    };
    
    const updatedChats = chats.map(chat => {
      if (chat.eventId === eventId) {
        return {
          ...chat,
          messages: [...chat.messages, message]
        };
      }
      return chat;
    });
    
    await saveChats(updatedChats);
  };
  
  const getEventChat = (eventId: string) => {
    return chats.find(chat => chat.eventId === eventId);
  };
  
  const isUserInEventChat = (eventId: string, userId: string) => {
    const chat = getEventChat(eventId);
    return chat ? chat.participants.includes(userId) : false;
  };
  
  return (
    <EventChatContext.Provider
      value={{
        chats,
        createEventChat,
        joinEventChat,
        sendMessage,
        getEventChat,
        isUserInEventChat,
      }}
    >
      {children}
    </EventChatContext.Provider>
  );
}

export function useEventChat() {
  const context = useContext(EventChatContext);
  if (context === undefined) {
    throw new Error('useEventChat must be used within an EventChatProvider');
  }
  return context;
}