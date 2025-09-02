import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { MapPin } from 'lucide-react-native';

import { Event } from '@/types/Event';

interface EventMarkerProps {
  event: Event;
}

export default function EventMarker({ event }: EventMarkerProps) {
  return (
    <View style={styles.container}>
      <View style={[
        styles.marker,
        { backgroundColor: getCategoryColor(event.category) }
      ]}>
        <MapPin color="#fff" size={16} />
      </View>
      <View style={styles.title}>
        <Text style={styles.titleText} numberOfLines={1}>
          {event.title}
        </Text>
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
    alignItems: 'center',
  },
  marker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  title: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginTop: 4,
    maxWidth: 100,
  },
  titleText: {
    color: '#fff',
    fontSize: 10,
    fontFamily: 'Inter-SemiBold',
    textAlign: 'center',
  },
});