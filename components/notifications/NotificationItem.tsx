import React from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity } from 'react-native';
import { useColorScheme } from 'react-native';
import { Heart, MessageCircle, Users, Calendar } from 'lucide-react-native';

import { Notification } from '@/types/Notification';
import TimeAgo from '@/components/common/TimeAgo';

interface NotificationItemProps {
  notification: Notification;
  onPress: () => void;
}

export default function NotificationItem({ notification, onPress }: NotificationItemProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const getIcon = () => {
    switch (notification.type) {
      case 'like':
        return <Heart color="#FF5630" size={20} />;
      case 'comment':
        return <MessageCircle color="#00A651" size={20} />;
      case 'follow':
        return <Users color="#36B37E" size={20} />;
      case 'event':
        return <Calendar color="#FF8B00" size={20} />;
      case 'message':
        return <MessageCircle color="#00A651" size={20} />;
      default:
        return null;
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { backgroundColor: notification.read ? 'transparent' : (isDark ? 'rgba(0, 166, 81, 0.1)' : 'rgba(0, 166, 81, 0.05)') }
      ]}
      onPress={onPress}
    >
      <View style={styles.iconContainer}>
        {getIcon()}
      </View>
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Image source={{ uri: notification.userAvatar }} style={styles.avatar} />
          <View style={styles.textContainer}>
            <Text style={[
              styles.message,
              { color: isDark ? '#fff' : '#000' }
            ]}>
              <Text style={styles.username}>{notification.userName}</Text> {notification.message}
            </Text>
            <TimeAgo timestamp={notification.timestamp} />
          </View>
        </View>
        
        {notification.previewText && (
          <Text 
            style={[
              styles.previewText,
              { color: isDark ? '#ccc' : '#666' }
            ]}
            numberOfLines={1}
          >
            {notification.previewText}
          </Text>
        )}
      </View>
      
      {!notification.read && (
        <View style={styles.unreadIndicator} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  iconContainer: {
    marginRight: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  message: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    marginBottom: 4,
  },
  username: {
    fontFamily: 'Inter-SemiBold',
  },
  previewText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    marginLeft: 48,
  },
  unreadIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#00A651',
    alignSelf: 'center',
    marginLeft: 8,
  },
});