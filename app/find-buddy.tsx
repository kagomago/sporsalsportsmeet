import { useState, useEffect } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, TextInput, Modal, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { useRouter } from 'expo-router';
import { Search, Filter, MapPin, Trophy, Users, X } from 'lucide-react-native';
import { Slider } from '@react-native-community/slider';

import AppHeader from '@/components/common/AppHeader';
import UserCard from '@/components/buddy/UserCard';
import { User } from '@/types/User';
import { SPORT_CATEGORIES } from '@/data/mockData';
import { filterSportsByQuery, migrateSportsToEmoji, SPORT_CATEGORIES_WITH_EMOJIS } from '@/utils/sportsUtils';

// Extended mock users for Find Buddy feature
const ALL_USERS: User[] = [
  {
    id: 'user2',
    name: 'Sarah Williams',
    email: 'sarah@example.com',
    avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Yoga instructor | Fitness enthusiast | Mindfulness coach',
    followers: 1532,
    following: 247,
  },
  {
    id: 'user3',
    name: 'Mike Chen',
    email: 'mike@example.com',
    avatar: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Soccer player | Coach | Sports enthusiast',
    followers: 832,
    following: 347,
  },
  {
    id: 'user4',
    name: 'Emma Lee',
    email: 'emma@example.com',
    avatar: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Sports lover | Soccer enthusiast | Weekend warrior',
    followers: 532,
    following: 247,
  },
  {
    id: 'user5',
    name: 'David Rodriguez',
    email: 'david@example.com',
    avatar: 'https://images.pexels.com/photos/1040880/pexels-photo-1040880.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Basketball player | Gym enthusiast | Personal trainer',
    followers: 945,
    following: 312,
  },
  {
    id: 'user6',
    name: 'Lisa Thompson',
    email: 'lisa@example.com',
    avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Runner | Marathon enthusiast | Outdoor adventurer',
    followers: 678,
    following: 189,
  },
  {
    id: 'user7',
    name: 'James Wilson',
    email: 'james@example.com',
    avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Tennis player | Coach | Sports analyst',
    followers: 1234,
    following: 456,
  },
  {
    id: 'user8',
    name: 'Maria Garcia',
    email: 'maria@example.com',
    avatar: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Pilates instructor | Wellness coach | Nutrition expert',
    followers: 2156,
    following: 543,
  },
  {
    id: 'user9',
    name: 'Alex Johnson',
    email: 'alex.j@example.com',
    avatar: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Martial arts practitioner | Self-defense instructor',
    followers: 789,
    following: 234,
  },
  {
    id: 'user10',
    name: 'Sophie Martin',
    email: 'sophie@example.com',
    avatar: 'https://images.pexels.com/photos/1181519/pexels-photo-1181519.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Swimming coach | Water sports enthusiast',
    followers: 1456,
    following: 678,
  },
  {
    id: 'user11',
    name: 'Ryan O\'Connor',
    email: 'ryan@example.com',
    avatar: 'https://images.pexels.com/photos/1040881/pexels-photo-1040881.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Rugby player | Team captain | Fitness trainer',
    followers: 567,
    following: 123,
  },
  {
    id: 'user12',
    name: 'Nina Patel',
    email: 'nina@example.com',
    avatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Ping pong champion | Table tennis coach',
    followers: 432,
    following: 198,
  },
  {
    id: 'user13',
    name: 'Carlos Silva',
    email: 'carlos@example.com',
    avatar: 'https://images.pexels.com/photos/1040882/pexels-photo-1040882.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Billiards player | Pool hall regular | Trick shot artist',
    followers: 345,
    following: 87,
  },
  {
    id: 'user14',
    name: 'Amanda Foster',
    email: 'amanda@example.com',
    avatar: 'https://images.pexels.com/photos/1181690/pexels-photo-1181690.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Party organizer | Event planner | Social butterfly',
    followers: 2345,
    following: 1234,
  },
  {
    id: 'user15',
    name: 'Tom Anderson',
    email: 'tom@example.com',
    avatar: 'https://images.pexels.com/photos/1040883/pexels-photo-1040883.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Walking enthusiast | Nature lover | Hiking guide',
    followers: 678,
    following: 234,
  },
];

