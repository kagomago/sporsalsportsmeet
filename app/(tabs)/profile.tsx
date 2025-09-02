import { useState } from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity, ScrollView, RefreshControl, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { Settings, LogOut, Plus, MapPin, Trophy } from 'lucide-react-native';
import { useRouter } from 'expo-router';

import AppHeader from '@/components/common/AppHeader';
import ProfileTabs from '@/components/profile/ProfileTabs';
import PostGrid from '@/components/profile/PostGrid';
import EventsList from '@/components/profile/EventsList';
import FAButton from '@/components/common/FAButton';
import ContentCreationModal from '@/components/common/ContentCreationModal';
import CreatePostModal from '@/components/posts/CreatePostModal';
import CreateEventModal from '@/components/events/CreateEventModal';
import LocationSelectionModal from '@/components/profile/LocationSelectionModal';
import SportsSelectionModal from '@/components/profile/SportsSelectionModal';
import { useAuth } from '@/context/AuthContext';
import { useEvents } from '@/context/EventsContext';
import { usePosts } from '@/context/PostsContext';
import { useProfile } from '../../context/ProfileContext';
import { MOCK_EVENTS } from '@/data/mockData';
import { Post } from '@/types/Post';

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { signOut } = useAuth();
  const { addEvent } = useEvents();
  const { posts, getUserPosts, refreshPosts, addPost } = usePosts();
  const { location: selectedLocation, sports: selectedSports, updateLocation, updateSports } = useProfile();
  
  const [activeTab, setActiveTab] = useState('posts');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isContentModalVisible, setIsContentModalVisible] = useState(false);
  const [isPostModalVisible, setIsPostModalVisible] = useState(false);
  const [isEventModalVisible, setIsEventModalVisible] = useState(false);
  const [isLocationModalVisible, setIsLocationModalVisible] = useState(false);
  const [isSportsModalVisible, setIsSportsModalVisible] = useState(false);
  
  const user = useAuth().user;
  
  if (!user) {
    return null;
  }
  
  // Filter events where the user is the creator
  const userEvents = MOCK_EVENTS.filter(event => event.creator.id === user.id);
  
  // Get posts made by the user
  const userPosts = getUserPosts(user.id);
  
  // Debug logging to help identify the issue
  console.log('=== Profile Posts Debug ===');
  console.log('Current user ID:', user?.id);
  console.log('All posts count:', posts.length);
  console.log('User posts count:', userPosts.length);
  console.log('Posts with user data:', posts.filter(p => p.user).length);
  console.log('All posts user IDs:', posts.map(p => p.user?.id));
  console.log('Filtered user posts:', userPosts.map(p => ({ id: p.id, userId: p.user?.id, caption: p.caption.substring(0, 30) })));
  console.log('=== End Debug ===');
  
  const handleRefresh = () => {
    setIsRefreshing(true);
    refreshPosts().then(() => {
      setIsRefreshing(false);
    });
  };

  const handleCreatePost = (newPost: Post) => {
    if (!user) return;
    
    console.log('Profile: Creating post with user:', user.id, user.name);
    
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
    
    console.log('Profile: Post with user data:', postWithUser.user);
    addPost(postWithUser);
    setIsPostModalVisible(false);
    setIsContentModalVisible(false);
  };

  const handleCreateEvent = (newEvent) => {
    console.log('Profile: Creating event:', newEvent.id);
    addEvent(newEvent);
    setIsEventModalVisible(false);
    
    // Navigate to the newly created event details page
    setTimeout(() => {
      router.push(`/event/${newEvent.id}`);
    }, 500);
  };

  const handleLocationSelect = (location: string) => {
    updateLocation(location);
    setIsLocationModalVisible(false);
  };

  const handleSportsSelect = (sports: string[]) => {
    updateSports(sports);
    setIsSportsModalVisible(false);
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
        title="Profile" 
        rightActions={[
          <TouchableOpacity key="settings" onPress={() => router.push('/settings')} style={styles.headerButton}>
            <Settings color={isDark ? '#fff' : '#000'} size={24} />
          </TouchableOpacity>,
        ]}
      />
      
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl 
            refreshing={isRefreshing} 
            onRefresh={handleRefresh}
            tintColor={isDark ? '#fff' : '#00A651'}
            colors={['#00A651']}
          />
        }
      >
        {/* Compact Profile Header */}
        <View style={[
          styles.profileHeader,
          { backgroundColor: isDark ? '#000' : '#fff' }
        ]}>
          {/* User Info Row */}
          <View style={styles.userInfoRow}>
            <Image source={{ uri: user.avatar }} style={styles.avatar} />
            
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: isDark ? '#fff' : '#000' }]}>
                  {userPosts.length}
                </Text>
                <Text style={[styles.statLabel, { color: isDark ? '#999' : '#666' }]}>
                  Posts
                </Text>
              </View>
              
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: isDark ? '#fff' : '#000' }]}>
                  {user.followers}
                </Text>
                <Text style={[styles.statLabel, { color: isDark ? '#999' : '#666' }]}>
                  Followers
                </Text>
              </View>
              
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: isDark ? '#fff' : '#000' }]}>
                  {user.following}
                </Text>
                <Text style={[styles.statLabel, { color: isDark ? '#999' : '#666' }]}>
                  Following
                </Text>
              </View>
            </View>
          </View>
          
          {/* Name and Bio */}
          <View style={styles.userDetails}>
            <Text style={[styles.username, { color: isDark ? '#fff' : '#000' }]}>
              {user.name}
            </Text>
            <Text style={[styles.bio, { color: isDark ? '#999' : '#666' }]}>
              {user.bio}
            </Text>
          </View>
          
          {/* Location and Sports Selection */}
          <View style={styles.selectionRow}>
            <TouchableOpacity 
              style={[styles.selectionButton, { backgroundColor: isDark ? '#1a1a1a' : '#f8f9fa' }]}
              onPress={() => setIsLocationModalVisible(true)}
            >
              <MapPin size={16} color="#00A651" />
              <Text style={[styles.selectionText, { color: isDark ? '#fff' : '#000' }]}>
                {selectedLocation}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.selectionButton, { backgroundColor: isDark ? '#1a1a1a' : '#f8f9fa' }]}
              onPress={() => setIsSportsModalVisible(true)}
            >
              <Trophy size={16} color="#00A651" />
              <Text style={[styles.selectionText, { color: isDark ? '#fff' : '#000' }]}>
                {selectedSports.join(', ')}
              </Text>
            </TouchableOpacity>
          </View>
          
          {/* Edit Profile Button */}
          <TouchableOpacity 
            style={[
              styles.editButton,
              { 
                borderColor: isDark ? '#333' : '#ddd',
                backgroundColor: isDark ? '#1a1a1a' : '#fff'
              }
            ]}
            onPress={() => router.push('/edit-profile')}
          >
            <Text style={[
              styles.editButtonText,
              { color: isDark ? '#fff' : '#000' }
            ]}>Edit Profile</Text>
          </TouchableOpacity>
        </View>
        
        <ProfileTabs 
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          tabs={[
            { id: 'posts', label: 'Posts' },
            { id: 'events', label: 'Events' }
          ]}
        />
        
        <View style={styles.tabContent}>
          {activeTab === 'posts' && (
            userPosts.length > 0 ? (
              <PostGrid posts={userPosts} />
            ) : (
              <View style={styles.emptyState}>
                <Text style={[styles.emptyStateText, { color: isDark ? '#999' : '#666' }]}>
                  You currently have no posts!
                </Text>
              </View>
            )
          )}
          {activeTab === 'events' && <EventsList events={userEvents} />}
        </View>
      </ScrollView>
      
      <TouchableOpacity 
        style={[
          styles.logoutButton,
          { backgroundColor: isDark ? '#1a1a1a' : '#f0f2f5' }
        ]}
        onPress={signOut}
      >
        <LogOut size={18} color="#FF5630" />
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>

      {/* Floating Action Button */}
      <FAButton 
        icon={<Plus color="#fff" size={26} />} 
        onPress={() => setIsContentModalVisible(true)}
        color="#00A651"
      />

      {/* Modals */}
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

      <LocationSelectionModal
        visible={isLocationModalVisible}
        onClose={() => setIsLocationModalVisible(false)}
        onSelect={handleLocationSelect}
        currentLocation={selectedLocation}
      />

      <SportsSelectionModal
        visible={isSportsModalVisible}
        onClose={() => setIsSportsModalVisible(false)}
        onSelect={handleSportsSelect}
        currentSports={selectedSports}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  profileHeader: {
    padding: 16,
  },
  userInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 20,
    borderWidth: 3,
    borderColor: '#00A651',
  },
  statsRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
  },
  userDetails: {
    marginBottom: 12,
  },
  username: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    marginBottom: 2,
  },
  bio: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    lineHeight: 18,
  },
  selectionRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  selectionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 166, 81, 0.2)',
  },
  selectionText: {
    marginLeft: 6,
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    flex: 1,
  },
  editButton: {
    paddingVertical: 8,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  editButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
  },
  tabContent: {
    flex: 1,
    padding: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
  },
  logoutButton: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    padding: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: {
    marginLeft: 8,
    color: '#FF5630',
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
  },
  headerButton: {
    padding: 4,
  },
});