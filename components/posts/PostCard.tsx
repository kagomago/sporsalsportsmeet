import React, { useState } from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity, Animated, Platform, KeyboardAvoidingView, Dimensions } from 'react-native';
import { useColorScheme } from 'react-native';
import { Heart, MessageCircle, Send } from 'lucide-react-native';
import { Link, useRouter } from 'expo-router';

import { Post } from '@/types/Post';
import { Comment } from '@/types/Comment';
import TimeAgo from '@/components/common/TimeAgo';
import CommentInput from './CommentInput';
import CommentItem from './CommentItem';
import { generateUniqueId } from '@/utils/helpers';
import { useAuth } from '@/context/AuthContext';
import { usePosts } from '@/context/PostsContext';

interface PostCardProps {
  post: Post;
}

const { width: screenWidth } = Dimensions.get('window');

export default function PostCard({ post }: PostCardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();
  const { user } = useAuth();
  const { likePost } = usePosts();
  
  const [isLiked, setIsLiked] = useState(post.isLiked);
  const [likesCount, setLikesCount] = useState(post.likes);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const heartScale = new Animated.Value(1);
  
  const toggleLike = () => {
    if (!user) return;
    
    setIsLiked(!isLiked);
    setLikesCount(prevCount => !isLiked ? prevCount + 1 : prevCount - 1);
    
    // Update in storage
    likePost(post.id, user.id);
    
    if (!isLiked) {
      Animated.sequence([
        Animated.timing(heartScale, {
          toValue: 1.3,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(heartScale, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  const handleComment = (text: string) => {
    if (!user) return;
    
    const newComment: Comment = {
      id: generateUniqueId(),
      user,
      text,
      timestamp: new Date().toISOString(),
      likes: 0,
      isLiked: false,
    };
    
    setComments([newComment, ...comments]);
    setShowComments(true);
  };

  const toggleCommentLike = (commentId: string) => {
    setComments(prevComments =>
      prevComments.map(comment =>
        comment.id === commentId
          ? {
              ...comment,
              isLiked: !comment.isLiked,
              likes: comment.isLiked ? comment.likes - 1 : comment.likes + 1,
            }
          : comment
      )
    );
  };

  const toggleCommentsVisibility = () => {
    if (comments.length === 0) {
      setShowComments(!showComments);
    } else {
      setShowComments(true);
    }
  };

  const handleUserPress = () => {
    // If it's the current user's post, navigate to their own profile
    if (user && post.user.id === user.id) {
      router.push('/(tabs)/profile');
    } else {
      router.push(`/profile/${post.user.id}`);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[
        styles.container,
        { backgroundColor: isDark ? '#000' : '#fff' }
      ]}
    >
      <View style={styles.header}>
        <TouchableOpacity style={styles.userInfo} onPress={handleUserPress}>
          <View style={styles.avatarContainer}>
            <Image source={{ uri: post.user.avatar }} style={styles.avatar} />
          </View>
          <View style={styles.userDetails}>
            <Text style={[
              styles.username,
              { color: isDark ? '#fff' : '#000' }
            ]}>{post.user.name}</Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.moreButton, { backgroundColor: isDark ? '#333' : '#f0f2f5' }]}>
          <Text style={[styles.moreButtonText, { color: isDark ? '#fff' : '#000' }]}>•••</Text>
        </TouchableOpacity>
      </View>
      
      {post.image && (
        <Image 
          source={{ uri: post.image }} 
          style={styles.postImage}
          resizeMode="cover"
        />
      )}
      
      <View style={styles.actionsContainer}>
        <View style={styles.leftActions}>
          <TouchableOpacity style={styles.actionButton} onPress={toggleLike}>
            <Animated.View style={{ transform: [{ scale: heartScale }] }}>
              <View style={[
                styles.actionBubble,
                { backgroundColor: isLiked ? 'rgba(255, 59, 48, 0.1)' : (isDark ? '#333' : '#f0f2f5') }
              ]}>
                <Heart 
                  color={isLiked ? '#FF3B30' : (isDark ? '#fff' : '#000')} 
                  fill={isLiked ? '#FF3B30' : 'none'} 
                  size={22}
                />
              </View>
            </Animated.View>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={toggleCommentsVisibility}
          >
            <View style={[
              styles.actionBubble,
              { backgroundColor: showComments ? 'rgba(0, 166, 81, 0.1)' : (isDark ? '#333' : '#f0f2f5') }
            ]}>
              <MessageCircle 
                color={showComments ? '#00A651' : (isDark ? '#fff' : '#000')} 
                size={22} 
              />
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <View style={[styles.actionBubble, { backgroundColor: isDark ? '#333' : '#f0f2f5' }]}>
              <Send color={isDark ? '#fff' : '#000'} size={22} />
            </View>
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.content}>
        {likesCount > 0 && (
          <Text style={[
            styles.likes,
            { color: isDark ? '#fff' : '#000' }
          ]}>{likesCount.toLocaleString()} likes</Text>
        )}
        
        <View style={styles.captionContainer}>
          <TouchableOpacity onPress={handleUserPress}>
            <Text style={[
              styles.username,
              { color: isDark ? '#fff' : '#000' }
            ]}>{post.user.name}</Text>
          </TouchableOpacity>
          <Text style={[
            styles.caption,
            { color: isDark ? '#fff' : '#000' }
          ]}> {post.caption}</Text>
        </View>
        
        <TimeAgo timestamp={post.timestamp} />
      </View>

      {showComments && (
        <View style={[
          styles.commentsSection,
          { backgroundColor: isDark ? '#000' : '#fff' }
        ]}>
          {comments.map(comment => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onLike={() => toggleCommentLike(comment.id)}
            />
          ))}
          <CommentInput onSubmit={handleComment} />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
    borderBottomWidth: Platform.OS === 'web' ? 0 : StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    shadowColor: '#00A651',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 2,
    borderColor: '#00A651',
  },
  userDetails: {
    flex: 1,
  },
  username: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
    fontWeight: '600',
  },
  moreButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  moreButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  postImage: {
    width: screenWidth,
    height: screenWidth,
    resizeMode: 'cover',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    marginRight: 12,
  },
  actionBubble: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00A651',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  likes: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
    marginBottom: 6,
    fontWeight: '600',
  },
  captionContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 6,
  },
  caption: {
    fontFamily: 'Inter-Regular',
    fontSize: 15,
    lineHeight: 22,
  },
  commentsSection: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0, 166, 81, 0.1)',
    paddingBottom: Platform.OS === 'ios' ? 20 : 0,
  },
});