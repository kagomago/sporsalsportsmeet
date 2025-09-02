import React from 'react';
import { StyleSheet, TouchableOpacity, Text, Animated } from 'react-native';
import { useRef, useEffect } from 'react';
import { useColorScheme } from 'react-native';

interface CategoryPillProps {
  title: string;
  isSelected: boolean;
  onPress: () => void;
}

export default function CategoryPill({ title, isSelected, onPress }: CategoryPillProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const scaleAnim = useRef(new Animated.Value(1)).current;
  
  useEffect(() => {
    if (isSelected) {
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.1,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isSelected]);

  return (
    <Animated.View
      style={{
        transform: [{ scale: scaleAnim }],
      }}
    >
      <TouchableOpacity
        style={[
          styles.pill,
          isSelected
            ? styles.pillSelected
            : isDark
            ? styles.pillDark
            : styles.pillLight,
        ]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.pillText,
            isSelected
              ? styles.pillTextSelected
              : isDark
              ? styles.pillTextDark
              : styles.pillTextLight,
          ]}
        >
          {title}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  pillLight: {
    backgroundColor: '#f0f2f5',
  },
  pillDark: {
    backgroundColor: '#333',
  },
  pillSelected: {
    backgroundColor: '#0066CC',
  },
  pillText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
  },
  pillTextLight: {
    color: '#333',
  },
  pillTextDark: {
    color: '#fff',
  },
  pillTextSelected: {
    color: '#fff',
  },
});