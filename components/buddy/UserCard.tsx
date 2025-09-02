import React from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity, Dimensions } from 'react-native';
import { useColorScheme } from 'react-native';
import { MapPin, Trophy, Users } from 'lucide-react-native';

import { User } from '@/types/User';

interface UserProfile {
  location: string;
  sports: string[];
  gender: string;
  distance: number;
}

interface UserCardProps {
  user: User;
  profile?: UserProfile;
  onPress: () => void;
}

const { width: screenWidth } = Dimensions.get('window');
const cardWidth = (screenWidth - 48) / 2; // 2 columns with padding

export default function UserCard({ user, profile, onPress }: UserCardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const formatDistance = (distance: number): string => {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m away`;
    } else if (distance < 100) {
      return `${Math.round(distance)}km away`;
    } else {
      return `${Math.round(distance / 100) * 100}km+ away`;
    }
  };

  const getSportColor = (sport: string): string => {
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
    
    return colors[sport] || '#8993A4';
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { 
          backgroundColor: isDark ? '#1e1e1e' : '#fff',
          width: cardWidth,
        }
      ]}
      onPress={onPress}
    >
      {/* User Avatar */}
      <View style={styles.avatarContainer}>
        <Image source={{ uri: user.avatar }} style={styles.avatar} />
        {profile && (
          <View style={[
            styles.genderBadge,
            { backgroundColor: profile.gender === 'Male' ? '#4A90E2' : '#E24A90' }
          ]}>
            <Text style={styles.genderText}>
              {profile.gender === 'Male' ? 'M' : 'F'}
            </Text>
          </View>
        )}
      </View>

      {/* User Info */}
      <View style={styles.userInfo}>
        <Text 
          style={[
            styles.userName,
            { color: isDark ? '#fff' : '#000' }
          ]}
          numberOfLines={1}
        >
          {user.name}
        </Text>
        
        <Text 
          style={[
            styles.userBio,
            { color: isDark ? '#ccc' : '#666' }
          ]}
          numberOfLines={2}
        >
          {user.bio}
        </Text>
      </View>

      {/* Location */}
      {profile && (
        <View style={styles.locationContainer}>
          <MapPin size={14} color={isDark ? '#999' : '#666'} />
          <Text 
            style={[
              styles.locationText,
              { color: isDark ? '#999' : '#666' }
            ]}
            numberOfLines={1}
          >
            {formatDistance(profile.distance)}
          </Text>
        </View>
      )}

      {/* Sports */}
      {profile && profile.sports.length > 0 && (
        <View style={styles.sportsContainer}>
          <Trophy size={14} color="#00A651" />
          <View style={styles.sportsChips}>
            {profile.sports.slice(0, 2).map((sport, index) => (
              <View 
                key={index}
                style={[
                  styles.sportChip,
                  { backgroundColor: getSportColor(sport) }
                ]}
              >
                <Text style={styles.sportChipText}>{sport}</Text>
              </View>
            ))}
            {profile.sports.length > 2 && (
              <Text style={[
                styles.moreSports,
                { color: isDark ? '#999' : '#666' }
              ]}>
                +{profile.sports.length - 2}
              </Text>
            )}
          </View>
        </View>
      )}

      {/* Followers */}
      <View style={styles.followersContainer}>
        <Users size={14} color={isDark ? '#999' : '#666'} />
        <Text style={[
          styles.followersText,
          { color: isDark ? '#999' : '#666' }
        ]}>
          {user.followers} followers
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(0, 166, 81, 0.1)',
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 12,
    position: 'relative',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 3,
    borderColor: '#00A651',
  },
  genderBadge: {
    position: 'absolute',
    bottom: -2,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  genderText: {
    color: '#fff',
    fontSize: 10,
    fontFamily: 'Inter-Bold',
  },
  userInfo: {
    marginBottom: 8,
  },
  userName: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    textAlign: 'center',
    marginBottom: 4,
  },
  userBio: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    lineHeight: 16,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  locationText: {
    marginLeft: 4,
    fontSize: 12,
    fontFamily: 'Inter-Regular',
  },
  sportsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  sportsChips: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 4,
    flexWrap: 'wrap',
  },
  sportChip: {
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 8,
    marginRight: 4,
    marginBottom: 2,
  },
  sportChipText: {
    color: '#fff',
    fontSize: 10,
    fontFamily: 'Inter-SemiBold',
  },
  moreSports: {
    fontSize: 10,
    fontFamily: 'Inter-Regular',
  },
  followersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  followersText: {
    marginLeft: 4,
    fontSize: 12,
    fontFamily: 'Inter-Regular',
  },
});