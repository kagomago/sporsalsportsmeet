import React, { useState } from 'react';
import { Modal, StyleSheet, View, Text, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { useColorScheme } from 'react-native';
import { X, Trophy, Check } from 'lucide-react-native';
import { SPORT_CATEGORIES_WITH_EMOJIS } from '@/utils/sportsUtils';
import { migrateSportsToEmoji } from '@/utils/sportsUtils';

interface SportsSelectionModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (sports: string[]) => void;
  currentSports: string[];
}

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function SportsSelectionModal({ 
  visible, 
  onClose, 
  onSelect, 
  currentSports 
}: SportsSelectionModalProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [selectedSports, setSelectedSports] = useState<string[]>(() => 
    migrateSportsToEmoji(currentSports)
  );

  const toggleSport = (sport: string) => {
    setSelectedSports(prev => {
      if (prev.includes(sport)) {
        return prev.filter(s => s !== sport);
      } else {
        // Limit to maximum 3 sports
        if (prev.length >= 3) {
          return prev;
        }
        return [...prev, sport];
      }
    });
  };

  const handleSave = () => {
    // Ensure all selected sports have emojis
    const migratedSports = migrateSportsToEmoji(selectedSports);
    onSelect(migratedSports);
  };

  const getSportColor = (sport: string): string => {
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
    
    return colors[sport] || '#8993A4';
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[
          styles.modalContainer,
          { backgroundColor: isDark ? '#1e1e1e' : '#fff' }
        ]}>
          {/* Header */}
          <View style={[
            styles.header,
            { borderBottomColor: isDark ? '#333' : '#e1e5e9' }
          ]}>
            <Text style={[
              styles.title,
              { color: isDark ? '#fff' : '#000' }
            ]}>Select Sports</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X color={isDark ? '#fff' : '#000'} size={24} />
            </TouchableOpacity>
          </View>

          {/* Info Text */}
          <View style={styles.infoContainer}>
            <Text style={[
              styles.infoText,
              { color: isDark ? '#999' : '#666' }
            ]}>
              Select up to 3 sports (currently {selectedSports.length}/3 selected)
            </Text>
          </View>

          {/* Sports Grid */}
          <ScrollView style={styles.sportsContainer} showsVerticalScrollIndicator={false}>
            <View style={styles.sportsGrid}>
              {SPORT_CATEGORIES_WITH_EMOJIS.map((sport, index) => {
                const isSelected = selectedSports.includes(sport);
                const sportColor = getSportColor(sport);
                const isDisabled = !isSelected && selectedSports.length >= 3;
                
                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.sportItem,
                      {
                        backgroundColor: isSelected 
                          ? sportColor 
                          : (isDark ? '#333' : '#f8f9fa'),
                        borderColor: isSelected ? sportColor : (isDark ? '#444' : '#e1e5e9'),
                        opacity: isDisabled ? 0.5 : 1,
                      }
                    ]}
                    onPress={() => toggleSport(sport)}
                    disabled={isDisabled}
                  >
                    <Text style={[
                      styles.sportText,
                      { 
                        color: isSelected ? '#fff' : (isDark ? '#fff' : '#000')
                      }
                    ]}>
                      {sport}
                    </Text>
                    {isSelected && (
                      <Check size={16} color="#fff" />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          {/* Save Button */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={[
                styles.saveButton,
                { 
                  backgroundColor: selectedSports.length > 0 ? '#00A651' : (isDark ? '#333' : '#ccc'),
                  opacity: selectedSports.length > 0 ? 1 : 0.6
                }
              ]}
              onPress={handleSave}
              disabled={selectedSports.length === 0}
            >
              <Text style={[
                styles.saveButtonText,
                { color: selectedSports.length > 0 ? '#fff' : (isDark ? '#999' : '#666') }
              ]}>
                Save ({selectedSports.length} selected)
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    height: screenHeight * 0.8,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -5,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
  },
  closeButton: {
    padding: 4,
  },
  infoContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  infoText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
  },
  sportsContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  sportsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingVertical: 16,
    paddingBottom: 20,
  },
  sportItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    width: '47%',
    gap: 8,
  },
  sportText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  saveButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
  },
});