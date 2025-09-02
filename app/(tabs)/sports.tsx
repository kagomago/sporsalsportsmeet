import { useState, useRef } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, Dimensions, Alert, Pressable, FlatList, Modal, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { Search, Users, MessageCircle, Calendar, MapPin, Plus } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';

import EventMarker from '@/components/events/EventMarker';
import EventCallout from '@/components/events/EventCallout';
import FAButton from '@/components/common/FAButton';
import ContentCreationModal from '@/components/common/ContentCreationModal';
import CreatePostModal from '@/components/posts/CreatePostModal';
import CreateEventModal from '@/components/events/CreateEventModal';
import { useEvents } from '@/context/EventsContext';
import { Post } from '@/types/Post';
import { MOCK_POSTS, MOCK_EVENTS } from '@/data/mockData';

const { width: screenWidth } = Dimensions.get('window');

// Extended mock users for search
const ALL_USERS = [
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

export default function SportsScreen() {
  const router = useRouter();
  const mapRef = useRef<any>(null);
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { events, addEvent } = useEvents();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isContentModalVisible, setIsContentModalVisible] = useState(false);
  const [isPostModalVisible, setIsPostModalVisible] = useState(false);
  const [isEventModalVisible, setIsEventModalVisible] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Search functionality
  const searchResults = searchQuery.trim() ? {
    users: ALL_USERS.filter(user =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.bio.toLowerCase().includes(searchQuery.toLowerCase())
    ),
    posts: MOCK_POSTS.filter(post =>
      post.caption.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.user.name.toLowerCase().includes(searchQuery.toLowerCase())
    ),
    events: events.filter(event =>
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.category.toLowerCase().includes(searchQuery.toLowerCase())
    ),
  } : { users: [], posts: [], events: [] };

  const hasResults = searchResults.users.length > 0 || searchResults.posts.length > 0 || searchResults.events.length > 0;

  const handleEventPress = (event) => {
    setSelectedEvent(event);
    if (mapRef.current?.animateToRegion) {
      mapRef.current.animateToRegion({
        latitude: event.location.latitude,
        longitude: event.location.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 500);
    }
  };

  const handleMapPress = () => {
    if (selectedEvent) {
      setSelectedEvent(null);
    }
  };

  const handleCalloutPress = (e) => {
    e.stopPropagation();
  };

  const findUserLocation = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Permission to access location was denied');
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      if (mapRef.current?.animateToRegion) {
        mapRef.current.animateToRegion({
          latitude,
          longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }, 1000);
      }
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Error', 'Could not get your location. Please try again.');
    }
  };

  const handleCreatePost = (newPost: Post) => {
    setIsPostModalVisible(false);
  };

  const handleCreateEvent = (newEvent) => {
    console.log('Sports: Creating event:', newEvent.id);
    addEvent(newEvent);
    setIsEventModalVisible(false);
    
    // Navigate to the newly created event details page
    setTimeout(() => {
      router.push(`/event/${newEvent.id}`);
    }, 500);
  };

  const handleFindBuddy = () => {
    router.push('/find-buddy');
  };

  const handleSearchFocus = () => {
    setShowSearchResults(true);
  };

  const handleSearchBlur = () => {
    // Delay hiding results to allow for item selection
    setTimeout(() => setShowSearchResults(false), 200);
  };

  const handleUserPress = (user) => {
    setShowSearchResults(false);
    setSearchQuery('');
    if (user.id === 'user1') {
      router.push('/(tabs)/profile');
    } else {
      router.push(`/profile/${user.id}`);
    }
  };

  const handlePostPress = (post) => {
    setShowSearchResults(false);
    setSearchQuery('');
    router.push(`/post/${post.id}`);
  };

  const handleEventPressFromSearch = (event) => {
    setShowSearchResults(false);
    setSearchQuery('');
    router.push(`/event/${event.id}`);
  };

  const renderSearchResult = ({ item, type }) => {
    switch (type) {
      case 'user':
        return (
          <TouchableOpacity
            style={[styles.searchResultItem, { backgroundColor: isDark ? '#333' : '#f8f9fa' }]}
            onPress={() => handleUserPress(item)}
          >
            <View style={styles.searchResultContent}>
              <Text style={[styles.searchResultTitle, { color: isDark ? '#fff' : '#000' }]}>
                👤 {item.name}
              </Text>
              <Text style={[styles.searchResultSubtitle, { color: isDark ? '#ccc' : '#666' }]}>
                {item.bio}
              </Text>
            </View>
          </TouchableOpacity>
        );
      case 'post':
        return (
          <TouchableOpacity
            style={[styles.searchResultItem, { backgroundColor: isDark ? '#333' : '#f8f9fa' }]}
            onPress={() => handlePostPress(item)}
          >
            <View style={styles.searchResultContent}>
              <Text style={[styles.searchResultTitle, { color: isDark ? '#fff' : '#000' }]}>
                📝 {item.caption.substring(0, 50)}...
              </Text>
              <Text style={[styles.searchResultSubtitle, { color: isDark ? '#ccc' : '#666' }]}>
                by {item.user.name}
              </Text>
            </View>
          </TouchableOpacity>
        );
      case 'event':
        return (
          <TouchableOpacity
            style={[styles.searchResultItem, { backgroundColor: isDark ? '#333' : '#f8f9fa' }]}
            onPress={() => handleEventPressFromSearch(item)}
          >
            <View style={styles.searchResultContent}>
              <Text style={[styles.searchResultTitle, { color: isDark ? '#fff' : '#000' }]}>
                📅 {item.title}
              </Text>
              <Text style={[styles.searchResultSubtitle, { color: isDark ? '#ccc' : '#666' }]}>
                {item.category} • {item.locationName}
              </Text>
            </View>
          </TouchableOpacity>
        );
      default:
        return null;
    }
  };

  return (
    <View style={[
      styles.container,
      {
        paddingTop: insets.top,
        backgroundColor: isDark ? '#000' : '#fff'
      }
    ]}>
      {/* Large Sporsal Header */}
      <View style={styles.headerContainer}>
        <View style={styles.logoContainer}>
          <Image source={require('@/assets/images/logosporsal.png')} style={styles.logoImage} />
          <Text style={styles.logo}>Sporsal</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={[
          styles.searchBar,
          { backgroundColor: isDark ? '#1a1a1a' : '#f2f2f2' }
        ]}>
          <Search size={20} color={isDark ? '#999' : '#666'} />
          <TextInput
            style={[
              styles.searchInput,
              { color: isDark ? '#fff' : '#000' }
            ]}
            placeholder="Search users, posts, events..."
            placeholderTextColor={isDark ? '#999' : '#666'}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFocus={handleSearchFocus}
            onBlur={handleSearchBlur}
          />
        </View>
      </View>

      {/* Search Results */}
      {showSearchResults && searchQuery.trim() && (
        <View style={[
          styles.searchResultsContainer,
          { backgroundColor: isDark ? '#1a1a1a' : '#fff' }
        ]}>
          {hasResults ? (
            <FlatList
              data={[
                ...searchResults.users.map(item => ({ ...item, type: 'user' })),
                ...searchResults.posts.map(item => ({ ...item, type: 'post' })),
                ...searchResults.events.map(item => ({ ...item, type: 'event' })),
              ]}
              keyExtractor={(item) => `${item.type}-${item.id}`}
              renderItem={({ item }) => renderSearchResult({ item, type: item.type })}
              style={styles.searchResultsList}
              showsVerticalScrollIndicator={false}
              maxHeight={300}
            />
          ) : (
            <View 
              style={[
                styles.noResultsContainer,
                { bottom: 100 } // Position above the FAB button
              ]}
            >
              <Text style={[styles.noResultsText, { color: isDark ? '#999' : '#666' }]}>
                No results found for "{searchQuery}"
              </Text>
            </View>
          )}
        </View>
      )}

      {/* What would you like to do today? */}
      {!showSearchResults && (
        <>
          <Text style={[
            styles.sectionTitle,
            { color: isDark ? '#fff' : '#000' }
          ]}>What would you like to do today?</Text>

          {/* Action Buttons */}
          <View style={styles.actionsGrid}>
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: '#00A651' }]}
              onPress={handleFindBuddy}
            >
              <Users color="#fff" size={24} />
              <Text style={styles.actionButtonText}>Find{'\n'}Buddy</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: '#00A651' }]}
              onPress={() => router.push('/forum')}
            >
              <MessageCircle color="#fff" size={24} />
              <Text style={styles.actionButtonText}>Forum</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: '#00A651' }]}
              onPress={() => router.push('/events')}
            >
              <Calendar color="#fff" size={24} />
              <Text style={styles.actionButtonText}>Events</Text>
            </TouchableOpacity>
          </View>

          {/* Large Squared Map with Find Location Button */}
          <View style={[
            styles.mapContainer,
            { 
              marginBottom: 90 + insets.bottom
            }
          ]}>
            <MapView
              ref={mapRef}
              style={styles.map}
              provider="google"
              initialRegion={{
                latitude: 37.78825,
                longitude: -122.4324,
                latitudeDelta: 0.0922,
                longitudeDelta: 0.0421,
              }}
              showsUserLocation={true}
              showsCompass={true}
              onPress={handleMapPress}
            >
              {events.map((event) => (
                <Marker
                  key={event.id}
                  coordinate={event.location}
                  onPress={() => handleEventPress(event)}
                >
                  <EventMarker event={event} />
                </Marker>
              ))}
            </MapView>

            <TouchableOpacity 
              style={[
                styles.findLocationButton,
                { 
                  backgroundColor: isDark ? '#1a1a1a' : '#fff',
                }
              ]}
              onPress={findUserLocation}
            >
              <MapPin color="#00A651" size={24} />
            </TouchableOpacity>

            {selectedEvent && (
              <Pressable 
                style={styles.calloutContainer}
                onPress={handleCalloutPress}
              >
                <EventCallout event={selectedEvent} />
              </Pressable>
            )}
          </View>
        </>
      )}

      {/* Floating Action Button */}
      <FAButton 
        icon={<Plus color="#fff" size={26} />} 
        onPress={() => setIsContentModalVisible(true)}
        color="#00A651"
      />

      {/* Content Creation Modal */}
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

      {/* Create Post Modal */}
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

      {/* Create Event Modal */}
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
  headerContainer: {
    paddingBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 40,
    height: 40,
    marginRight: 12,
    resizeMode: 'contain',
  },
  logo: {
    fontSize: 48,
    fontFamily: 'Inter-Bold',
    color: '#00A651',
    fontWeight: '900',
    textAlign: 'center',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
  },
  searchResultsContainer: {
    position: 'absolute',
    top: 140,
    left: 20,
    right: 20,
    zIndex: 1000,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    maxHeight: 300,
  },
  searchResultsList: {
    maxHeight: 300,
  },
  searchResultItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  searchResultContent: {
    flex: 1,
  },
  searchResultTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    marginBottom: 4,
  },
  searchResultSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
  },
  noResultsContainer: {
    padding: 20,
    alignItems: 'center',
  },
  noResultsText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    marginHorizontal: 20,
    marginBottom: 16,
  },
  actionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  actionButton: {
    width: (screenWidth - 60) / 3,
    aspectRatio: 1,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    shadowColor: '#00A651',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  actionButtonText: {
    color: '#fff',
    marginTop: 8,
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    textAlign: 'center',
    lineHeight: 18,
  },
  mapContainer: {
    flex: 1,
    marginHorizontal: 20,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#00A651',
    shadowColor: '#00A651',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  findLocationButton: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00A651',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 10,
    borderWidth: 3,
    borderColor: 'rgba(0, 166, 81, 0.3)',
  },
  calloutContainer: {
    position: 'absolute',
    bottom: 100,
    left: 16,
    right: 16,
  },
});