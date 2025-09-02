import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Animated } from 'react-native';
import { useColorScheme } from 'react-native';
import { useRef } from 'react';

interface Tab {
  id: string;
  label: string;
}

interface ProfileTabsProps {
  tabs: Tab[];
  activeTab: string;
  onChangeTab: (tabId: string) => void;
}

export default function ProfileTabs({ tabs, activeTab, onChangeTab }: ProfileTabsProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  // Calculate the position of the active indicator
  const indicatorPosition = useRef(new Animated.Value(0)).current;
  const indicatorWidth = 100 / tabs.length;
  
  // Update indicator position when active tab changes
  React.useEffect(() => {
    const activeIndex = tabs.findIndex(tab => tab.id === activeTab);
    Animated.spring(indicatorPosition, {
      toValue: activeIndex * indicatorWidth,
      useNativeDriver: false,
      tension: 100,
      friction: 10,
    }).start();
  }, [activeTab, tabs]);

  return (
    <View style={[
      styles.container,
      { backgroundColor: isDark ? '#1e1e1e' : '#fff' }
    ]}>
      <View style={styles.tabsContainer}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={styles.tab}
            onPress={() => onChangeTab(tab.id)}
          >
            <Text style={[
              styles.tabText,
              tab.id === activeTab && styles.activeTabText,
              { color: tab.id === activeTab ? (isDark ? '#fff' : '#000') : (isDark ? '#999' : '#666') }
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      
      <Animated.View
        style={[
          styles.indicator,
          {
            backgroundColor: '#0066CC',
            width: `${indicatorWidth}%`,
            left: indicatorPosition.interpolate({
              inputRange: [0, 100],
              outputRange: ['0%', '100%'],
            }),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    marginTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  tabsContainer: {
    flexDirection: 'row',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  tabText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
  },
  activeTabText: {
    fontFamily: 'Inter-Bold',
  },
  indicator: {
    position: 'absolute',
    bottom: 0,
    height: 3,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
});