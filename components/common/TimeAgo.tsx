import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { useColorScheme } from 'react-native';

interface TimeAgoProps {
  timestamp: string;
}

export default function TimeAgo({ timestamp }: TimeAgoProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const secondsAgo = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (secondsAgo < 60) {
      return 'just now';
    } else if (secondsAgo < 3600) {
      const minutes = Math.floor(secondsAgo / 60);
      return `${minutes}m ago`;
    } else if (secondsAgo < 86400) {
      const hours = Math.floor(secondsAgo / 3600);
      return `${hours}h ago`;
    } else if (secondsAgo < 604800) {
      const days = Math.floor(secondsAgo / 86400);
      return `${days}d ago`;
    } else {
      const options: Intl.DateTimeFormatOptions = { 
        month: 'short', 
        day: 'numeric' 
      };
      
      if (date.getFullYear() !== now.getFullYear()) {
        options.year = 'numeric';
      }
      
      return date.toLocaleDateString(undefined, options);
    }
  };

  return (
    <Text style={[
      styles.timeText,
      { color: isDark ? '#aaa' : '#888' }
    ]}>
      {getTimeAgo(timestamp)}
    </Text>
  );
}

const styles = StyleSheet.create({
  timeText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
  },
});