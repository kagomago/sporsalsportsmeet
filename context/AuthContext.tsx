import React, { createContext, useState, useContext, ReactNode } from 'react';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { User } from '@/types/User';
import { supabase } from '@/lib/supabase';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
  signUp: (username: string, email: string, password: string) => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  
  // Load user from storage on app start
  React.useEffect(() => {
    checkAuthState();
  }, []);
  
  const checkAuthState = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        await loadUserProfile(session.user.id);
      }
      
      // Listen for auth changes
      supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          await loadUserProfile(session.user.id);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          await AsyncStorage.removeItem('user');
        }
      });
    } catch (error) {
      console.error('Error checking auth state:', error);
    }
  };
  
  const loadUserProfile = async (userId: string) => {
    try {
      const { data: userProfile, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error loading user profile:', error);
        return;
      }

      if (userProfile) {
        const user: User = {
          id: userProfile.id,
          name: userProfile.username,
          email: userProfile.email,
          avatar: userProfile.avatar || 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=300',
          bio: userProfile.bio || 'Sports enthusiast',
          followers: userProfile.followers || 0,
          following: userProfile.following || 0,
        };
        
        setUser(user);
        await AsyncStorage.setItem('user', JSON.stringify(user));
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
    }
  };
  
  const saveUser = async (userData: User) => {
    try {
      await AsyncStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    } catch (error) {
      console.error('Error saving user:', error);
    }
  };
  
  const signIn = async (email: string, password: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        await loadUserProfile(session.user.id);
        router.replace('/');
      }
    } catch (error) {
      console.error('Sign in failed', error);
      throw error;
    }
  };
  
  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      await AsyncStorage.removeItem('user');
      
      router.replace('/(auth)/signin');
    } catch (error) {
      console.error('Sign out failed', error);
    }
  };
  
  const signUp = async (username: string, email: string, password: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        await loadUserProfile(session.user.id);
        router.replace('/');
      }
    } catch (error) {
      console.error('Sign up failed', error);
      throw error;
    }
  };
  
  const updateUser = async (updates: Partial<User>) => {
    if (!user) return;
    
    try {
      // Update in Supabase
      const { error } = await supabase
        .from('users')
        .update({
          username: updates.name || user.name,
          avatar: updates.avatar || user.avatar,
          bio: updates.bio || user.bio,
          location: updates.location,
          sports: updates.sports,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      if (error) {
        console.error('Error updating user in Supabase:', error);
        throw error;
      }

      // Update local state
      const updatedUser = { ...user, ...updates };
      await saveUser(updatedUser);
      
      // Also update the user in PostsContext to sync posts
      try {
        const storedPosts = await AsyncStorage.getItem('posts');
        if (storedPosts) {
          const posts = JSON.parse(storedPosts);
          const updatedPosts = posts.map((post: any) => {
            if (post.user && post.user.id === user.id) {
              return {
                ...post,
                user: { ...post.user, ...updates }
              };
            }
            return post;
          });
          await AsyncStorage.setItem('posts', JSON.stringify(updatedPosts));
        }
      } catch (error) {
        console.error('Error updating posts with new user data:', error);
      }
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  };
  
  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        signIn,
        signOut,
        signUp,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}