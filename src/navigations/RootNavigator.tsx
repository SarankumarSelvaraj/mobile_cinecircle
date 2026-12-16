/*************************************************
 * CineCircle
 * RootNavigator.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './navigationParamsList';
import { useAppSelector } from '../hooks';
import { AuthNavigator } from './AuthNavigator';
import { MainApp } from './MainNavigator';
import { SplashScreen } from '../screens/SplashScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const isAuthenticated = useAppSelector(
    state => state.auth.isAuthenticated,
  );
  const isAuthLoading = useAppSelector(state => state.auth.isLoading);

  if (isAuthLoading) {
    return <SplashScreen />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <Stack.Screen name="Main" component={MainApp} />
      ) : (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      )}
    </Stack.Navigator>
  );
}
