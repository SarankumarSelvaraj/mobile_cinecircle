/*************************************************
 * CineCircle
 * MainNavigator.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import { scale, moderateScale } from 'react-native-size-matters';
import { MainStackParamList, MainTabParamList } from './navigationParamsList';
import { COLOR, FONT_SIZE, FONT_WEIGHT } from '../configs';
import { FeedScreen } from '../screens/feed/FeedScreen';
import { DiscoverScreen } from '../screens/discover/DiscoverScreen';
import { WatchlistScreen } from '../screens/watchlist/WatchlistScreen';
import { CommunityScreen } from '../screens/community/CommunityScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { MovieDetailScreen } from '../screens/movie/MovieDetailScreen';
import { WriteReviewScreen } from '../screens/movie/WriteReviewScreen';
import { PostDetailScreen } from '../screens/feed/PostDetailScreen';
import { UserProfileScreen } from '../screens/profile/UserProfileScreen';
import { EditProfileScreen } from '../screens/profile/EditProfileScreen';
import { TrendingScreen } from '../screens/discover/TrendingScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<MainStackParamList>();

type TabIconProps = {
  label: string;
  focused: boolean;
  icon: string;
};

function TabIcon({ label, focused, icon }: TabIconProps) {
  return (
    <View style={styles.tabItem}>
      <Text style={[styles.tabIconText, focused && styles.tabIconActive]}>
        {icon}
      </Text>
      <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>
        {label}
      </Text>
    </View>
  );
}

function BottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      }}>
      <Tab.Screen
        name="FeedTab"
        component={FeedScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Feed" focused={focused} icon="🏠" />
          ),
        }}
      />
      <Tab.Screen
        name="DiscoverTab"
        component={DiscoverScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Discover" focused={focused} icon="🔍" />
          ),
        }}
      />
      <Tab.Screen
        name="WatchlistTab"
        component={WatchlistScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Watchlist" focused={focused} icon="🎬" />
          ),
        }}
      />
      <Tab.Screen
        name="CommunityTab"
        component={CommunityScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Community" focused={focused} icon="👥" />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Profile" focused={focused} icon="👤" />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

// MainApp wraps the bottom tabs inside a stack so modal screens can appear on top
export function MainApp() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: styles.header,
        headerTintColor: COLOR.text,
        headerTitleStyle: styles.headerTitle,
        headerBackTitle: '',
        contentStyle: { backgroundColor: COLOR.bg },
      }}>
      {/* Tabs screen — no header */}
      <Stack.Screen
        name="HomeTabs"
        component={BottomTabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MovieDetail"
        component={MovieDetailScreen}
        options={{ headerTitle: '', headerTransparent: true }}
      />
      <Stack.Screen
        name="WriteReview"
        component={WriteReviewScreen}
        options={{ headerTitle: 'Write a Review' }}
      />
      <Stack.Screen
        name="PostDetail"
        component={PostDetailScreen}
        options={{ headerTitle: 'Post' }}
      />
      <Stack.Screen
        name="UserProfile"
        component={UserProfileScreen}
        options={{ headerTitle: '' }}
      />
      <Stack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{ headerTitle: 'Edit Profile' }}
      />
      <Stack.Screen
        name="Trending"
        component={TrendingScreen}
        options={{ headerTitle: 'Trending' }}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLOR.surface,
    borderTopColor: COLOR.border,
    borderTopWidth: 1,
    height: scale(60),
    paddingBottom: scale(4),
    paddingTop: scale(4),
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabIconText: {
    fontSize: moderateScale(20),
    opacity: 0.5,
  },
  tabIconActive: {
    opacity: 1,
  },
  tabLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.tabInactive,
    fontWeight: FONT_WEIGHT.medium,
  },
  tabLabelActive: {
    color: COLOR.tabActive,
  },
  header: {
    backgroundColor: COLOR.surface,
  },
  headerTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.semiBold,
    color: COLOR.text,
  },
});
