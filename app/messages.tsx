import { useState, useEffect } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { useRouter } from 'expo-router';
import { Search } from 'lucide-react-native';

import AppHeader from '@/components/common/AppHeader';
import TimeAgo from '@/components/common/TimeAgo';
import { MOCK_CONVERSATIONS } from '@/data/mockMessages';
import { Conversation } from '@/types/Message';

export default function MessagesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const [conversations, setConversations] = useState<Conversation[]>([]);

  useEffect(() => {
    setConversations(MOCK_CONVERSATIONS);
  }, []);

  const handleConversationPress = (conversation: Conversation) => {
    const otherUser = conversation.participants.find(p => p.id !== 'user1');
    if (otherUser) {
      router.push(`/messages/${otherUser.id}`);
    }
  };

  const renderConversationItem = ({ item }: { item: Conversation }) => {
    const otherUser = item.participants.find(p => p.id !== 'user1');
    if (!otherUser) return null;

    return (
      <TouchableOpacity
        style={[
          styles.conversationItem,
          { backgroundColor: isDark ? '#1e1e1e' : '#fff' }
        ]}
        onPress={() => handleConversationPress(item)}
      >
        <View style={styles.avatarContainer}>
          <Image source={{ uri: otherUser.avatar }} style={styles.avatar} />
          {item.unreadCount > 0 && (
            <View style={styles.onlineIndicator} />
          )}
        </View>
        
        <View style={styles.conversationContent}>
          <View style={styles.conversationHeader}>
            <Text style={[
              styles.userName,
              { color: isDark ? '#fff' : '#000' }
            ]}>{otherUser.name}</Text>
            <TimeAgo timestamp={item.lastMessage.timestamp} />
          </View>
          
          <View style={styles.messagePreview}>
            <Text 
              style={[
                styles.lastMessage,
                { 
                  color: isDark ? '#ccc' : '#666',
                  fontWeight: item.unreadCount > 0 ? '600' : '400'
                }
              ]}
              numberOfLines={1}
            >
              {item.lastMessage.senderId === 'user1' ? 'You: ' : ''}{item.lastMessage.text}
            </Text>
            {item.unreadCount > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadCount}>{item.unreadCount}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[
      styles.container,
      {
        paddingTop: insets.top,
        backgroundColor: isDark ? '#121212' : '#f8f9fa'
      }
    ]}>
      <AppHeader 
        title="Messages" 
        showBackButton
        rightActions={[
          <TouchableOpacity key="search">
            <Search color={isDark ? '#fff' : '#000'} size={24} />
          </TouchableOpacity>
        ]}
      />
      
      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        renderItem={renderConversationItem}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: 20 + insets.bottom }
        ]}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
  },
  conversationItem: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#00A651',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#00A651',
    borderWidth: 2,
    borderColor: '#fff',
  },
  conversationContent: {
    flex: 1,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  userName: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  messagePreview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMessage: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    flex: 1,
  },
  unreadBadge: {
    backgroundColor: '#00A651',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 8,
  },
  unreadCount: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
  },
});