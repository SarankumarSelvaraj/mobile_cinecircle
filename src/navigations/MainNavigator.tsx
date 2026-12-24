/*************************************************
 * CineCircle
 * MainNavigator.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { scale, moderateScale } from 'react-native-size-matters';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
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
import { AiChatScreen } from '../screens/ai/AiChatScreen';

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
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();

  return (
    <View style={{ flex: 1 }}>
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

      {/* Floating AI button — above the tab bar */}
      <TouchableOpacity
        style={styles.aiFab}
        onPress={() => navigation.navigate('AiChat', {})}
        activeOpacity={0.85}
        accessibilityLabel="Open CineCircle AI"
        accessibilityRole="button">
        <Text style={styles.aiFabIcon}>✦</Text>
      </TouchableOpacity>
    </View>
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
      <Stack.Screen
        name="AiChat"
        component={AiChatScreen}
        options={{ headerShown: false }}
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
  aiFab: {
    position: 'absolute',
    right: scale(20),
    bottom: scale(72),
    width: scale(50),
    height: scale(50),
    borderRadius: scale(25),
    backgroundColor: COLOR.primary1,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLOR.primary1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 8,
    zIndex: 100,
  },
  aiFabIcon: {
    fontSize: moderateScale(20),
    color: COLOR.bg,
    fontWeight: FONT_WEIGHT.bold,
  },
});
