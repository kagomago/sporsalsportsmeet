import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { useColorScheme } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';

interface AppHeaderProps {
  title: string;
  showBackButton?: boolean;
  rightActions?: React.ReactNode[];
  onBackPress?: () => void;
}

export default function AppHeader({
  title,
  showBackButton,
  rightActions,
  onBackPress,
}: AppHeaderProps) {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      router.back();
    }
  };

  return (
    <View style={[
      styles.container,
      { 
        backgroundColor: isDark ? '#000' : '#fff',
        borderBottomColor: 'transparent',
      }
    ]}>
      <View style={styles.leftContainer}>
        {showBackButton && (
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: isDark ? '#1a1a1a' : '#f0f2f5' }]}
            onPress={handleBackPress}
          >
            <ChevronLeft color={isDark ? '#fff' : '#000'} size={20} />
          </TouchableOpacity>
        )}
        <Text style={[
          styles.title,
          { 
            color: '#00A651',
            marginLeft: showBackButton ? 12 : 0,
          }
        ]}>{title}</Text>
      </View>

      <View style={styles.rightContainer}>
        {rightActions?.map((action, index) => (
          <View key={index}>
            {action}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
    paddingHorizontal: 20,
    borderBottomWidth: 0,
  },
  leftContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00A651',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    fontWeight: '800',
  },
  rightContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
});