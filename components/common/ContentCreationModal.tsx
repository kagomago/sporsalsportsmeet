import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Animated, Dimensions, Pressable } from 'react-native';
import { useColorScheme } from 'react-native';
import { X, Calendar, Camera, Plus } from 'lucide-react-native';
import { BlurView } from 'expo-blur';

interface ContentCreationModalProps {
  visible: boolean;
  onClose: () => void;
  onCreatePost: () => void;
  onCreateEvent: () => void;
}

const { width: screenWidth } = Dimensions.get('window');

export default function ContentCreationModal({ 
  visible, 
  onClose, 
  onCreatePost, 
  onCreateEvent 
}: ContentCreationModalProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const scaleAnim = React.useRef(new Animated.Value(0)).current;
  const opacityAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handleCreatePost = () => {
    onClose();
    setTimeout(() => onCreatePost(), 300);
  };

  const handleCreateEvent = () => {
    onClose();
    setTimeout(() => onCreateEvent(), 300);
  };

  return (
    <Pressable style={styles.overlay} onPress={onClose}>
      <BlurView 
        intensity={20} 
        style={StyleSheet.absoluteFillObject}
        tint={isDark ? 'dark' : 'light'}
      />
      
      {/* Dark overlay */}
      <Animated.View 
        style={[
          styles.darkOverlay,
          { opacity: opacityAnim }
        ]}
      />

      {/* Content */}
      <Pressable onPress={(e) => e.stopPropagation()}>
        <Animated.View 
          style={[
            styles.contentContainer,
            {
              backgroundColor: isDark ? '#1e1e1e' : '#fff',
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim,
            }
          ]}
        >
          {/* Close button */}
          <TouchableOpacity 
            style={[
              styles.closeButton,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }
            ]}
            onPress={onClose}
          >
            <X color={isDark ? '#fff' : '#000'} size={20} />
          </TouchableOpacity>

          <View style={styles.header}>
            <View style={[
              styles.iconContainer,
              { backgroundColor: '#00A651' }
            ]}>
              <Plus color="#fff" size={24} />
            </View>
            <Text style={[
              styles.title,
              { color: isDark ? '#fff' : '#000' }
            ]}>Create Content</Text>
          </View>

          <View style={styles.optionsContainer}>
            <TouchableOpacity 
              style={[
                styles.optionButton,
                { backgroundColor: isDark ? '#333' : '#f8f9fa' }
              ]}
              onPress={handleCreatePost}
              activeOpacity={0.8}
            >
              <View style={[styles.optionIconContainer, { backgroundColor: '#00A651' }]}>
                <Camera color="#fff" size={20} />
              </View>
              <Text style={[
                styles.optionTitle,
                { color: isDark ? '#fff' : '#000' }
              ]}>Create Post</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[
                styles.optionButton,
                { backgroundColor: isDark ? '#333' : '#f8f9fa' }
              ]}
              onPress={handleCreateEvent}
              activeOpacity={0.8}
            >
              <View style={[styles.optionIconContainer, { backgroundColor: '#00A651' }]}>
                <Calendar color="#fff" size={20} />
              </View>
              <Text style={[
                styles.optionTitle,
                { color: isDark ? '#fff' : '#000' }
              ]}>Create Event</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  contentContainer: {
    width: screenWidth * 0.75,
    maxWidth: 320,
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderRadius: 20,
    shadowColor: '#00A651',
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 20,
    borderWidth: 2,
    borderColor: 'rgba(0, 166, 81, 0.1)',
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#00A651',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    textAlign: 'center',
  },
  optionsContainer: {
    gap: 12,
  },
  optionButton: {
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
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(0, 166, 81, 0.1)',
  },
  optionIconContainer: {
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
    shadowRadius: 6,
    elevation: 4,
  },
  optionTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
});