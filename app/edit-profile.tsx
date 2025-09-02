import { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ScrollView, Image, Alert } from 'react-native';
import { useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Camera, MapPin, Trophy, Save, User } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';

import AppHeader from '@/components/common/AppHeader';
import LocationSelectionModal from '@/components/profile/LocationSelectionModal';
import SportsSelectionModal from '@/components/profile/SportsSelectionModal';
import { useAuth } from '@/context/AuthContext';
import { useProfile } from '../context/ProfileContext';

export default function EditProfileScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { user, updateUser } = useAuth();
  const { location, sports, updateLocation, updateSports } = useProfile();
  
  const [name, setName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [isLocationModalVisible, setIsLocationModalVisible] = useState(false);
  const [isSportsModalVisible, setIsSportsModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const requestPermissions = async () => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: mediaLibraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (cameraStatus !== 'granted' || mediaLibraryStatus !== 'granted') {
      Alert.alert(
        'Permissions Required',
        'Camera and photo library permissions are required to change profile picture.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };

  const changeProfilePicture = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    Alert.alert(
      'Change Profile Picture',
      'Choose an option',
      [
        { text: 'Camera', onPress: takePhoto },
        { text: 'Photo Library', onPress: pickFromLibrary },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const takePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setAvatar(result.assets[0].uri);
    }
  };

  const pickFromLibrary = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setAvatar(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!name.trim() || !bio.trim()) {
      Alert.alert('Error', 'Please enter both name and bio');
      return;
    }

    setIsLoading(true);
    try {
      await updateUser({
        name: name.trim(),
        avatar,
        bio: bio.trim(),
      });
      
      Alert.alert('Success', 'Profile updated successfully', [
        { 
          text: 'OK', 
          onPress: () => {
            // Force refresh posts to show updated user data
            router.back();
          }
        }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLocationSelect = (selectedLocation: string) => {
    updateLocation(selectedLocation);
    setIsLocationModalVisible(false);
  };

  const handleSportsSelect = (selectedSports: string[]) => {
    updateSports(selectedSports);
    setIsSportsModalVisible(false);
  };

  return (
    <View style={[
      styles.container,
      {
        paddingTop: insets.top,
        backgroundColor: isDark ? '#000' : '#fff'
      }
    ]}>
      <AppHeader 
        title="Edit Profile" 
        showBackButton
        rightActions={[
          <TouchableOpacity 
            key="save"
            style={[
              styles.saveButton,
              { opacity: isLoading ? 0.7 : 1 }
            ]}
            onPress={handleSave}
            disabled={isLoading}
          >
            <Save color="#00A651" size={24} />
          </TouchableOpacity>
        ]}
      />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Name */}
        <View style={styles.section}>
          <Text style={[
            styles.sectionTitle,
            { color: isDark ? '#fff' : '#000' }
          ]}>Name</Text>
          
          <View style={[
            styles.inputContainer,
            { 
              backgroundColor: isDark ? '#1a1a1a' : '#f8f9fa',
              borderColor: isDark ? '#333' : '#e1e5e9'
            }
          ]}>
            <User size={20} color="#00A651" />
            <TextInput
              style={[
                styles.input,
                { color: isDark ? '#fff' : '#000' }
              ]}
              placeholder="Enter your name"
              placeholderTextColor={isDark ? '#999' : '#666'}
              value={name}
              onChangeText={setName}
              maxLength={50}
            />
          </View>
        </View>

        {/* Profile Picture */}
        <View style={styles.section}>
          <Text style={[
            styles.sectionTitle,
            { color: isDark ? '#fff' : '#000' }
          ]}>Profile Picture</Text>
          
          <View style={styles.avatarContainer}>
            <Image source={{ uri: avatar }} style={styles.avatar} />
            <TouchableOpacity 
              style={styles.changePhotoButton}
              onPress={changeProfilePicture}
            >
              <Camera color="#fff" size={20} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Bio */}
        <View style={styles.section}>
          <Text style={[
            styles.sectionTitle,
            { color: isDark ? '#fff' : '#000' }
          ]}>Bio</Text>
          
          <TextInput
            style={[
              styles.bioInput,
              { 
                color: isDark ? '#fff' : '#000',
                backgroundColor: isDark ? '#1a1a1a' : '#f8f9fa',
                borderColor: isDark ? '#333' : '#e1e5e9'
              }
            ]}
            placeholder="Tell us about yourself..."
            placeholderTextColor={isDark ? '#999' : '#666'}
            multiline
            numberOfLines={4}
            value={bio}
            onChangeText={setBio}
            maxLength={150}
          />
          <Text style={[
            styles.characterCount,
            { color: isDark ? '#999' : '#666' }
          ]}>
            {bio.length}/150 characters
          </Text>
        </View>

        {/* Location */}
        <View style={styles.section}>
          <Text style={[
            styles.sectionTitle,
            { color: isDark ? '#fff' : '#000' }
          ]}>Location</Text>
          
          <TouchableOpacity 
            style={[
              styles.selectionButton,
              { 
                backgroundColor: isDark ? '#1a1a1a' : '#f8f9fa',
                borderColor: isDark ? '#333' : '#e1e5e9'
              }
            ]}
            onPress={() => setIsLocationModalVisible(true)}
          >
            <MapPin size={20} color="#00A651" />
            <Text style={[
              styles.selectionText,
              { color: isDark ? '#fff' : '#000' }
            ]}>
              {location}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Sports */}
        <View style={styles.section}>
          <Text style={[
            styles.sectionTitle,
            { color: isDark ? '#fff' : '#000' }
          ]}>Sports Interests</Text>
          
          <TouchableOpacity 
            style={[
              styles.selectionButton,
              { 
                backgroundColor: isDark ? '#1a1a1a' : '#f8f9fa',
                borderColor: isDark ? '#333' : '#e1e5e9'
              }
            ]}
            onPress={() => setIsSportsModalVisible(true)}
          >
            <Trophy size={20} color="#00A651" />
            <Text style={[
              styles.selectionText,
              { color: isDark ? '#fff' : '#000' }
            ]}>
              {sports.length > 0 ? sports.join(', ') : 'Select sports'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modals */}
      <LocationSelectionModal
        visible={isLocationModalVisible}
        onClose={() => setIsLocationModalVisible(false)}
        onSelect={handleLocationSelect}
        currentLocation={location}
      />

      <SportsSelectionModal
        visible={isSportsModalVisible}
        onClose={() => setIsSportsModalVisible(false)}
        onSelect={handleSportsSelect}
        currentSports={sports}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  saveButton: {
    padding: 4,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    marginBottom: 16,
  },
  avatarContainer: {
    alignItems: 'center',
    position: 'relative',
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#00A651',
  },
  changePhotoButton: {
    position: 'absolute',
    bottom: 0,
    right: '35%',
    backgroundColor: '#00A651',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  bioInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    textAlignVertical: 'top',
    minHeight: 100,
  },
  characterCount: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    textAlign: 'right',
    marginTop: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
  },
  selectionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  selectionText: {
    marginLeft: 12,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    flex: 1,
  },
});