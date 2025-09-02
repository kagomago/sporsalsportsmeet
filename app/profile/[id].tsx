import { useState, useEffect } from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MapPin, Trophy, Plus, MessageCircle } from 'lucide-react-native';

import AppHeader from '@/components/common/AppHeader';
import ProfileTabs from '@/components/profile/ProfileTabs';
import PostGrid from '@/components/profile/PostGrid';
import EventsList from '@/components/profile/EventsList';
import FAButton from '@/components/common/FAButton';
import ContentCreationModal from '@/components/common/ContentCreationModal';
import CreatePostModal from '@/components/posts/CreatePostModal';
import CreateEventModal from '@/components/events/CreateEventModal';
import { useEvents } from '@/context/EventsContext';
import { usePosts } from '@/context/PostsContext';
import { useUsers } from '@/context/UsersContext';
import { useAuth } from '@/context/AuthContext';
import { MOCK_EVENTS } from '@/data/mockData';
import { migrateSportsToEmoji } from '@/utils/sportsUtils';
import { User } from '@/types/User';
import { Post } from '@/types/Post';

// Mock users data - in a real app, this would come from your API
const MOCK_USERS: User[] = [
  {
    id: 'user2',
    name: 'Sarah Williams',
    email: 'sarah@example.com',
    avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Yoga instructor | Fitness enthusiast | Mindfulness coach',
    followers: 1532,
    following: 247,
  },
  {
    id: 'user3',
    name: 'Mike Chen',
    email: 'mike@example.com',
    avatar: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Soccer player | Coach | Sports enthusiast',
    followers: 832,
    following: 347,
  },
  {
    id: 'user4',
    name: 'Emma Lee',
    email: 'emma@example.com',
    avatar: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Sports lover | Soccer enthusiast | Weekend warrior',
    followers: 532,
    following: 247,
  },
];

// Mock user locations and sports - in a real app, this would come from your API
const USER_PROFILES = {
  'user2': {
    location: 'Los Angeles, USA',
    sports: migrateSportsToEmoji(['Yoga', 'Pilates', 'Running']),
  },
  'user3': {
    location: 'Madrid, Spain',
    sports: migrateSportsToEmoji(['Soccer', 'Running', 'Gym']),
  },
  'user4': {
    location: 'London, UK',
    sports: migrateSportsToEmoji(['Soccer', 'Tennis']),
  },
};

