import React, { useState, useRef } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ScrollView, Alert, Platform } from 'react-native';
import { useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X, Calendar, MapPin, Users } from 'lucide-react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import DateTimePicker from '@react-native-community/datetimepicker';

import { Event } from '@/types/Event';
import { generateUniqueId } from '@/utils/helpers';
import { MOCK_USER, SPORT_CATEGORIES } from '@/data/mockData';
import { useEventChat } from '@/context/EventChatContext';

interface CreateEventModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (event: Event) => void;
}

export default function CreateEventModal({ visible, onClose, onSubmit }: CreateEventModalProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const mapRef = useRef<any>(null);
  const { createEventChat } = useEventChat();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [location, setLocation] = useState({
    latitude: 37.78825,
    longitude: -122.4324,
  });
  const [maxParticipants, setMaxParticipants] = useState('10');
  
  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      const newDate = new Date(date);
      newDate.setFullYear(selectedDate.getFullYear());
      newDate.setMonth(selectedDate.getMonth());
      newDate.setDate(selectedDate.getDate());
      setDate(newDate);
    }
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }
    if (selectedTime) {
      const newDate = new Date(date);
      newDate.setHours(selectedTime.getHours());
      newDate.setMinutes(selectedTime.getMinutes());
      setDate(newDate);
    }
  };
  
  const handleDatePickerDone = () => {
    setShowDatePicker(false);
  };

  const handleDatePickerCancel = () => {
    setShowDatePicker(false);
  };

  const handleTimePickerDone = () => {
    setShowTimePicker(false);
  };

  const handleTimePickerCancel = () => {
    setShowTimePicker(false);
  };

  const handleMapPress = (e: any) => {
    if (e?.nativeEvent?.coordinate) {
      setLocation(e.nativeEvent.coordinate);
    }
  };

  const findUserLocation = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Permission to access location was denied');
        return;
      }

      let locationResult = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = locationResult.coords;
      
      setLocation({ latitude, longitude });

      if (mapRef.current?.animateToRegion) {
        mapRef.current.animateToRegion({
          latitude,
          longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }, 1000);
      }
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Error', 'Could not get your location. Please try again.');
    }
  };
  
  const handleSubmit = () => {
    if (!title.trim() || !category) {
      Alert.alert('Missing Information', 'Please fill in the event title and select a category.');
      return;
    }
    
    const newEvent: Event = {
      id: generateUniqueId(),
      title,
      description,
      category,
      date: date.toISOString(),
      location,
      locationName: `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`,
      creator: MOCK_USER,
      participants: [MOCK_USER],
      maxParticipants: parseInt(maxParticipants),
      createdAt: new Date().toISOString(),
    };
    
    console.log('Creating event with ID:', newEvent.id);
    console.log('Event data:', newEvent);
    
    // Create event chat room
    createEventChat(newEvent.id, MOCK_USER.id);
    
    onSubmit(newEvent);
    
    // Reset form
    setTitle('');
    setDescription('');
    setCategory('');
    setDate(new Date());
    setMaxParticipants('10');
    
    // Close modal after successful submission
    onClose();
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    });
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
        ]}>Create Event</Text>
        <TouchableOpacity 
          style={[
            styles.createButton,
            { 
              opacity: title.trim() && category ? 1 : 0.5,
              backgroundColor: '#00A651'
            }
          ]}
          onPress={handleSubmit}
          disabled={!title.trim() || !category}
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
        ]}>Event Title *</Text>
        <TextInput
          style={[
            styles.input,
            { color: isDark ? '#fff' : '#000', borderColor: isDark ? '#444' : '#ddd' }
          ]}
          placeholder="Enter event title"
          placeholderTextColor={isDark ? '#999' : '#aaa'}
          value={title}
          onChangeText={setTitle}
        />
        
        <Text style={[
          styles.inputLabel,
          { color: isDark ? '#fff' : '#000' }
        ]}>Description</Text>
        <TextInput
          style={[
            styles.input,
            styles.textArea,
            { color: isDark ? '#fff' : '#000', borderColor: isDark ? '#444' : '#ddd' }
          ]}
          placeholder="Describe your event"
          placeholderTextColor={isDark ? '#999' : '#aaa'}
          multiline
          numberOfLines={4}
          value={description}
          onChangeText={setDescription}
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
          {SPORT_CATEGORIES.map((cat) => (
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
        
        <Text style={[
          styles.inputLabel,
          { color: isDark ? '#fff' : '#000' }
        ]}>Date *</Text>
        <TouchableOpacity
          style={[
            styles.datePickerButton,
            { borderColor: isDark ? '#444' : '#ddd' }
          ]}
          onPress={() => setShowDatePicker(true)}
        >
          <Calendar color={isDark ? '#999' : '#666'} size={20} />
          <Text style={[
            styles.datePickerText,
            { color: isDark ? '#fff' : '#000' }
          ]}>{formatDate(date)}</Text>
        </TouchableOpacity>

        <Text style={[
          styles.inputLabel,
          { color: isDark ? '#fff' : '#000' }
        ]}>Time *</Text>
        <TouchableOpacity
          style={[
            styles.datePickerButton,
            { borderColor: isDark ? '#444' : '#ddd' }
          ]}
          onPress={() => setShowTimePicker(true)}
        >
          <Calendar color={isDark ? '#999' : '#666'} size={20} />
          <Text style={[
            styles.datePickerText,
            { color: isDark ? '#fff' : '#000' }
          ]}>{formatTime(date)}</Text>
        </TouchableOpacity>
        
        <Text style={[
          styles.inputLabel,
          { color: isDark ? '#fff' : '#000' }
        ]}>Location *</Text>
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            style={styles.map}
            provider="google"
            initialRegion={{
              latitude: location.latitude,
              longitude: location.longitude,
              latitudeDelta: 0.0922,
              longitudeDelta: 0.0421,
            }}
            onPress={handleMapPress}
          >
            <Marker coordinate={location} />
          </MapView>
          
          <TouchableOpacity 
            style={[
              styles.mapFindLocationButton,
              { backgroundColor: isDark ? '#1a1a1a' : '#fff' }
            ]}
            onPress={findUserLocation}
          >
            <MapPin color="#00A651" size={20} />
          </TouchableOpacity>
          
          <Text style={styles.mapHelpText}>Tap to set location or use find location button</Text>
        </View>
        
        <Text style={[
          styles.inputLabel,
          { color: isDark ? '#fff' : '#000' }
        ]}>Maximum Participants</Text>
        <TextInput
          style={[
            styles.input,
            { color: isDark ? '#fff' : '#000', borderColor: isDark ? '#444' : '#ddd' }
          ]}
          placeholder="Enter max participants"
          placeholderTextColor={isDark ? '#999' : '#aaa'}
          value={maxParticipants}
          onChangeText={setMaxParticipants}
          keyboardType="number-pad"
        />
      </ScrollView>

      {/* Date Picker */}
      {showDatePicker && (
        <View style={styles.pickerOverlay}>
          <View style={[
            styles.pickerContainer,
            { backgroundColor: isDark ? '#1e1e1e' : '#fff' }
          ]}>
            <View style={styles.pickerHeader}>
              <TouchableOpacity onPress={handleDatePickerCancel}>
                <Text style={[styles.pickerCancel, { color: '#FF3B30' }]}>Cancel</Text>
              </TouchableOpacity>
              <Text style={[styles.pickerTitle, { color: isDark ? '#fff' : '#000' }]}>Select Date</Text>
              <TouchableOpacity onPress={handleDatePickerDone}>
                <Text style={[styles.pickerDone, { color: '#00A651' }]}>Done</Text>
              </TouchableOpacity>
            </View>
            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleDateChange}
              style={styles.picker}
              textColor={isDark ? '#fff' : '#000'}
            />
          </View>
        </View>
      )}

      {/* Time Picker */}
      {showTimePicker && (
        <View style={styles.pickerOverlay}>
          <View style={[
            styles.pickerContainer,
            { backgroundColor: isDark ? '#1e1e1e' : '#fff' }
          ]}>
            <View style={styles.pickerHeader}>
              <TouchableOpacity onPress={handleTimePickerCancel}>
                <Text style={[styles.pickerCancel, { color: '#FF3B30' }]}>Cancel</Text>
              </TouchableOpacity>
              <Text style={[styles.pickerTitle, { color: isDark ? '#fff' : '#000' }]}>Select Time</Text>
              <TouchableOpacity onPress={handleTimePickerDone}>
                <Text style={[styles.pickerDone, { color: '#00A651' }]}>Done</Text>
              </TouchableOpacity>
            </View>
            <DateTimePicker
              value={date}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleTimeChange}
              style={styles.picker}
              textColor={isDark ? '#fff' : '#000'}
            />
          </View>
        </View>
      )}
    </View>
  );
}

// Helper function to get category color
function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    'Basketball': '#FF8B00',
    'Rugby': '#8B4513',
    'Soccer': '#36B37E',
    'Running': '#6554C0',
    'Walking': '#87CEEB',
    'Martial Arts': '#DC143C',
    'Tennis': '#00B8D9',
    'Ping Pong': '#FFD700',
    'Billiards': '#228B22',
    'Party': '#FF69B4',
    'Yoga': '#998DD9',
    'Pilates': '#DDA0DD',
    'Gym': '#F25022',
  };
  
  return colors[category] || '#8993A4';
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
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  datePickerText: {
    marginLeft: 8,
    fontFamily: 'Inter-Regular',
    fontSize: 16,
  },
  mapContainer: {
    height: 200,
    marginBottom: 16,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  mapFindLocationButton: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00A651',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 2,
    borderColor: 'rgba(0, 166, 81, 0.3)',
  },
  mapHelpText: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    color: '#fff',
    padding: 4,
    borderRadius: 4,
    fontSize: 10,
    fontFamily: 'Inter-Regular',
  },
  pickerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerContainer: {
    width: '90%',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  pickerTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
  },
  pickerCancel: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
  },
  pickerDone: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  picker: {
    height: 200,
  },
});