// Mock user profiles with location, sports, and gender
const USER_PROFILES_EXTENDED = {
  'user2': { location: 'Los Angeles, USA', sports: migrateSportsToEmoji(['Yoga', 'Pilates', 'Running']), gender: 'Female', distance: 5 },
  'user3': { location: 'Madrid, Spain', sports: migrateSportsToEmoji(['Soccer', 'Running', 'Gym']), gender: 'Male', distance: 25 },
  'user4': { location: 'London, UK', sports: migrateSportsToEmoji(['Soccer', 'Tennis']), gender: 'Female', distance: 12 },
  'user5': { location: 'New York, USA', sports: migrateSportsToEmoji(['Basketball', 'Gym', 'Running']), gender: 'Male', distance: 15 },
  'user6': { location: 'Istanbul, Turkey', sports: migrateSportsToEmoji(['Running', 'Walking', 'Yoga']), gender: 'Female', distance: 8 },
  'user7': { location: 'Paris, France', sports: migrateSportsToEmoji(['Tennis', 'Gym']), gender: 'Male', distance: 18 },
  'user8': { location: 'Barcelona, Spain', sports: migrateSportsToEmoji(['Pilates', 'Yoga', 'Walking']), gender: 'Female', distance: 22 },
  'user9': { location: 'Tokyo, Japan', sports: migrateSportsToEmoji(['Martial Arts', 'Gym']), gender: 'Male', distance: 55 },
  'user10': { location: 'Sydney, Australia', sports: migrateSportsToEmoji(['Running', 'Gym']), gender: 'Female', distance: 85 },
  'user11': { location: 'Dublin, Ireland', sports: migrateSportsToEmoji(['Rugby', 'Gym', 'Running']), gender: 'Male', distance: 11 },
  'user12': { location: 'Mumbai, India', sports: migrateSportsToEmoji(['Ping Pong', 'Tennis']), gender: 'Female', distance: 42 },
  'user13': { location: 'Mexico City, Mexico', sports: migrateSportsToEmoji(['Billiards', 'Party']), gender: 'Male', distance: 32 },
  'user14': { location: 'Berlin, Germany', sports: migrateSportsToEmoji(['Party', 'Walking', 'Yoga']), gender: 'Female', distance: 9 },
  'user15': { location: 'Vancouver, Canada', sports: migrateSportsToEmoji(['Walking', 'Running', 'Yoga']), gender: 'Male', distance: 28 },
};

interface FilterState {
  maxDistance: number;
  selectedSports: string[];
  selectedGender: string;
}

