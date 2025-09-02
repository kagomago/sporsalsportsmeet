import { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Link } from 'expo-router';
import { User, Mail, Lock, Eye, EyeOff } from 'lucide-react-native';

import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function SignUpScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { signUp } = useAuth();
  
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSignUp = async () => {
    if (!username.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    if (username.trim().length < 3) {
      Alert.alert('Error', 'Username must be at least 3 characters');
      return;
    }

    setIsLoading(true);
    try {
      // Check if username is available
      const { data: existingUser } = await supabase
        .from('users')
        .select('username')
        .eq('username', username.trim().toLowerCase())
        .single();

      if (existingUser) {
        Alert.alert('Error', 'Username is already taken');
        return;
      }

      // Sign up with Supabase
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password.trim(),
        options: {
          data: {
            username: username.trim(),
            avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=300',
            bio: 'Sports enthusiast',
          }
        }
      });

      if (error) {
        Alert.alert('Sign Up Failed', error.message);
        return;
      }

      if (data.user) {
        await signUp(username, email, password);
      }
    } catch (error) {
      console.error('Sign up error:', error);
      Alert.alert('Sign Up Failed', 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={[
        styles.container,
        { 
          backgroundColor: isDark ? '#000' : '#fff',
          paddingTop: insets.top + 20,
          paddingBottom: insets.bottom + 20,
        }
      ]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.logo}>Sporsal</Text>
          <Text style={[
            styles.subtitle,
            { color: isDark ? '#ccc' : '#666' }
          ]}>Join the sports community</Text>
        </View>

        <View style={styles.form}>
          <View style={[
            styles.inputContainer,
            { backgroundColor: isDark ? '#1a1a1a' : '#f8f9fa' }
          ]}>
            <User size={20} color={isDark ? '#999' : '#666'} />
            <TextInput
              style={[
                styles.input,
                { color: isDark ? '#fff' : '#000' }
              ]}
              placeholder="Username"
              placeholderTextColor={isDark ? '#999' : '#666'}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={20}
            />
          </View>

          <View style={[
            styles.inputContainer,
            { backgroundColor: isDark ? '#1a1a1a' : '#f8f9fa' }
          ]}>
            <Mail size={20} color={isDark ? '#999' : '#666'} />
            <TextInput
              style={[
                styles.input,
                { color: isDark ? '#fff' : '#000' }
              ]}
              placeholder="Email"
              placeholderTextColor={isDark ? '#999' : '#666'}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={[
            styles.inputContainer,
            { backgroundColor: isDark ? '#1a1a1a' : '#f8f9fa' }
          ]}>
            <Lock size={20} color={isDark ? '#999' : '#666'} />
            <TextInput
              style={[
                styles.input,
                { color: isDark ? '#fff' : '#000' }
              ]}
              placeholder="Password"
              placeholderTextColor={isDark ? '#999' : '#666'}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              {showPassword ? (
                <EyeOff size={20} color={isDark ? '#999' : '#666'} />
              ) : (
                <Eye size={20} color={isDark ? '#999' : '#666'} />
              )}
            </TouchableOpacity>
          </View>

          <View style={[
            styles.inputContainer,
            { backgroundColor: isDark ? '#1a1a1a' : '#f8f9fa' }
          ]}>
            <Lock size={20} color={isDark ? '#999' : '#666'} />
            <TextInput
              style={[
                styles.input,
                { color: isDark ? '#fff' : '#000' }
              ]}
              placeholder="Confirm Password"
              placeholderTextColor={isDark ? '#999' : '#666'}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
              {showConfirmPassword ? (
                <EyeOff size={20} color={isDark ? '#999' : '#666'} />
              ) : (
                <Eye size={20} color={isDark ? '#999' : '#666'} />
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[
              styles.signUpButton,
              { opacity: isLoading ? 0.7 : 1 }
            ]}
            onPress={handleSignUp}
            disabled={isLoading}
          >
            <Text style={styles.signUpButtonText}>
              {isLoading ? 'Creating Account...' : 'Sign Up'}
            </Text>
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={[
              styles.footerText,
              { color: isDark ? '#ccc' : '#666' }
            ]}>
              Already have an account?{' '}
            </Text>
            <Link href="/signin" asChild>
              <TouchableOpacity>
                <Text style={styles.linkText}>Sign In</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logo: {
    fontSize: 48,
    fontFamily: 'Inter-Bold',
    color: '#00A651',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
  },
  form: {
    gap: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
  },
  signUpButton: {
    backgroundColor: '#00A651',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  signUpButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter-Bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  footerText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
  },
  linkText: {
    fontSize: 14,
    fontFamily: 'Inter-Bold',
    color: '#00A651',
  },
});