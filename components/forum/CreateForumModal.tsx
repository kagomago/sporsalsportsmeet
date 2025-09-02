import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';

import { Forum } from '@/types/Forum';
import { generateUniqueId } from '@/utils/helpers';
import { useAuth } from '@/context/AuthContext';
import { SPORT_CATEGORIES_WITH_EMOJIS } from '@/utils/sportsUtils';

interface CreateForumModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (forum: Forum) => void;
}

export default function CreateForumModal({ visible, onClose, onSubmit }: CreateForumModalProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  
  const handleSubmit = () => {
    if (!user) return;
    
    if (!title.trim() || !description.trim() || !category) {
      Alert.alert('Missing Information', 'Please fill in all fields.');
      return;
    }
    
    const newForum: Forum = {
      id: generateUniqueId(),
      title: title.trim(),
      description: description.trim(),
      category,
      creator: {
        id: user.id,
        name: user.name,
        avatar: user.avatar,
      },
      participants: 1,
      messages: [],
      createdAt: new Date().toISOString(),
    };
    
    onSubmit(newForum);
    
    // Reset form
    setTitle('');
    setDescription('');
    setCategory('');
  };

  const getCategoryColor = (cat: string): string => {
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
    
    return colors[cat] || '#8993A4';
  };

  return (
    <View style={[
      styles.modalView,
      { 
        backgroundColor: isDark ? '#1e1e1e' : '#fff',
        paddingTop: insets.top + 20,
        paddingBottom: insets.bottom + 20,
      }
    ]}>
      <View style={styles.modalHeader}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <X color={isDark ? '#fff' : '#000'} size={24} />
        </TouchableOpacity>
        <Text style={[
          styles.modalTitle,
          { color: isDark ? '#fff' : '#000' }
        ]}>Create Forum</Text>
        <TouchableOpacity 
          style={[
            styles.createButton,
            { 
              opacity: title.trim() && description.trim() && category ? 1 : 0.5,
              backgroundColor: '#00A651'
            }
          ]}
          onPress={handleSubmit}
          disabled={!title.trim() || !description.trim() || !category}
        >
          <Text style={styles.createButtonText}>Create</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView 
        style={styles.modalContent}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={[
          styles.inputLabel,
          { color: isDark ? '#fff' : '#000' }
        ]}>Forum Title *</Text>
        <TextInput
          style={[
            styles.input,
            { color: isDark ? '#fff' : '#000', borderColor: isDark ? '#444' : '#ddd' }
          ]}
          placeholder="Enter forum title"
          placeholderTextColor={isDark ? '#999' : '#aaa'}
          value={title}
          onChangeText={setTitle}
          maxLength={100}
        />
        
        <Text style={[
          styles.inputLabel,
          { color: isDark ? '#fff' : '#000' }
        ]}>Description *</Text>
        <TextInput
          style={[
            styles.input,
            styles.textArea,
            { color: isDark ? '#fff' : '#000', borderColor: isDark ? '#444' : '#ddd' }
          ]}
          placeholder="Describe what this forum is about"
          placeholderTextColor={isDark ? '#999' : '#aaa'}
          multiline
          numberOfLines={4}
          value={description}
          onChangeText={setDescription}
          maxLength={500}
        />
        
        <Text style={[
          styles.inputLabel,
          { color: isDark ? '#fff' : '#000' }
        ]}>Category *</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesContainer}
          contentContainerStyle={styles.categoriesContent}
        >
          {SPORT_CATEGORIES_WITH_EMOJIS.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryPill,
                category === cat && { backgroundColor: getCategoryColor(cat) }
              ]}
              onPress={() => setCategory(cat)}
            >
              <Text style={[
                styles.categoryPillText,
                category === cat && { color: '#fff' }
              ]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        
        <View style={[
          styles.infoBox,
          { backgroundColor: isDark ? 'rgba(0, 166, 81, 0.1)' : 'rgba(0, 166, 81, 0.1)' }
        ]}>
          <Text style={[
            styles.infoText,
            { color: '#00A651' }
          ]}>
            💡 Create a forum to discuss topics, share tips, and connect with others who share your interests!
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  modalView: {
    flex: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  closeButton: {
    padding: 4,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
  },
  createButton: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#fff',
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
  },
  modalContent: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  inputLabel: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    marginBottom: 16,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  categoriesContainer: {
    marginBottom: 16,
  },
  categoriesContent: {
    paddingVertical: 8,
  },
  categoryPill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f0f2f5',
    marginRight: 8,
  },
  categoryPillText: {
    color: '#333',
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
  },
  infoBox: {
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 166, 81, 0.3)',
  },
  infoText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    lineHeight: 20,
  },
});