export default function FindBuddyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState(ALL_USERS);
  const [filteredUsers, setFilteredUsers] = useState(ALL_USERS);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    maxDistance: 100, // Default to 100km
    selectedSports: [],
    selectedGender: 'All',
  });

  useEffect(() => {
    applyFilters();
  }, [searchQuery, filters]);

  const applyFilters = () => {
    let filtered = ALL_USERS;

    // Apply search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.bio.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply distance filter
    if (filters.maxDistance < 100) {
      filtered = filtered.filter(user => {
        const profile = USER_PROFILES_EXTENDED[user.id as keyof typeof USER_PROFILES_EXTENDED];
        return profile && profile.distance <= filters.maxDistance;
      });
    }

    // Apply sports filter
    if (filters.selectedSports.length > 0) {
      filtered = filtered.filter(user => {
        const profile = USER_PROFILES_EXTENDED[user.id as keyof typeof USER_PROFILES_EXTENDED];
        return profile && filterSportsByQuery(profile.sports, filters.selectedSports.join(' '));
      });
    }

    // Apply gender filter
    if (filters.selectedGender !== 'All') {
      filtered = filtered.filter(user => {
        const profile = USER_PROFILES_EXTENDED[user.id as keyof typeof USER_PROFILES_EXTENDED];
        return profile && profile.gender === filters.selectedGender;
      });
    }

    setFilteredUsers(filtered);
  };

  const handleUserPress = (user: User) => {
    router.push(`/profile/${user.id}`);
  };

  const renderUser = ({ item }: { item: User }) => {
    const profile = USER_PROFILES_EXTENDED[item.id as keyof typeof USER_PROFILES_EXTENDED];
    return (
      <UserCard 
        user={item} 
        profile={profile}
        onPress={() => handleUserPress(item)}
      />
    );
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.maxDistance < 100) count++;
    if (filters.selectedSports.length > 0) count++;
    if (filters.selectedGender !== 'All') count++;
    return count;
  };

  const clearDistanceFilter = () => {
    setFilters(prev => ({ ...prev, maxDistance: 100 }));
  };

  const clearSportsFilter = () => {
    setFilters(prev => ({ ...prev, selectedSports: [] }));
  };

  const clearGenderFilter = () => {
    setFilters(prev => ({ ...prev, selectedGender: 'All' }));
  };

  return (
    <View style={[
      styles.container,
      {
        paddingTop: insets.top,
        backgroundColor: isDark ? '#000' : '#fff'
      }
    ]}>
      <AppHeader title="Find Buddy" showBackButton />
      
      {/* Search and Filter Bar */}
      <View style={styles.searchContainer}>
        <View style={[
          styles.searchBar,
          { backgroundColor: isDark ? '#1a1a1a' : '#f2f2f2' }
        ]}>
          <Search size={20} color={isDark ? '#999' : '#666'} />
          <TextInput
            style={[
              styles.searchInput,
              { color: isDark ? '#fff' : '#000' }
            ]}
            placeholder="Search users..."
            placeholderTextColor={isDark ? '#999' : '#666'}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        
        <TouchableOpacity
          style={[
            styles.filterButton,
            { backgroundColor: isDark ? '#1a1a1a' : '#f2f2f2' }
          ]}
          onPress={() => setIsFilterModalVisible(true)}
        >
          <Filter size={20} color={isDark ? '#fff' : '#000'} />
          {getActiveFiltersCount() > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{getActiveFiltersCount()}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Active Filters */}
      {getActiveFiltersCount() > 0 && (
        <View style={styles.activeFiltersContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.activeFiltersContent}>
            {filters.maxDistance < 100 && (
              <View style={[styles.activeFilterChip, { backgroundColor: isDark ? '#333' : '#f0f2f5' }]}>
                <Text style={[styles.activeFilterText, { color: isDark ? '#fff' : '#000' }]}>
                  Within {filters.maxDistance}km
                </Text>
                <TouchableOpacity onPress={clearDistanceFilter} style={styles.filterRemoveButton}>
                  <X size={14} color={isDark ? '#fff' : '#000'} />
                </TouchableOpacity>
              </View>
            )}
            
            {filters.selectedSports.length > 0 && (
              <View style={[styles.activeFilterChip, { backgroundColor: isDark ? '#333' : '#f0f2f5' }]}>
                <Text style={[styles.activeFilterText, { color: isDark ? '#fff' : '#000' }]}>
                  {filters.selectedSports.length} sport{filters.selectedSports.length > 1 ? 's' : ''}
                </Text>
                <TouchableOpacity onPress={clearSportsFilter} style={styles.filterRemoveButton}>
                  <X size={14} color={isDark ? '#fff' : '#000'} />
                </TouchableOpacity>
              </View>
            )}
            
            {filters.selectedGender !== 'All' && (
              <View style={[styles.activeFilterChip, { backgroundColor: isDark ? '#333' : '#f0f2f5' }]}>
                <Text style={[styles.activeFilterText, { color: isDark ? '#fff' : '#000' }]}>
                  {filters.selectedGender}
                </Text>
                <TouchableOpacity onPress={clearGenderFilter} style={styles.filterRemoveButton}>
                  <X size={14} color={isDark ? '#fff' : '#000'} />
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      )}

      {/* Results Count */}
      <View style={styles.resultsContainer}>
        <Text style={[
          styles.resultsText,
          { color: isDark ? '#999' : '#666' }
        ]}>
          {filteredUsers.length} users found
        </Text>
      </View>

      {/* Users List */}
      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id}
        renderItem={renderUser}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: 20 + insets.bottom }
        ]}
        showsVerticalScrollIndicator={false}
        numColumns={2}
        columnWrapperStyle={styles.row}
      />

      {/* Filter Modal */}
      <FilterModal
        visible={isFilterModalVisible}
        onClose={() => setIsFilterModalVisible(false)}
        filters={filters}
        onApplyFilters={setFilters}
      />
    </View>
  );
}

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  filters: FilterState;
  onApplyFilters: (filters: FilterState) => void;
}

