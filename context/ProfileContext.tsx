import React, { createContext, useState, useContext, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { migrateSportsToEmoji } from '@/utils/sportsUtils';

interface ProfileContextType {
  location: string;
  sports: string[];
  updateLocation: (location: string) => Promise<void>;
  updateSports: (sports: string[]) => Promise<void>;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState('Istanbul, Sarıyer');
  const [sports, setSports] = useState(() => 
    migrateSportsToEmoji(['Basketball', 'Running'])
  );
  
  // Load profile data from storage on app start
  React.useEffect(() => {
    loadProfileData();
  }, []);
  
  const loadProfileData = async () => {
    try {
      const storedLocation = await AsyncStorage.getItem('userLocation');
      const storedSports = await AsyncStorage.getItem('userSports');
      
      if (storedLocation) {
        setLocation(storedLocation);
      }
      
      if (storedSports) {
        const parsedSports = JSON.parse(storedSports);
        setSports(migrateSportsToEmoji(parsedSports));
      }
    } catch (error) {
      console.error('Error loading profile data:', error);
    }
  };
  
  const updateLocation = async (newLocation: string) => {
    try {
      await AsyncStorage.setItem('userLocation', newLocation);
      setLocation(newLocation);
    } catch (error) {
      console.error('Error saving location:', error);
    }
  };
  
  const updateSports = async (newSports: string[]) => {
    try {
      const migratedSports = migrateSportsToEmoji(newSports);
      await AsyncStorage.setItem('userSports', JSON.stringify(migratedSports));
      setSports(migratedSports);
    } catch (error) {
      console.error('Error saving sports:', error);
    }
  };
  
  return (
    <ProfileContext.Provider
      value={{
        location,
        sports,
        updateLocation,
        updateSports,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
}