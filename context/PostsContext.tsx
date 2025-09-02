import React, { createContext, useState, useContext, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Post } from '@/types/Post';
import { MOCK_POSTS } from '@/data/mockData';

interface PostsContextType {
  posts: Post[];
  addPost: (post: Post) => Promise<void>;
  updatePost: (id: string, updates: Partial<Post>) => Promise<void>;
  deletePost: (id: string) => Promise<void>;
  likePost: (id: string, userId: string) => Promise<void>;
  getUserPosts: (userId: string) => Post[];
  refreshPosts: () => Promise<void>;
}

const PostsContext = createContext<PostsContextType | undefined>(undefined);

export function PostsProvider({ children }: { children: ReactNode }) {
  const [posts, setPosts] = useState<Post[]>([]);
  
  // Load posts from storage on app start
  React.useEffect(() => {
    loadPosts();
  }, []);
  
  const loadPosts = async () => {
    try {
      const storedPosts = await AsyncStorage.getItem('posts');
      if (storedPosts) {
        setPosts(JSON.parse(storedPosts));
      } else {
        // Initialize with mock posts
        setPosts(MOCK_POSTS);
        await AsyncStorage.setItem('posts', JSON.stringify(MOCK_POSTS));
      }
    } catch (error) {
      console.error('Error loading posts:', error);
      setPosts(MOCK_POSTS);
    }
  };
  
  const savePosts = async (postsData: Post[]) => {
    try {
      await AsyncStorage.setItem('posts', JSON.stringify(postsData));
      setPosts(postsData);
    } catch (error) {
      console.error('Error saving posts:', error);
    }
  };
  
  const addPost = async (post: Post) => {
    // Ensure the post has a proper timestamp for sorting
    const postWithTimestamp = {
      ...post,
      timestamp: new Date().toISOString()
    };
    
    const newPosts = [postWithTimestamp, ...posts].sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    await savePosts(newPosts);
  };
  
  const updatePost = async (id: string, updates: Partial<Post>) => {
    const updatedPosts = posts.map(post => 
      post.id === id ? { ...post, ...updates } : post
    );
    await savePosts(updatedPosts);
  };
  
  const deletePost = async (id: string) => {
    const filteredPosts = posts.filter(post => post.id !== id);
    await savePosts(filteredPosts);
  };
  
  const likePost = async (id: string, userId: string) => {
    const updatedPosts = posts.map(post => {
      if (post.id === id) {
        const isLiked = !post.isLiked;
        return {
          ...post,
          isLiked,
          likes: isLiked ? post.likes + 1 : post.likes - 1,
        };
      }
      return post;
    });
    await savePosts(updatedPosts);
  };
  
  const getUserPosts = (userId: string) => {
    if (!userId) {
      console.log('getUserPosts: No userId provided');
      return [];
    }
    
    const userPosts = posts.filter(post => {
      const hasUser = post.user && post.user.id;
      const isMatch = hasUser && post.user.id === userId;
      
      if (hasUser) {
        console.log(`Post ${post.id}: user.id="${post.user.id}", target="${userId}", match=${isMatch}`);
      } else {
        console.log(`Post ${post.id}: no user data`);
      }
      
      return isMatch;
    });
    
    console.log(`getUserPosts: Found ${userPosts.length} posts for user ${userId}`);
    return userPosts;
  };
  
  const refreshPosts = async () => {
    await loadPosts();
  };
  
  return (
    <PostsContext.Provider
      value={{
        posts,
        addPost,
        updatePost,
        deletePost,
        likePost,
        getUserPosts,
        refreshPosts,
      }}
    >
      {children}
    </PostsContext.Provider>
  );
}

export function usePosts() {
  const context = useContext(PostsContext);
  if (context === undefined) {
    throw new Error('usePosts must be used within a PostsProvider');
  }
  return context;
}