import { useState, useRef, useEffect } from 'react';
import { StyleSheet, View, Text, Image, ScrollView, TouchableOpacity, Platform, Dimensions, Share } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Share2, MapPin, Users, Calendar, ExternalLink } from 'lucide-react-native';
import MapView, { Marker } from 'react-native-maps';
import { Linking } from 'react-native';
import { MessageCircle } from 'lucide-react-native';
import { MOCK_EVENTS } from '@/data/mockData';
import AppHeader from '@/components/common/AppHeader';
import { useEvents } from '@/context/EventsContext';
import { useEventChat } from '@/context/EventChatContext';
import { useAuth } from '@/context/AuthContext';

const { width } = Dimensions.get('window');

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { events } = useEvents();
  const { joinEventChat, isUserInEventChat } = useEventChat();
  const { user } = useAuth();
  
  // First try to find in context events (includes newly created ones), then fallback to mock events
  const event = events.find(e => e.id === id) || MOCK_EVENTS.find(e => e.id === id);
  
  const [hasJoined, setHasJoined] = useState(false);
  
  useEffect(() => {
    if (event && user) {
      // Check if user is the creator or has joined the event
      const isCreator = event.creator.id === user.id;
      const isParticipant = event.participants.some(p => p.id === user.id);
      const isInChat = isUserInEventChat(event.id, user.id);
      
      setHasJoined(isCreator || isParticipant || isInChat);
    }
  }, [event, user, isUserInEventChat]);
  
  console.log('Looking for event with ID:', id);
  console.log('Available events:', events.map(e => ({ id: e.id, title: e.title })));
  console.log('Found event:', event ? event.title : 'Not found');
  
  const mapRef = useRef<any>(null);
  if (!event) {
    return (
      <View style={styles.container}>
        <View style={{ paddingTop: insets.top }}>
          <AppHeader title="Event Details" showBackButton />
        </View>
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: isDark ? '#fff' : '#000' }]}>
            Event not found
          </Text>
        </View>
      </View>
    );
  }

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this event: ${event.title}`,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return date.toLocaleDateString(undefined, options);
  };

  const openInMaps = () => {
    const { latitude, longitude } = event.location;
    const label = encodeURIComponent(event.title);
    
    let url;
    if (Platform.OS === 'ios') {
      url = `maps:0,0?q=${latitude},${longitude}(${label})`;
    } else {
      url = `geo:0,0?q=${latitude},${longitude}(${label})`;
    }
    
    Linking.canOpenURL(url).then(supported => {
      if (supported) {
        Linking.openURL(url);
      } else {
        // Fallback to Google Maps web
        const webUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
        Linking.openURL(webUrl);
      }
    });
  };
  
  const handleJoinEvent = async () => {
    if (!user || !event) return;
    
    // Join the event chat
    await joinEventChat(event.id, user.id);
    setHasJoined(true);
  };
  
  const handleGroupChat = () => {
    if (!event) return;
    router.push(`/event-chat/${event.id}`);
  };

  return (
    <View style={[
      styles.container,
      { backgroundColor: isDark ? '#000' : '#fff' }
    ]}>
      <View style={{ paddingTop: insets.top }}>
        <AppHeader 
          title="Event Details" 
          showBackButton
          rightActions={[
            <TouchableOpacity key="share" onPress={handleShare}>
              <Share2 color={isDark ? '#fff' : '#000'} size={24} />
            </TouchableOpacity>
          ]}
        />
      </View>
      
      <ScrollView 
        style={styles.content}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 100 }
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[
          styles.card,
          { backgroundColor: isDark ? '#1a1a1a' : '#fff' }
        ]}>
          <View style={styles.header}>
            <Text style={[
              styles.title,
              { color: isDark ? '#fff' : '#000' }
            ]}>{event.title}</Text>
            
            <View style={[
              styles.categoryBadge,
              { backgroundColor: getCategoryColor(event.category) }
            ]}>
              <Text style={styles.categoryText}>{event.category}</Text>
            </View>
          </View>
          
          <View style={styles.detailsContainer}>
            <View style={styles.detailRow}>
              <Calendar size={20} color={isDark ? '#ccc' : '#666'} />
              <Text style={[
                styles.detailText,
                { color: isDark ? '#ccc' : '#666' }
              ]}>{formatDate(event.date)}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <MapPin size={20} color={isDark ? '#ccc' : '#666'} />
              <Text style={[
                styles.detailText,
                { color: isDark ? '#ccc' : '#666' }
              ]}>{event.locationName}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Users size={20} color={isDark ? '#ccc' : '#666'} />
              <Text style={[
                styles.detailText,
                { color: isDark ? '#ccc' : '#666' }
              ]}>{event.participants.length} / {event.maxParticipants} participants</Text>
            </View>
          </View>
          
          {event.description && (
            <Text style={[
              styles.description,
              { color: isDark ? '#fff' : '#000' }
            ]}>{event.description}</Text>
          )}
        </View>
        
        <View style={[
          styles.mapCard,
          { backgroundColor: isDark ? '#1a1a1a' : '#fff' }
        ]}>
          <Text style={[
            styles.sectionTitle,
            { color: isDark ? '#fff' : '#000' }
          ]}>Location</Text>
          
          <View style={styles.mapContainer}>
            <MapView
              ref={mapRef}
              style={styles.map}
              provider="google"
              initialRegion={{
                latitude: event.location.latitude,
                longitude: event.location.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
            >
              <Marker coordinate={event.location} />
            </MapView>
          </View>
          
          <TouchableOpacity 
            style={styles.viewInMapsButton}
            onPress={openInMaps}
          >
            <ExternalLink size={18} color="#00A651" />
            <Text style={styles.viewInMapsText}>View in Maps</Text>
          </TouchableOpacity>
        </View>
        
        <View style={[
          styles.organizerCard,
          { backgroundColor: isDark ? '#1a1a1a' : '#fff' }
        ]}>
          <Text style={[
            styles.sectionTitle,
            { color: isDark ? '#fff' : '#000' }
          ]}>Organizer</Text>
          
          <View style={styles.organizerItem}>
            <Image source={{ uri: event.creator.avatar }} style={styles.participantAvatar} />
            <Text style={[
              styles.participantName,
              { color: isDark ? '#fff' : '#000' }
            ]}>{event.creator.name}</Text>
          </View>
        </View>
        
        <View style={[
          styles.participantsCard,
          { backgroundColor: isDark ? '#1a1a1a' : '#fff' }
        ]}>
          <Text style={[
            styles.sectionTitle,
            { color: isDark ? '#fff' : '#000' }
          ]}>Participants</Text>
          
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.participantsContainer}
          >
            {event.participants.map((participant) => (
              <View key={participant.id} style={styles.participantItem}>
                <Image source={{ uri: participant.avatar }} style={styles.participantAvatar} />
                <Text style={[
                  styles.participantName,
                  { color: isDark ? '#fff' : '#000' }
                ]}>{participant.name}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
      
      <View style={[
        styles.footer,
        { 
          backgroundColor: isDark ? '#1a1a1a' : '#fff',
          paddingBottom: insets.bottom + 16
        }
      ]}>
        {hasJoined ? (
          <TouchableOpacity 
            style={styles.groupChatButton}
            onPress={handleGroupChat}
          >
            <MessageCircle color="#fff" size={20} />
            <Text style={styles.groupChatButtonText}>Group Chat</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={[
              styles.joinButton,
              event.participants.length >= event.maxParticipants && styles.disabledButton
            ]}
            onPress={handleJoinEvent}
            disabled={event.participants.length >= event.maxParticipants}
          >
            <Text style={styles.joinButtonText}>
              {event.participants.length >= event.maxParticipants ? 'Event Full' : 'Join Event'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

// Helper function to get category color
function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    '🏀 Basketball': '#FF8B00',
    '🏈 Rugby': '#8B4513',
    '⚽ Soccer': '#36B37E',
    '🏃 Running': '#6554C0',
    '🚶 Walking': '#87CEEB',
    '🥋 Martial Arts': '#DC143C',
    '🎾 Tennis': '#00B8D9',
    '🏓 Ping Pong': '#FFD700',
    '🎱 Billiards': '#228B22',
    '🎉 Party': '#FF69B4',
    '🧘 Yoga': '#998DD9',
    '🤸 Pilates': '#DDA0DD',
    '💪 Gym': '#F25022',
  };
  
  return colors[category] || '#8993A4';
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
  content: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  card: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    flex: 1,
  },
  categoryBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    marginLeft: 8,
  },
  categoryText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
  },
  detailsContainer: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    marginLeft: 8,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
  },
  description: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    lineHeight: 24,
  },
  mapCard: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    marginBottom: 16,
  },
  mapContainer: {
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
  },
  map: {
    flex: 1,
  },
  viewInMapsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 12,
    backgroundColor: 'rgba(0, 166, 81, 0.1)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 166, 81, 0.3)',
  },
  viewInMapsText: {
    marginLeft: 8,
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#00A651',
  },
  organizerCard: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  organizerItem: {
    alignItems: 'center',
  },
  participantsCard: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  participantsContainer: {
    paddingVertical: 8,
  },
  participantItem: {
    alignItems: 'center',
    marginRight: 16,
  },
  participantAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginBottom: 4,
  },
  participantName: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  joinButton: {
    backgroundColor: '#00A651',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#999',
  },
  joinButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  groupChatButton: {
    backgroundColor: '#00A651',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  groupChatButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    marginLeft: 8,
  },
});