import { useState, useEffect } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { useRouter } from 'expo-router';

import AppHeader from '@/components/common/AppHeader';
import NotificationItem from '@/components/notifications/NotificationItem';
import { MOCK_NOTIFICATIONS } from '@/data/mockData';
import { Notification } from '@/types/Notification';

export default function NotificationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  useEffect(() => {
    setNotifications(MOCK_NOTIFICATIONS);
  }, []);

  const handleNotificationPress = (notification: Notification) => {
    setNotifications(prev => 
      prev.map(n => 
        n.id === notification.id ? { ...n, read: true } : n
      )
    );
    
    switch (notification.type) {
      case 'like':
      case 'comment':
        router.push(`/post/${notification.relatedId}`);
        break;
      case 'follow':
        router.push(`/profile/${notification.userId}`);
        break;
      case 'event':
        router.push(`/event/${notification.relatedId}`);
        break;
      case 'message':
        router.push(`/messages/${notification.userId}`);
        break;
    }
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(n => ({ ...n, read: true }))
    );
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <View style={[
      styles.container,
      {
        paddingTop: insets.top,
        backgroundColor: isDark ? '#121212' : '#f8f9fa'
      }
    ]}>
      <AppHeader title="Notifications" showBackButton />
      
      <View style={styles.headerContainer}>
        <View style={styles.titleContainer}>
          <Text style={[
            styles.title,
            { color: isDark ? '#fff' : '#000' }
          ]}>Activity</Text>
          {unreadCount > 0 && (
            <View style={styles.badgeContainer}>
              <Text style={styles.badgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>
        
        {unreadCount > 0 && (
          <TouchableOpacity onPress={markAllAsRead}>
            <Text style={styles.markReadText}>Mark all as read</Text>
          </TouchableOpacity>
        )}
      </View>
      
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <NotificationItem 
            notification={item} 
            onPress={() => handleNotificationPress(item)}
          />
        )}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: 20 + insets.bottom }
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
  },
  badgeContainer: {
    marginLeft: 8,
    backgroundColor: '#00A651',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
  },
  markReadText: {
    color: '#00A651',
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
  },
  listContent: {
    flexGrow: 1,
  },
});