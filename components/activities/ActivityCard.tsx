import React from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity } from 'react-native';
import { useColorScheme } from 'react-native';
import { MapPin, Users, Calendar } from 'lucide-react-native';
import { Link } from 'expo-router';

import { Activity } from '@/types/Activity';

interface ActivityCardProps {
  activity: Activity;
}

export default function ActivityCard({ activity }: ActivityCardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  return (
    <Link href={`/activity/${activity.id}`} asChild>
      <TouchableOpacity>
        <View style={[
          styles.container,
          { backgroundColor: isDark ? '#1e1e1e' : '#fff' }
        ]}>
          <Image source={{ uri: activity.image }} style={styles.image} />
          
          <View style={styles.content}>
            <View style={styles.header}>
              <Text style={[
                styles.title,
                { color: isDark ? '#fff' : '#000' }
              ]}>{activity.title}</Text>
              
              <View style={[
                styles.categoryBadge,
                { backgroundColor: getCategoryColor(activity.category) }
              ]}>
                <Text style={styles.categoryText}>{activity.category}</Text>
              </View>
            </View>
            
            <Text 
              style={[
                styles.description,
                { color: isDark ? '#ccc' : '#666' }
              ]}
              numberOfLines={2}
            >
              {activity.description}
            </Text>
            
            <View style={styles.details}>
              <View style={styles.detailItem}>
                <MapPin size={16} color={isDark ? '#ccc' : '#666'} />
                <Text style={[
                  styles.detailText,
                  { color: isDark ? '#ccc' : '#666' }
                ]}>{activity.location}</Text>
              </View>
              
              <View style={styles.detailItem}>
                <Users size={16} color={isDark ? '#ccc' : '#666'} />
                <Text style={[
                  styles.detailText,
                  { color: isDark ? '#ccc' : '#666' }
                ]}>{activity.participants} participants</Text>
              </View>
              
              <View style={styles.detailItem}>
                <Calendar size={16} color={isDark ? '#ccc' : '#666'} />
                <Text style={[
                  styles.detailText,
                  { color: isDark ? '#ccc' : '#666' }
                ]}>{formatDate(activity.date)}</Text>
              </View>
            </View>
            
            <TouchableOpacity style={styles.joinButton}>
              <Text style={styles.joinButtonText}>Join Activity</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Link>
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

// Helper function to format date
function formatDate(dateString: string): string {
  const options: Intl.DateTimeFormatOptions = { 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  
  return new Date(dateString).toLocaleDateString(undefined, options);
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  image: {
    width: '100%',
    height: 150,
    resizeMode: 'cover',
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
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
  description: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    marginBottom: 12,
  },
  details: {
    marginBottom: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailText: {
    marginLeft: 8,
    fontSize: 14,
    fontFamily: 'Inter-Regular',
  },
  joinButton: {
    backgroundColor: '#0066CC',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  joinButtonText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
  },
});