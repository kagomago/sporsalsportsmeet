import { useState, useEffect } from 'react';
import { StyleSheet, View, FlatList, RefreshControl, TouchableOpacity, Modal } from 'react-native';
import { useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, MessageCircle, Bell } from 'lucide-react-native';
import { useRouter } from 'expo-router';

import AppHeader from '@/components/common/AppHeader';
import PostCard from '@/components/posts/PostCard';
import FAButton from '@/components/common/FAButton';
import CreatePostModal from '@/components/posts/CreatePostModal';
import ContentCreationModal from '@/components/common/ContentCreationModal';
import CreateEventModal from '@/components/events/CreateEventModal';
import { useEvents } from '@/context/EventsContext';
import { usePosts } from '@/context/PostsContext';
import { useAuth } from '@/context/AuthContext';
import { Post } from '@/types/Post';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { user } = useAuth();
  const { addEvent } = useEvents();
  const { posts, addPost, refreshPosts, refreshPosts: refreshPostsData } = usePosts();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isContentModalVisible, setIsContentModalVisible] = useState(false);
  const [isPostModalVisible, setIsPostModalVisible] = useState(false);
  const [isEventModalVisible, setIsEventModalVisible] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    refreshPostsData().then(() => {
      setIsRefreshing(false);
    });
  };

  const handleCreatePost = async (newPost: Post) => {
    if (!user) return;
    
    console.log('Creating post with user:', user.id, user.name);
    
    // Add the current user as the post creator
    const postWithUser = {
      ...newPost,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio,
        followers: user.followers,
        following: user.following,
      }
    };
    
    console.log('Post with user data:', postWithUser.user);
    await addPost(postWithUser);
    setIsPostModalVisible(false);
    setIsContentModalVisible(false);
  };

  const handleCreateEvent = (newEvent) => {
    console.log('Home: Creating event:', newEvent.id);
    addEvent(newEvent);
    setIsEventModalVisible(false);
    
    // Navigate to the newly created event details page
    setTimeout(() => {
      router.push(`/event/${newEvent.id}`);
    }, 500);
  };

  return (
    <View style={[
      styles.container, 
      { 
        paddingTop: insets.top,
        backgroundColor: isDark ? '#000' : '#fff'
      }
    ]}>
      <AppHeader 
        title="Sporsal" 
        rightActions={[
          <TouchableOpacity 
            key="notifications" 
            style={styles.headerButton}
            onPress={() => router.push('/notifications')}
          >
            <View style={[styles.iconBubble, { backgroundColor: isDark ? '#1a1a1a' : '#fff' }]}>
              <Bell color={isDark ? '#fff' : '#000'} size={22} />
            </View>
          </TouchableOpacity>,
          <TouchableOpacity 
            key="messages" 
            style={styles.headerButton}
            onPress={() => router.push('/messages')}
          >
            <View style={[styles.iconBubble, { backgroundColor: isDark ? '#1a1a1a' : '#fff' }]}>
              <MessageCircle color={isDark ? '#fff' : '#000'} size={22} />
            </View>
          </TouchableOpacity>
        ]}
      />
      
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <PostCard post={item} />}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: 120 + insets.bottom }
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={isRefreshing} 
            onRefresh={handleRefresh}
            tintColor={isDark ? '#fff' : '#00A651'}
            colors={['#00A651']}
          />
        }
      />

      <FAButton 
        icon={<Plus color="#fff" size={26} />} 
        onPress={() => setIsContentModalVisible(true)}
        color="#00A651"
      />

      <Modal
        animationType="none"
        transparent={true}
        visible={isContentModalVisible}
        onRequestClose={() => setIsContentModalVisible(false)}
        statusBarTranslucent
      >
        <ContentCreationModal 
          visible={isContentModalVisible}
          onClose={() => setIsContentModalVisible(false)}
          onCreatePost={() => setIsPostModalVisible(true)}
          onCreateEvent={() => setIsEventModalVisible(true)}
        />
      </Modal>

      <Modal
        animationType="slide"
        transparent={true}
        visible={isPostModalVisible}
        onRequestClose={() => setIsPostModalVisible(false)}
      >
        <CreatePostModal 
          visible={isPostModalVisible}
          onClose={() => setIsPostModalVisible(false)}
          onSubmit={handleCreatePost}
        />
      </Modal>

      <Modal
        animationType="slide"
        transparent={false}
        visible={isEventModalVisible}
        onRequestClose={() => setIsEventModalVisible(false)}
      >
        <CreateEventModal 
          visible={isEventModalVisible}
          onClose={() => setIsEventModalVisible(false)}
          onSubmit={handleCreateEvent}
        />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
  },
  headerButton: {
    marginLeft: 12,
  },
  iconBubble: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00A651',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
});