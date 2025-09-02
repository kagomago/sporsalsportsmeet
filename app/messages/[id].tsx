import { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, FlatList, TextInput, TouchableOpacity, Image, KeyboardAvoidingView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Send, Phone, Video } from 'lucide-react-native';

import AppHeader from '@/components/common/AppHeader';
import TimeAgo from '@/components/common/TimeAgo';
import { MOCK_MESSAGES, MOCK_USERS } from '@/data/mockMessages';
import { Message } from '@/types/Message';
import { generateUniqueId } from '@/utils/helpers';

export default function ChatScreen() {
  const { id } = useLocalSearchParams();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const flatListRef = useRef<FlatList>(null);
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  
  const otherUser = MOCK_USERS.find(user => user.id === id);
  
  useEffect(() => {
    // Filter messages for this conversation
    const conversationMessages = MOCK_MESSAGES.filter(
      msg => 
        (msg.senderId === 'user1' && msg.receiverId === id) ||
        (msg.senderId === id && msg.receiverId === 'user1')
    ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    
    setMessages(conversationMessages);
  }, [id]);

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    
    const message: Message = {
      id: generateUniqueId(),
      senderId: 'user1',
      receiverId: id as string,
      text: newMessage.trim(),
      timestamp: new Date().toISOString(),
      read: false,
    };
    
    setMessages(prev => [...prev, message]);
    setNewMessage('');
    
    // Scroll to bottom
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isMyMessage = item.senderId === 'user1';
    
    return (
      <View style={[
        styles.messageContainer,
        isMyMessage ? styles.myMessageContainer : styles.otherMessageContainer
      ]}>
        {!isMyMessage && (
          <Image source={{ uri: otherUser?.avatar }} style={styles.messageAvatar} />
        )}
        
        <View style={[
          styles.messageBubble,
          isMyMessage 
            ? [styles.myMessageBubble, { backgroundColor: '#00A651' }]
            : [styles.otherMessageBubble, { backgroundColor: isDark ? '#333' : '#f0f2f5' }]
        ]}>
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

  if (!otherUser) {
    return (
      <View style={styles.container}>
        <AppHeader title="Chat" showBackButton />
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: isDark ? '#fff' : '#000' }]}>
            User not found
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
          title={otherUser.name}
          showBackButton
          rightActions={[
            <TouchableOpacity key="phone" style={styles.headerButton}>
              <Phone color={isDark ? '#fff' : '#000'} size={22} />
            </TouchableOpacity>,
            <TouchableOpacity key="video" style={styles.headerButton}>
              <Video color={isDark ? '#fff' : '#000'} size={22} />
            </TouchableOpacity>
          ]}
        />
      </View>
      
      <FlatList
        ref={flatListRef}
        data={messages}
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
          paddingBottom: insets.bottom + 10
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
  headerButton: {
    marginLeft: 16,
    padding: 4,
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
    borderTopColor: 'rgba(0,0,0,0.1)',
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