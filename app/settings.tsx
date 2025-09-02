import React from 'react';
import { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Alert, Linking } from 'react-native';
import { useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LogOut, Bug, MessageSquare, Trash2, Shield, CircleHelp as HelpCircle, Star, Bell, Lock, Eye, ChevronRight, Mail, Globe } from 'lucide-react-native';

import AppHeader from '@/components/common/AppHeader';
import { useAuth } from '@/context/AuthContext';

interface SettingItemProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onPress: () => void;
  color?: string;
  showChevron?: boolean;
}

function SettingItem({ icon, title, subtitle, onPress, color = '#000', showChevron = true }: SettingItemProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  return (
    <TouchableOpacity 
      style={[
        styles.settingItem,
        { backgroundColor: isDark ? '#1a1a1a' : '#fff' }
      ]}
      onPress={onPress}
    >
      <View style={styles.settingItemLeft}>
        <View style={[styles.iconContainer, { backgroundColor: `${color}15` }]}>
          {React.cloneElement(icon as React.ReactElement, { 
            color: color, 
            size: 20 
          })}
        </View>
        <View style={styles.textContainer}>
          <Text style={[
            styles.settingTitle,
            { color: isDark ? '#fff' : '#000' }
          ]}>{title}</Text>
          {subtitle && (
            <Text style={[
              styles.settingSubtitle,
              { color: isDark ? '#999' : '#666' }
            ]}>{subtitle}</Text>
          )}
        </View>
      </View>
      {showChevron && (
        <ChevronRight color={isDark ? '#666' : '#999'} size={20} />
      )}
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { signOut, user } = useAuth();

  const handleLogOut = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Log Out', 
          style: 'destructive',
          onPress: signOut
        }
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This action cannot be undone. All your data will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete Account', 
          style: 'destructive',
          onPress: () => {
            Alert.alert('Account Deleted', 'Your account has been deleted.');
            signOut();
          }
        }
      ]
    );
  };

  const handleReportBug = () => {
    Alert.alert(
      'Report a Bug',
      'Please describe the issue you encountered:',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Send Email',
          onPress: () => {
            Linking.openURL('mailto:support@sporsal.com?subject=Bug Report&body=Please describe the bug you encountered:');
          }
        }
      ]
    );
  };

  const handleGiveFeedback = () => {
    Alert.alert(
      'Give Feedback',
      'We\'d love to hear your thoughts about Sporsal!',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Send Email',
          onPress: () => {
            Linking.openURL('mailto:feedback@sporsal.com?subject=App Feedback&body=I\'d like to share my feedback about Sporsal:');
          }
        }
      ]
    );
  };

  const handleRateApp = () => {
    Alert.alert(
      'Rate Sporsal',
      'Enjoying Sporsal? Please rate us on the App Store!',
      [
        { text: 'Later', style: 'cancel' },
        { 
          text: 'Rate Now',
          onPress: () => {
            // In a real app, this would open the App Store
            Alert.alert('Thank you!', 'This would open the App Store rating page.');
          }
        }
      ]
    );
  };

  const handlePrivacyPolicy = () => {
    Alert.alert(
      'Privacy Policy',
      'This would open our privacy policy page.',
      [{ text: 'OK' }]
    );
  };

  const handleTermsOfService = () => {
    Alert.alert(
      'Terms of Service',
      'This would open our terms of service page.',
      [{ text: 'OK' }]
    );
  };

  const handleNotificationSettings = () => {
    Alert.alert(
      'Notification Settings',
      'This would open notification preferences.',
      [{ text: 'OK' }]
    );
  };

  const handlePrivacySettings = () => {
    Alert.alert(
      'Privacy Settings',
      'This would open privacy and security settings.',
      [{ text: 'OK' }]
    );
  };

  const handleHelp = () => {
    Alert.alert(
      'Help & Support',
      'This would open the help center.',
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={[
      styles.container,
      {
        paddingTop: insets.top,
        backgroundColor: isDark ? '#000' : '#f8f9fa'
      }
    ]}>
      <AppHeader title="Settings" showBackButton />
      
      <ScrollView 
        style={styles.content}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 20 + insets.bottom }
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Account Section */}
        <View style={styles.section}>
          <Text style={[
            styles.sectionTitle,
            { color: isDark ? '#fff' : '#000' }
          ]}>Account</Text>
          
          <SettingItem
            icon={<Eye />}
            title="Privacy Settings"
            subtitle="Control who can see your content"
            onPress={handlePrivacySettings}
            color="#6554C0"
          />
          
          <SettingItem
            icon={<Bell />}
            title="Notifications"
            subtitle="Manage your notification preferences"
            onPress={handleNotificationSettings}
            color="#FF8B00"
          />
          
          <SettingItem
            icon={<Lock />}
            title="Privacy Policy"
            subtitle="Read our privacy policy"
            onPress={handlePrivacyPolicy}
            color="#36B37E"
          />
          
          <SettingItem
            icon={<Shield />}
            title="Terms of Service"
            subtitle="Read our terms and conditions"
            onPress={handleTermsOfService}
            color="#00B8D9"
          />
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={[
            styles.sectionTitle,
            { color: isDark ? '#fff' : '#000' }
          ]}>Support</Text>
          
          <SettingItem
            icon={<HelpCircle />}
            title="Help & Support"
            subtitle="Get help with using Sporsal"
            onPress={handleHelp}
            color="#998DD9"
          />
          
          <SettingItem
            icon={<Bug />}
            title="Report a Bug"
            subtitle="Let us know about any issues"
            onPress={handleReportBug}
            color="#FF5630"
          />
          
          <SettingItem
            icon={<MessageSquare />}
            title="Give Feedback"
            subtitle="Share your thoughts with us"
            onPress={handleGiveFeedback}
            color="#00A651"
          />
          
          <SettingItem
            icon={<Star />}
            title="Rate Sporsal"
            subtitle="Rate us on the App Store"
            onPress={handleRateApp}
            color="#FFD700"
          />
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={[
            styles.sectionTitle,
            { color: isDark ? '#fff' : '#000' }
          ]}>About</Text>
          
          <SettingItem
            icon={<Globe />}
            title="App Version"
            subtitle="1.0.0"
            onPress={() => {}}
            color="#8993A4"
            showChevron={false}
          />
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <Text style={[
            styles.sectionTitle,
            { color: isDark ? '#fff' : '#000' }
          ]}>Danger Zone</Text>
          
          <SettingItem
            icon={<LogOut />}
            title="Log Out"
            subtitle="Sign out of your account"
            onPress={handleLogOut}
            color="#FF5630"
          />
          
          <SettingItem
            icon={<Trash2 />}
            title="Delete Account"
            subtitle="Permanently delete your account"
            onPress={handleDeleteAccount}
            color="#FF3B30"
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    marginBottom: 16,
    marginLeft: 4,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
  },
});