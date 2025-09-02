import { useState, useRef, useEffect } from 'react';
import { StyleSheet, View, Text, FlatList, TextInput, TouchableOpacity, Image, KeyboardAvoidingView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Send, Users, Calendar } from 'lucide-react-native';

import AppHeader from '@/components/common/AppHeader';
import TimeAgo from '@/components/common/TimeAgo';
import { useForum } from '@/context/ForumContext';
import { useAuth } from '@/context/AuthContext';
import { ForumMessage } from '@/types/Forum';

export default function ForumChatScreen() {
  const { id } = useLocalSearchParams();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const flatListRef = useRef<FlatList>(null);
  
  const { user } = useAuth();
  const { getForum, sendMessage } = useForum();
  
  const [newMessage, setNewMessage] = useState('');
  
  const forum = getForum(id as string);
  
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !user || !forum) return;
    
    await sendMessage(
      forum.id,
      user.id,
      user.name,
      user.avatar,
      newMessage.trim()
    );
    
    setNewMessage('');
    
    // Scroll to bottom
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const renderMessage = ({ item }: { item: ForumMessage }) => {
    const isMyMessage = item.userId === user?.id;
    
    return (
      <View style={[
        styles.messageContainer,
        isMyMessage ? styles.myMessageContainer : styles.otherMessageContainer
      ]}>
        {!isMyMessage && (
          <Image source={{ uri: item.userAvatar }} style={styles.messageAvatar} />
        )}
        
        <View style={[
          styles.messageBubble,
          isMyMessage 
            ? [styles.myMessageBubble, { backgroundColor: '#00A651' }]
            : [styles.otherMessageBubble, { backgroundColor: isDark ? '#333' : '#f0f2f5' }]
        ]}>
          {!isMyMessage && (
            <Text style={[
              styles.senderName,
              { color: isDark ? '#ccc' : '#666' }
            ]}>
              {item.userName}
            </Text>
          )}
          <Text style={[
            styles.messageText,
            { color: isMyMessage ? '#fff' : (isDark ? '#fff' : '#000') }
          ]}>
            {item.text}
          </Text>
          <Text style={[
            styles.messageTime,
            { color: isMyMessage ? 'rgba(255,255,255,0.7)' : (isDark ? '#aaa' : '#666') }
          ]}>
            <TimeAgo timestamp={item.timestamp} />
          </Text>
        </View>
      </View>
    );
  };

  if (!forum) {
    return (
      <View style={styles.container}>
        <AppHeader title="Forum" showBackButton />
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: isDark ? '#fff' : '#000' }]}>
            Forum not found
          </Text>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={[
        styles.container,
        { backgroundColor: isDark ? '#000' : '#fff' }
      ]}
      behavior="padding"
    >
      <View style={{ paddingTop: insets.top }}>
        <AppHeader 
          title={forum.title}
          showBackButton
        />
      </View>
      
      {/* Forum Info Header */}
      <View style={[
        styles.forumHeader,
        { 
          backgroundColor: isDark ? '#1e1e1e' : '#fff',
          borderBottomColor: isDark ? '#333' : '#e1e5e9'
        }
      ]}>
        <View style={styles.forumInfo}>
          <Text style={[
            styles.forumTitle,
            { color: isDark ? '#fff' : '#000' }
          ]}>{forum.title}</Text>
          <Text style={[
            styles.forumDescription,
            { color: isDark ? '#ccc' : '#666' }
          ]}>{forum.description}</Text>
        </View>
        
        <View style={styles.forumStats}>
          <View style={styles.statRow}>
            <Users size={16} color={isDark ? '#999' : '#666'} />
            <Text style={[
              styles.statText,
              { color: isDark ? '#999' : '#666' }
            ]}>{forum.participants} participants</Text>
          </View>
          
          <View style={styles.statRow}>
            <Calendar size={16} color={isDark ? '#999' : '#666'} />
            <Text style={[
              styles.statText,
              { color: isDark ? '#999' : '#666' }
            ]}>
              <TimeAgo timestamp={forum.createdAt} />
            </Text>
          </View>
        </View>
      </View>
      
      <FlatList
        ref={flatListRef}
        data={forum.messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={[
          styles.messagesContainer,
          { paddingBottom: 20 }
        ]}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
      />
      
      <View style={[
        styles.inputContainer,
        { 
          backgroundColor: isDark ? '#1e1e1e' : '#fff',
          paddingBottom: insets.bottom + 10,
          borderTopColor: isDark ? '#333' : '#e1e5e9'
        }
      ]}>
        <TextInput
          style={[
            styles.textInput,
            { 
              color: isDark ? '#fff' : '#000',
              backgroundColor: isDark ? '#333' : '#f0f2f5'
            }
          ]}
          placeholder="Type a message..."
          placeholderTextColor={isDark ? '#999' : '#666'}
          value={newMessage}
          onChangeText={setNewMessage}
          multiline
          maxLength={1000}
        />
        
        <TouchableOpacity 
          style={[
            styles.sendButton,
            { 
              backgroundColor: '#00A651',
              opacity: newMessage.trim() ? 1 : 0.5 
            }
          ]}
          onPress={handleSendMessage}
          disabled={!newMessage.trim()}
        >
          <Send color="#fff" size={20} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 18,
    fontFamily: 'Inter-Regular',
  },
  forumHeader: {
    padding: 16,
    borderBottomWidth: 1,
  },
  forumInfo: {
    marginBottom: 12,
  },
  forumTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    marginBottom: 4,
  },
  forumDescription: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    lineHeight: 20,
  },
  forumStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
  },
  messagesContainer: {
    padding: 16,
    flexGrow: 1,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-end',
  },
  myMessageContainer: {
    justifyContent: 'flex-end',
  },
  otherMessageContainer: {
    justifyContent: 'flex-start',
  },
  messageAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#00A651',
  },
  messageBubble: {
    maxWidth: '75%',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  myMessageBubble: {
    borderBottomRightRadius: 6,
  },
  otherMessageBubble: {
    borderBottomLeftRadius: 6,
  },
  senderName: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    marginBottom: 2,
  },
  messageText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    lineHeight: 22,
  },
  messageTime: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    marginTop: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  textInput: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 12,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    maxHeight: 100,
    minHeight: 40,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00A651',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
});