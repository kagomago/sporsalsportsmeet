import React from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity } from 'react-native';
import { useColorScheme } from 'react-native';
import { Heart } from 'lucide-react-native';
import { Link } from 'expo-router';

import TimeAgo from '@/components/common/TimeAgo';
import { Comment } from '@/types/Comment';

interface CommentItemProps {
  comment: Comment;
  onLike: () => void;
}

export default function CommentItem({ comment, onLike }: CommentItemProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View style={styles.container}>
      <Link href={`/profile/${comment.user.id}`} asChild>
        <TouchableOpacity>
          <Image source={{ uri: comment.user.avatar }} style={styles.avatar} />
        </TouchableOpacity>
      </Link>
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Link href={`/profile/${comment.user.id}`} asChild>
            <TouchableOpacity>
              <Text style={[
                styles.username,
                { color: isDark ? '#fff' : '#000' }
              ]}>{comment.user.name}</Text>
            </TouchableOpacity>
          </Link>
          <TimeAgo timestamp={comment.timestamp} />
        </View>
        
        <Text style={[
          styles.text,
          { color: isDark ? '#fff' : '#000' }
        ]}>{comment.text}</Text>
        
        <View style={styles.footer}>
          <TouchableOpacity onPress={onLike} style={styles.likeButton}>
            <Heart 
              size={14}
              color={comment.isLiked ? '#FF3B30' : (isDark ? '#999' : '#666')}
              fill={comment.isLiked ? '#FF3B30' : 'none'}
            />
            {comment.likes > 0 && (
              <Text style={styles.likesCount}>{comment.likes}</Text>
            )}
          </TouchableOpacity>
          
          <TouchableOpacity>
            <Text style={styles.replyButton}>Reply</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  username: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    marginRight: 8,
  },
  text: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  likesCount: {
    marginLeft: 4,
    fontSize: 12,
    color: '#8E8E93',
  },
  replyButton: {
    fontSize: 12,
    color: '#8E8E93',
  },
});