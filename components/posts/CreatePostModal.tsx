import { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ScrollView, Image, Platform, Alert, Modal } from 'react-native';
import { useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X, Camera, Image as ImageIcon } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';

import { Post } from '@/types/Post';
import { generateUniqueId } from '@/utils/helpers';
import { useAuth } from '@/context/AuthContext';

interface CreatePostModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (post: Post) => void;
}

export default function CreatePostModal({ visible, onClose, onSubmit }: CreatePostModalProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  
  const [caption, setCaption] = useState('');
  const [media, setMedia] = useState<{ uri: string; type: 'image' | 'video' } | null>(null);
  
  const requestPermissions = async () => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: mediaLibraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (cameraStatus !== 'granted' || mediaLibraryStatus !== 'granted') {
      Alert.alert(
        'Permissions Required',
        'Camera and photo library permissions are required to create posts.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };

  const pickMediaFromLibrary = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please allow access to your photo library to select images and videos.',
          [{ text: 'OK' }]
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        videoMaxDuration: 30,
        allowsMultipleSelection: false,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];
        setMedia({
          uri: asset.uri,
          type: asset.type === 'video' ? 'video' : 'image'
        });
      }
    } catch (error) {
      console.error('Error picking from library:', error);
      Alert.alert('Error', 'Failed to access photo library. Please try again.');
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please allow camera access to take photos.',
          [{ text: 'OK' }]
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        mediaTypes: ['images'],
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setMedia({
          uri: result.assets[0].uri,
          type: 'image'
        });
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };
  
  const handleSubmit = () => {
    if (!user) return;
    
    if (!caption.trim() || !media) {
      Alert.alert('Missing Content', 'Please add both a caption and media (photo/video) to create a post.');
      return;
    }
    
    const newPost: Post = {
      id: generateUniqueId(),
      user,
      caption,
      image: media.uri, // For now, we'll use image field for both images and videos
      location: 'Global',
      timestamp: new Date().toISOString(),
      likes: 0,
      comments: 0,
      isLiked: false,
      tags: [],
    };
    
    onSubmit(newPost);
    
    // Reset form
    setCaption('');
    setMedia(null);
    
    // Close modal after successful submission
    setTimeout(() => {
      // This ensures the modal closes after the post is created
    }, 100);
  };

  const removeMedia = () => {
    setMedia(null);
  };

  if (!visible) return null;

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.centeredView}>
        <View style={[
          styles.modalView,
          { 
            backgroundColor: isDark ? '#1a1a1a' : '#fff',
            paddingTop: insets.top 
          }
        ]}>
          <View style={[
            styles.modalHeader,
            { borderBottomColor: isDark ? '#333' : 'rgba(0,0,0,0.1)' }
          ]}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X color={isDark ? '#fff' : '#000'} size={24} />
            </TouchableOpacity>
            <Text style={[
              styles.modalTitle,
              { color: isDark ? '#fff' : '#000' }
            ]}>Create Post</Text>
            <TouchableOpacity 
              style={[
                styles.postButton,
                { 
                  backgroundColor: (caption.trim() && media) ? '#00A651' : '#ccc',
                  opacity: (caption.trim() && media) ? 1 : 0.5
                }
              ]}
              onPress={handleSubmit}
              disabled={!caption.trim() || !media}
            >
              <Text style={styles.postButtonText}>Post</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView 
            style={styles.modalContent}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <TextInput
              style={[
                styles.captionInput,
                { 
                  color: isDark ? '#fff' : '#000', 
                  backgroundColor: isDark ? '#333' : '#f8f9fa',
                  borderColor: isDark ? '#444' : '#e1e5e9'
                }
              ]}
              placeholder="What's on your mind?"
              placeholderTextColor={isDark ? '#999' : '#aaa'}
              multiline
              value={caption}
              onChangeText={setCaption}
              textAlignVertical="top"
            />
            
            {media && (
              <View style={styles.mediaPreviewContainer}>
                <Image source={{ uri: media.uri }} style={styles.mediaPreview} />
                <TouchableOpacity 
                  style={styles.removeMediaButton}
                  onPress={removeMedia}
                >
                  <X color="#fff" size={20} />
                </TouchableOpacity>
                {media.type === 'video' && (
                  <View style={styles.videoIndicator}>
                    <Text style={styles.videoIndicatorText}>VIDEO</Text>
                  </View>
                )}
              </View>
            )}
            
            <View style={styles.actionsContainer}>
              <TouchableOpacity 
                style={[
                  styles.actionButton,
                  { backgroundColor: isDark ? '#333' : '#f8f9fa' }
                ]}
                onPress={pickMediaFromLibrary}
              >
                <View style={[styles.actionIconContainer, { backgroundColor: '#00A651' }]}>
                  <ImageIcon color="#fff" size={20} />
                </View>
                <Text style={[
                  styles.actionText,
                  { color: isDark ? '#fff' : '#000' }
                ]}>Photo/Video Library</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.actionButton,
                  { backgroundColor: isDark ? '#333' : '#f8f9fa' }
                ]}
                onPress={takePhoto}
              >
                <View style={[styles.actionIconContainer, { backgroundColor: '#00A651' }]}>
                  <Camera color="#fff" size={20} />
                </View>
                <Text style={[
                  styles.actionText,
                  { color: isDark ? '#fff' : '#000' }
                ]}>Take Photo</Text>
              </TouchableOpacity>
            </View>

            {!media && (
              <View style={[
                styles.requirementNotice,
                { backgroundColor: isDark ? 'rgba(255, 165, 0, 0.1)' : 'rgba(255, 165, 0, 0.1)' }
              ]}>
                <Text style={[
                  styles.requirementText,
                  { color: '#FFA500' }
                ]}>
                  📸 Photo or video required to create a post
                </Text>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalView: {
    width: Platform.OS === 'web' ? '70%' : '100%',
    height: Platform.OS === 'web' ? '80%' : '100%',
    borderRadius: Platform.OS === 'web' ? 12 : 0,
    overflow: 'hidden',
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
    paddingHorizontal: 16,
    paddingVertical: 12,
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
  postButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  postButtonText: {
    color: '#fff',
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
  },
  modalContent: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    flexGrow: 1,
  },
  captionInput: {
    minHeight: 120,
    borderRadius: 12,
    padding: 16,
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    marginBottom: 20,
    borderWidth: 1,
  },
  mediaPreviewContainer: {
    position: 'relative',
    marginBottom: 20,
    borderRadius: 12,
    overflow: 'hidden',
  },
  mediaPreview: {
    width: '100%',
    height: 200,
    borderRadius: 12,
  },
  removeMediaButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoIndicator: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  videoIndicatorText: {
    color: '#fff',
    fontSize: 10,
    fontFamily: 'Inter-Bold',
  },
  actionsContainer: {
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  actionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: '#00A651',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  actionText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
  },
  requirementNotice: {
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 165, 0, 0.3)',
  },
  requirementText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    textAlign: 'center',
  },
});