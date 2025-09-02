import React, { createContext, useState, useContext, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '@/types/User';

interface UsersContextType {
  users: User[];
  updateUserFollowCount: (userId: string, isFollowing: boolean) => Promise<void>;
  followUser: (userId: string, currentUserId: string) => Promise<void>;
  unfollowUser: (userId: string, currentUserId: string) => Promise<void>;
  getUser: (userId: string) => User | undefined;
}

const UsersContext = createContext<UsersContextType | undefined>(undefined);

// Extended mock users for the app
const ALL_USERS: User[] = [
  {
    id: 'user1',
    name: 'Alex Johnson',
    email: 'alex@example.com',
    avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Sports enthusiast | Runner | Basketball player',
    followers: 532,
    following: 247,
  },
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

export function UsersProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>(ALL_USERS);
  
  const saveUsers = async (usersData: User[]) => {
    try {
      await AsyncStorage.setItem('users', JSON.stringify(usersData));
      setUsers(usersData);
    } catch (error) {
      console.error('Error saving users:', error);
    }
  };
  
  const updateUserFollowCount = async (userId: string, isFollowing: boolean) => {
    const updatedUsers = users.map(user => {
      if (user.id === userId) {
        return {
          ...user,
          followers: isFollowing ? user.followers + 1 : user.followers - 1,
        };
      }
      return user;
    });
    await saveUsers(updatedUsers);
  };
  
  const followUser = async (userId: string, currentUserId: string) => {
    // Update target user's follower count
    await updateUserFollowCount(userId, true);
    
    // Update current user's following count
    const updatedUsers = users.map(user => {
      if (user.id === currentUserId) {
        return {
          ...user,
          following: user.following + 1,
        };
      }
      return user;
    });
    await saveUsers(updatedUsers);
  };
  
  const unfollowUser = async (userId: string, currentUserId: string) => {
    // Update target user's follower count
    await updateUserFollowCount(userId, false);
    
    // Update current user's following count
    const updatedUsers = users.map(user => {
      if (user.id === currentUserId) {
        return {
          ...user,
          following: user.following - 1,
        };
      }
      return user;
    });
    await saveUsers(updatedUsers);
  };
  
  const getUser = (userId: string) => {
    return users.find(user => user.id === userId);
  };
  
  return (
    <UsersContext.Provider
      value={{
        users,
        updateUserFollowCount,
        followUser,
        unfollowUser,
        getUser,
      }}
    >
      {children}
    </UsersContext.Provider>
  );
}

export function useUsers() {
  const context = useContext(UsersContext);
  if (context === undefined) {
    throw new Error('useUsers must be used within a UsersProvider');
  }
  return context;
}