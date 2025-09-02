import { useEffect, useState } from 'react';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { useFonts } from 'expo-font';
import { Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { SplashScreen } from 'expo-router';
import { useColorScheme } from 'react-native';
import { AuthProvider } from '@/context/AuthContext';
import { EventsProvider } from '@/context/EventsContext';
import { ProfileProvider } from '@/context/ProfileContext';
import { PostsProvider } from '@/context/PostsContext';
import { UsersProvider } from '@/context/UsersContext';
import { EventChatProvider } from '@/context/EventChatContext';
import { ForumProvider } from '@/context/ForumContext';

// Prevent splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useFrameworkReady();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const [mounted, setMounted] = useState(false)
  
  const [fontsLoaded, fontError] = useFonts({
    'Inter-Regular': Inter_400Regular,
    'Inter-SemiBold': Inter_600SemiBold,
    'Inter-Bold': Inter_700Bold,
  });

  useEffect(() => {
    setMounted(true)
  }, [])
  
  // Hide splash screen once fonts are loaded
  useEffect(() => {
    if (mounted){
      // Redirect to sign-in if not authenticated
      router.replace('/(auth)/signin');
    }
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  // Return null to keep splash screen visible while fonts load
  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <AuthProvider>
      <UsersProvider>
        <ProfileProvider>
          <PostsProvider>
            <EventsProvider>
              <EventChatProvider>
                <ForumProvider>
                  <Stack screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                    <Stack.Screen name="(auth)" options={{ presentation: 'modal' }} />
                    <Stack.Screen name="post/[id]" options={{ headerShown: true, title: 'Post Details' }} />
                    <Stack.Screen name="edit-profile" options={{ headerShown: false }} />
                    <Stack.Screen name="settings" options={{ headerShown: false }} />
                    <Stack.Screen name="event-chat/[eventId]" options={{ headerShown: false }} />
                    <Stack.Screen name="forum" options={{ headerShown: false }} />
                    <Stack.Screen name="forum/[id]" options={{ headerShown: false }} />
                    <Stack.Screen name="+not-found" />
                  </Stack>
                  <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
                </ForumProvider>
              </EventChatProvider>
            </EventsProvider>
          </PostsProvider>
        </ProfileProvider>
      </UsersProvider>
    </AuthProvider>
  );
}