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
import Feather from 'react-native-vector-icons/Feather';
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
  iconName: string;
};

function TabIcon({ label, focused, iconName }: TabIconProps) {
  const color = focused ? COLOR.tabActive : COLOR.tabInactive;
  return (
    <View style={styles.tabItem}>
      <Feather name={iconName} size={moderateScale(22)} color={color} />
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
            <TabIcon label="Feed" focused={focused} iconName="home" />
          ),
        }}
      />
      <Tab.Screen
        name="DiscoverTab"
        component={DiscoverScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Discover" focused={focused} iconName="search" />
          ),
        }}
      />
      <Tab.Screen
        name="WatchlistTab"
        component={WatchlistScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Watchlist" focused={focused} iconName="bookmark" />
          ),
        }}
      />
      <Tab.Screen
        name="CommunityTab"
        component={CommunityScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Community" focused={focused} iconName="users" />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Profile" focused={focused} iconName="user" />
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
    borderTopWidth: StyleSheet.hairlineWidth,
    height: scale(62),
    paddingBottom: scale(6),
    paddingTop: scale(6),
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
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
