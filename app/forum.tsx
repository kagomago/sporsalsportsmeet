import { useState } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { Plus, MessageCircle, Users, Calendar } from 'lucide-react-native';
import { Link } from 'expo-router';

import AppHeader from '@/components/common/AppHeader';
import ForumListItem from '@/components/forum/ForumListItem';
import FAButton from '@/components/common/FAButton';
import CreateForumModal from '@/components/forum/CreateForumModal';
import { useForum } from '@/context/ForumContext';
import { Forum } from '@/types/Forum';

export default function ForumScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { forums, addForum } = useForum();
  
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);

  const handleCreateForum = (newForum: Forum) => {
    addForum(newForum);
    setIsCreateModalVisible(false);
  };

  return (
    <View style={[
      styles.container,
      {
        paddingTop: insets.top,
        backgroundColor: isDark ? '#121212' : '#f8f9fa'
      }
    ]}>
      <AppHeader 
        title="Forum" 
        showBackButton
      />
      
      {/* Header Stats */}
      <View style={[
        styles.statsContainer,
        { backgroundColor: isDark ? '#1e1e1e' : '#fff' }
      ]}>
        <View style={styles.statItem}>
          <MessageCircle size={20} color="#00A651" />
          <Text style={[
            styles.statNumber,
            { color: isDark ? '#fff' : '#000' }
          ]}>{forums.length}</Text>
          <Text style={[
            styles.statLabel,
            { color: isDark ? '#999' : '#666' }
          ]}>Forums</Text>
        </View>
        
        <View style={styles.statItem}>
          <Users size={20} color="#00A651" />
          <Text style={[
            styles.statNumber,
            { color: isDark ? '#fff' : '#000' }
          ]}>{forums.reduce((total, forum) => total + forum.participants, 0)}</Text>
          <Text style={[
            styles.statLabel,
            { color: isDark ? '#999' : '#666' }
          ]}>Participants</Text>
        </View>
        
        <View style={styles.statItem}>
          <Calendar size={20} color="#00A651" />
          <Text style={[
            styles.statNumber,
            { color: isDark ? '#fff' : '#000' }
          ]}>Active</Text>
          <Text style={[
            styles.statLabel,
            { color: isDark ? '#999' : '#666' }
          ]}>Community</Text>
        </View>
      </View>
      
      <FlatList
        data={forums}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Link href={`/forum/${item.id}`} asChild>
            <ForumListItem forum={item} />
          </Link>
        )}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: 120 + insets.bottom }
        ]}
        showsVerticalScrollIndicator={false}
      />
      
      <FAButton 
        icon={<Plus color="#fff" size={24} />}
        onPress={() => setIsCreateModalVisible(true)}
        color="#00A651"
      />

      <Modal
        animationType="slide"
        transparent={false}
        visible={isCreateModalVisible}
        onRequestClose={() => setIsCreateModalVisible(false)}
      >
        <CreateForumModal
          visible={isCreateModalVisible}
          onClose={() => setIsCreateModalVisible(false)}
          onSubmit={handleCreateForum}
        />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statItem: {
    alignItems: 'center',
    gap: 4,
  },
  statNumber: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
  },
  listContent: {
    padding: 16,
    flexGrow: 1,
  },
});