function FilterModal({ visible, onClose, filters, onApplyFilters }: FilterModalProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [tempFilters, setTempFilters] = useState<FilterState>(filters);

  const genderOptions = ['All', 'Male', 'Female'];

  const toggleSport = (sport: string) => {
    setTempFilters(prev => ({
      ...prev,
      selectedSports: prev.selectedSports.includes(sport)
        ? prev.selectedSports.filter(s => s !== sport)
        : [...prev.selectedSports, sport]
    }));
  };

  const handleApply = () => {
    onApplyFilters(tempFilters);
    onClose();
  };

  const handleReset = () => {
    const resetFilters = {
      maxDistance: 100,
      selectedSports: [],
      selectedGender: 'All',
    };
    setTempFilters(resetFilters);
    onApplyFilters(resetFilters);
    onClose();
  };

  const formatDistanceLabel = (distance: number): string => {
    if (distance >= 100) return 'Any distance';
    return `${distance}km`;
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={[
          styles.modalContainer,
          { backgroundColor: isDark ? '#1e1e1e' : '#fff' }
        ]}>
          {/* Header */}
          <View style={[
            styles.modalHeader,
            { borderBottomColor: isDark ? '#333' : '#e1e5e9' }
          ]}>
            <Text style={[
              styles.modalTitle,
              { color: isDark ? '#fff' : '#000' }
            ]}>Filters</Text>
            <TouchableOpacity onPress={onClose}>
              <X color={isDark ? '#fff' : '#000'} size={24} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            {/* Distance Filter with Slider */}
            <View style={styles.filterSection}>
              <Text style={[
                styles.filterSectionTitle,
                { color: isDark ? '#fff' : '#000' }
              ]}>Distance</Text>
              
              <View style={styles.sliderContainer}>
                <Text style={[
                  styles.sliderLabel,
                  { color: isDark ? '#ccc' : '#666' }
                ]}>
                  Maximum distance: {formatDistanceLabel(tempFilters.maxDistance)}
                </Text>
                
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={100}
                  value={tempFilters.maxDistance}
                  onValueChange={(value) => setTempFilters(prev => ({ ...prev, maxDistance: Math.round(value) }))}
                  minimumTrackTintColor="#00A651"
                  maximumTrackTintColor={isDark ? '#333' : '#ddd'}
                  thumbStyle={{ backgroundColor: '#00A651', width: 20, height: 20 }}
                  trackStyle={{ height: 4, borderRadius: 2 }}
                />
                
                <View style={styles.sliderLabels}>
                  <Text style={[styles.sliderEndLabel, { color: isDark ? '#999' : '#666' }]}>0km</Text>
                  <Text style={[styles.sliderEndLabel, { color: isDark ? '#999' : '#666' }]}>100km+</Text>
                </View>
              </View>
            </View>

            {/* Sports Filter */}
            <View style={styles.filterSection}>
              <Text style={[
                styles.filterSectionTitle,
                { color: isDark ? '#fff' : '#000' }
              ]}>Sports</Text>
              <View style={styles.sportsGrid}>
                {SPORT_CATEGORIES_WITH_EMOJIS.map((sport) => {
                  const isSelected = tempFilters.selectedSports.includes(sport);
                  return (
                    <TouchableOpacity
                      key={sport}
                      style={[
                        styles.sportChip,
                        {
                          backgroundColor: isSelected 
                            ? '#00A651' 
                            : (isDark ? '#333' : '#f8f9fa'),
                          borderColor: isSelected ? '#00A651' : (isDark ? '#444' : '#e1e5e9'),
                        }
                      ]}
                      onPress={() => toggleSport(sport)}
                    >
                      <Text style={[
                        styles.sportChipText,
                        { color: isSelected ? '#fff' : (isDark ? '#fff' : '#000') }
                      ]}>
                        {sport}
                      </Text>
                      {isSelected && (
                        <TouchableOpacity 
                          onPress={() => toggleSport(sport)}
                          style={styles.sportRemoveButton}
                        >
                          <X size={12} color="#fff" />
                        </TouchableOpacity>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Gender Filter */}
            <View style={styles.filterSection}>
              <Text style={[
                styles.filterSectionTitle,
                { color: isDark ? '#fff' : '#000' }
              ]}>Gender</Text>
              {genderOptions.map((gender) => (
                <TouchableOpacity
                  key={gender}
                  style={[
                    styles.filterOption,
                    tempFilters.selectedGender === gender && {
                      backgroundColor: isDark ? 'rgba(0, 166, 81, 0.2)' : 'rgba(0, 166, 81, 0.1)'
                    }
                  ]}
                  onPress={() => setTempFilters(prev => ({ ...prev, selectedGender: gender }))}
                >
                  <Text style={[
                    styles.filterOptionText,
                    { 
                      color: tempFilters.selectedGender === gender 
                        ? '#00A651' 
                        : (isDark ? '#fff' : '#000')
                    }
                  ]}>
                    {gender}
                  </Text>
                  {tempFilters.selectedGender === gender && (
                    <View style={styles.selectedIndicator} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* Footer */}
          <View style={[
            styles.modalFooter,
            { borderTopColor: isDark ? '#333' : '#e1e5e9' }
          ]}>
            <TouchableOpacity
              style={[
                styles.resetButton,
                { backgroundColor: isDark ? '#333' : '#f8f9fa' }
              ]}
              onPress={handleReset}
            >
              <Text style={[
                styles.resetButtonText,
                { color: isDark ? '#fff' : '#000' }
              ]}>Reset</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.applyButton}
              onPress={handleApply}
            >
              <Text style={styles.applyButtonText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
  },
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  filterBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#00A651',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'Inter-Bold',
  },
  activeFiltersContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  activeFiltersContent: {
    paddingVertical: 4,
  },
  activeFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginRight: 8,
  },
  activeFilterText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    marginRight: 6,
  },
  filterRemoveButton: {
    padding: 2,
  },
  resultsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  resultsText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
  },
  listContent: {
    paddingHorizontal: 8,
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    height: '80%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  filterSection: {
    marginBottom: 24,
  },
  filterSectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    marginBottom: 12,
  },
  sliderContainer: {
    paddingHorizontal: 8,
  },
  sliderLabel: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    marginBottom: 16,
    textAlign: 'center',
  },
  slider: {
    width: '100%',
    height: 40,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  sliderEndLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
  },
  filterOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  filterOptionText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
  },
  selectedIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#00A651',
  },
  sportsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sportChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 8,
  },
  sportChipText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    marginRight: 6,
  },
  sportRemoveButton: {
    padding: 2,
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    gap: 12,
  },
  resetButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  applyButton: {
    flex: 2,
    backgroundColor: '#00A651',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter-Bold',
  },
});