import React from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity } from 'react-native';
import { useColorScheme } from 'react-native';
import { MessageCircle, Users, Calendar } from 'lucide-react-native';

import { Forum } from '@/types/Forum';
import TimeAgo from '@/components/common/TimeAgo';

interface ForumListItemProps {
  forum: Forum;
  onPress?: () => void;
}

export default function ForumListItem({ forum, onPress }: ForumListItemProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const getCategoryColor = (category: string): string => {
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
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { backgroundColor: isDark ? '#1e1e1e' : '#fff' }
      ]}
      onPress={onPress}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={[
              styles.title,
              { color: isDark ? '#fff' : '#000' }
            ]}>{forum.title}</Text>
            
            <View style={[
              styles.categoryBadge,
              { backgroundColor: getCategoryColor(forum.category) }
            ]}>
              <Text style={styles.categoryText}>{forum.category}</Text>
            </View>
          </View>
          
          <View style={styles.creatorInfo}>
            <Image source={{ uri: forum.creator.avatar }} style={styles.creatorAvatar} />
            <Text style={[
              styles.creatorName,
              { color: isDark ? '#ccc' : '#666' }
            ]}>by {forum.creator.name}</Text>
          </View>
        </View>
        
        <Text 
          style={[
            styles.description,
            { color: isDark ? '#ccc' : '#666' }
          ]}
          numberOfLines={2}
        >
          {forum.description}
        </Text>
        
        {forum.lastMessage && (
          <View style={[
            styles.lastMessageContainer,
            { backgroundColor: isDark ? '#333' : '#f8f9fa' }
          ]}>
            <MessageCircle size={14} color={isDark ? '#999' : '#666'} />
            <Text 
              style={[
                styles.lastMessageText,
                { color: isDark ? '#ccc' : '#666' }
              ]}
              numberOfLines={1}
            >
              {forum.lastMessage.userName}: {forum.lastMessage.text}
            </Text>
          </View>
        )}
        
        <View style={styles.footer}>
          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Users size={16} color={isDark ? '#999' : '#666'} />
              <Text style={[
                styles.statText,
                { color: isDark ? '#999' : '#666' }
              ]}>{forum.participants}</Text>
            </View>
            
            <View style={styles.statItem}>
              <MessageCircle size={16} color={isDark ? '#999' : '#666'} />
              <Text style={[
                styles.statText,
                { color: isDark ? '#999' : '#666' }
              ]}>{forum.messages.length}</Text>
            </View>
          </View>
          
          <TimeAgo timestamp={forum.lastMessage?.timestamp || forum.createdAt} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    marginBottom: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  content: {
    flex: 1,
  },
  header: {
    marginBottom: 12,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    flex: 1,
    marginRight: 8,
  },
  categoryBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  categoryText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
  },
  creatorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  creatorAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 6,
  },
  creatorName: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
  },
  description: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    lineHeight: 20,
    marginBottom: 12,
  },
  lastMessageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
    marginBottom: 12,
    gap: 6,
  },
  lastMessageText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stats: {
    flexDirection: 'row',
    gap: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
  },
});