import { useState } from 'react';
import { StyleSheet, View, FlatList, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { Plus } from 'lucide-react-native';
import { Link } from 'expo-router';

import AppHeader from '@/components/common/AppHeader';
import EventListItem from '@/components/events/EventListItem';
import FAButton from '@/components/common/FAButton';
import ContentCreationModal from '@/components/common/ContentCreationModal';
import CreatePostModal from '@/components/posts/CreatePostModal';
import CreateEventModal from '@/components/events/CreateEventModal';
import { useEvents } from '@/context/EventsContext';
import { Post } from '@/types/Post';

export default function EventsScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { events, addEvent } = useEvents();
  
  const [isContentModalVisible, setIsContentModalVisible] = useState(false);
  const [isPostModalVisible, setIsPostModalVisible] = useState(false);
  const [isEventModalVisible, setIsEventModalVisible] = useState(false);

  const handleCreatePost = (newPost: Post) => {
    // Handle post creation if needed
    setIsPostModalVisible(false);
  };

  const handleCreateEvent = (newEvent) => {
    addEvent(newEvent);
    setIsEventModalVisible(false);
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
        title="Events" 
        showBackButton
      />
      
      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Link href={`/event/${item.id}`} asChild>
            <EventListItem event={item} />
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
        onPress={() => setIsContentModalVisible(true)}
        color="#00A651"
      />

      <Modal
        animationType="none"
        transparent={true}
        visible={isContentModalVisible}
        onRequestClose={() => setIsContentModalVisible(false)}
        statusBarTranslucent
      >
        <ContentCreationModal 
          visible={isContentModalVisible}
          onClose={() => setIsContentModalVisible(false)}
          onCreatePost={() => setIsPostModalVisible(true)}
          onCreateEvent={() => setIsEventModalVisible(true)}
        />
      </Modal>

      <Modal
        animationType="slide"
        transparent={true}
        visible={isPostModalVisible}
        onRequestClose={() => setIsPostModalVisible(false)}
      >
        <CreatePostModal 
          visible={isPostModalVisible}
          onClose={() => setIsPostModalVisible(false)}
          onSubmit={handleCreatePost}
        />
      </Modal>
      
      <Modal
        animationType="slide"
        transparent={false}
        visible={isEventModalVisible}
        onRequestClose={() => setIsEventModalVisible(false)}
      >
        <CreateEventModal
          visible={isEventModalVisible}
          onClose={() => setIsEventModalVisible(false)}
          onSubmit={handleCreateEvent}
        />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    flexGrow: 1,
  },
});