export default function OtherUserProfileScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { addEvent } = useEvents();
  const { getUserPosts } = usePosts();
  const { getUser, followUser, unfollowUser } = useUsers();
  const { user: currentUser } = useAuth();
  
  const [activeTab, setActiveTab] = useState('posts');
  const [isContentModalVisible, setIsContentModalVisible] = useState(false);
  const [isPostModalVisible, setIsPostModalVisible] = useState(false);
  const [isEventModalVisible, setIsEventModalVisible] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  
  // Find the user by ID
  const user = getUser(id as string);
  const userProfile = USER_PROFILES[id as keyof typeof USER_PROFILES];
  
  useEffect(() => {
    if (user) {
      setFollowerCount(user.followers);
      // In a real app, you would check if the current user is following this user
      setIsFollowing(false);
    }
  }, [user]);

  if (!user || !userProfile) {
    return (
      <View style={[
        styles.container,
        {
          paddingTop: insets.top,
          backgroundColor: isDark ? '#000' : '#fff'
        }
      ]}>
        <AppHeader title="Profile" showBackButton />
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: isDark ? '#fff' : '#000' }]}>
            User not found
          </Text>
        </View>
      </View>
    );
  }
  
  // Filter events where the user is the creator
  const userEvents = MOCK_EVENTS.filter(event => event.creator.id === user.id);
  
  // Get posts made by the user
  const userPosts = getUserPosts(user.id);

  const handleCreatePost = (newPost: Post) => {
    setIsPostModalVisible(false);
  };

  const handleCreateEvent = (newEvent) => {
    addEvent(newEvent);
    setIsEventModalVisible(false);
  };

  const handleFollowToggle = () => {
    if (!currentUser || !user) return;
    
    const newFollowingState = !isFollowing;
    setIsFollowing(newFollowingState);
    setFollowerCount(prev => newFollowingState ? prev + 1 : prev - 1);
    
    // Update follow counts in storage
    if (newFollowingState) {
      followUser(user.id, currentUser.id);
    } else {
      unfollowUser(user.id, currentUser.id);
    }
  };

  const handleMessage = () => {
    router.push(`/messages/${user.id}`);
  };

  return (
    <View style={[
      styles.container,
      {
        paddingTop: insets.top,
        backgroundColor: isDark ? '#000' : '#fff'
      }
    ]}>
      <AppHeader title="Profile" showBackButton />
      
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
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
                  {followerCount}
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
          
          {/* Location and Sports Display */}
          <View style={styles.selectionRow}>
            <View style={[styles.infoButton, { backgroundColor: isDark ? '#1a1a1a' : '#f8f9fa' }]}>
              <MapPin size={16} color="#00A651" />
              <Text style={[styles.infoText, { color: isDark ? '#fff' : '#000' }]}>
                {userProfile.location}
              </Text>
            </View>
            
            <View style={[styles.infoButton, { backgroundColor: isDark ? '#1a1a1a' : '#f8f9fa' }]}>
              <Trophy size={16} color="#00A651" />
              <Text style={[styles.infoText, { color: isDark ? '#fff' : '#000' }]}>
                {userProfile.sports.join(', ')}
              </Text>
            </View>
          </View>
          
          {/* Follow and Message Buttons */}
          <View style={styles.actionButtonsRow}>
            <TouchableOpacity 
              style={[
                styles.followButton,
                { 
                  backgroundColor: isFollowing ? (isDark ? '#333' : '#f0f2f5') : '#00A651',
                  borderColor: isFollowing ? (isDark ? '#444' : '#ddd') : '#00A651',
                }
              ]}
              onPress={handleFollowToggle}
            >
              <Text style={[
                styles.followButtonText,
                { color: isFollowing ? (isDark ? '#fff' : '#000') : '#fff' }
              ]}>
                {isFollowing ? 'Following' : 'Follow'}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.messageButton,
                { 
                  backgroundColor: isDark ? '#333' : '#f0f2f5',
                  borderColor: isDark ? '#444' : '#ddd',
                }
              ]}
              onPress={handleMessage}
            >
              <MessageCircle size={18} color={isDark ? '#fff' : '#000'} />
              <Text style={[
                styles.messageButtonText,
                { color: isDark ? '#fff' : '#000' }
              ]}>
                Message
              </Text>
            </TouchableOpacity>
          </View>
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
                  No posts yet
                </Text>
              </View>
            )
          )}
          {activeTab === 'events' && (
            userEvents.length > 0 ? (
              <EventsList events={userEvents} />
            ) : (
              <View style={styles.emptyState}>
                <Text style={[styles.emptyStateText, { color: isDark ? '#999' : '#666' }]}>
                  No events yet
                </Text>
              </View>
            )
          )}
        </View>
      </ScrollView>

      {/* Floating Action Button */}
      <FAButton 
        icon={<Plus color="#fff" size={26} />} 
        onPress={() => setIsContentModalVisible(true)}
        color="#00A651"
      />

      {/* Modals */}
      <ContentCreationModal 
        visible={isContentModalVisible}
        onClose={() => setIsContentModalVisible(false)}
        onCreatePost={() => setIsPostModalVisible(true)}
        onCreateEvent={() => setIsEventModalVisible(true)}
      />

      <CreatePostModal 
        visible={isPostModalVisible}
        onClose={() => setIsPostModalVisible(false)}
        onSubmit={handleCreatePost}
      />

      <CreateEventModal 
        visible={isEventModalVisible}
        onClose={() => setIsEventModalVisible(false)}
        onSubmit={handleCreateEvent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 18,
    fontFamily: 'Inter-Regular',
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
  infoButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 166, 81, 0.2)',
  },
  infoText: {
    marginLeft: 6,
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    flex: 1,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  followButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  followButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
  },
  messageButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    gap: 6,
  },
  messageButtonText: {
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
});