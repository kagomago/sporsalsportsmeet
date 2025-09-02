import React, { useState } from 'react';
import { StyleSheet, View, TextInput, TouchableOpacity, Platform } from 'react-native';
import { useColorScheme } from 'react-native';
import { Send } from 'lucide-react-native';

interface CommentInputProps {
  onSubmit: (comment: string) => void;
}

export default function CommentInput({ onSubmit }: CommentInputProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const [comment, setComment] = useState('');
  
  const handleSubmit = () => {
    if (comment.trim()) {
      onSubmit(comment.trim());
      setComment('');
    }
  };

  return (
    <View style={[
      styles.container,
      { 
        backgroundColor: isDark ? '#000' : '#fff',
        borderTopColor: isDark ? '#222' : '#ddd'
      }
    ]}>
      <TextInput
        style={[
          styles.input,
          { 
            color: isDark ? '#fff' : '#000',
            backgroundColor: isDark ? '#1a1a1a' : '#f2f2f2'
          }
        ]}
        placeholder="Add a comment..."
        placeholderTextColor={isDark ? '#999' : '#666'}
        value={comment}
        onChangeText={setComment}
        multiline
        maxLength={1000}
        returnKeyType="send"
        onSubmitEditing={handleSubmit}
      />
      
      <TouchableOpacity 
        style={[
          styles.sendButton,
          { opacity: comment.trim() ? 1 : 0.5 }
        ]}
        onPress={handleSubmit}
        disabled={!comment.trim()}
      >
        <Send color="#00A651" size={24} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    minHeight: 60,
  },
  input: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    maxHeight: 100,
    minHeight: 36,
  },
  sendButton: {
    padding: 8,
    marginBottom: 2,
  },
});