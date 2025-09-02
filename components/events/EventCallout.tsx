import React from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity } from 'react-native';
import { useColorScheme } from 'react-native';
import { Users, Calendar } from 'lucide-react-native';
import { Link } from 'expo-router';

import { Event } from '@/types/Event';

interface EventCalloutProps {
  event: Event;
}

export default function EventCallout({ event }: EventCalloutProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    
    return date.toLocaleDateString(undefined, options);
  };

  return (
    <View style={[
      styles.container,
      { backgroundColor: isDark ? '#1e1e1e' : '#fff' }
    ]}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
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
        
        <View style={styles.details}>
          <View style={styles.detailRow}>
            <Calendar size={16} color={isDark ? '#ccc' : '#666'} />
            <Text style={[
              styles.detailText,
              { color: isDark ? '#ccc' : '#666' }
            ]}>{formatDate(event.date)}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Users size={16} color={isDark ? '#ccc' : '#666'} />
            <Text style={[
              styles.detailText,
              { color: isDark ? '#ccc' : '#666' }
            ]}>{event.participants.length} / {event.maxParticipants} participants</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.footer}>
        <View style={styles.creatorInfo}>
          <Image source={{ uri: event.creator.avatar }} style={styles.avatar} />
          <Text style={[
            styles.creatorName,
            { color: isDark ? '#ccc' : '#666' }
          ]}>By {event.creator.name}</Text>
        </View>
        
        <Link href={`/event/${event.id}`} asChild>
          <TouchableOpacity style={styles.detailsButton}>
            <Text style={styles.detailsButtonText}>Details</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </View>
  );
}

// Helper function to get category color
function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    'Basketball': '#FF8B00',
    'Rugby': '#8B4513',
    'Soccer': '#36B37E',
    'Running': '#6554C0',
    'Walking': '#87CEEB',
    'Martial Arts': '#DC143C',
    'Tennis': '#00B8D9',
    'Ping Pong': '#FFD700',
    'Billiards': '#228B22',
    'Party': '#FF69B4',
    'Yoga': '#998DD9',
    'Pilates': '#DDA0DD',
    'Gym': '#F25022',
  };
  
  return colors[category] || '#8993A4';
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    marginBottom: 8,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    flex: 1,
  },
  categoryBadge: {
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: 4,
    marginLeft: 8,
  },
  categoryText: {
    color: '#fff',
    fontSize: 10,
    fontFamily: 'Inter-SemiBold',
  },
  details: {
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailText: {
    marginLeft: 8,
    fontSize: 12,
    fontFamily: 'Inter-Regular',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  creatorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 6,
  },
  creatorName: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
  },
  detailsButton: {
    backgroundColor: '#00A651',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  detailsButtonText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
  },
});