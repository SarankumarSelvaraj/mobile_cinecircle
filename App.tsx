/*************************************************
 * CineCircle
 * App.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer, LinkingOptions } from '@react-navigation/native';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import Toast from 'react-native-toast-message';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store, persistor } from './src/redux/store';
import { RootNavigator } from './src/navigations/RootNavigator';
import { SplashScreen } from './src/screens/SplashScreen';
import { COLOR } from './src/configs';
import { RootStackParamList } from './src/navigations/navigationParamsList';

// Deep link config — handles cinecircle://reset-password?token=<token>
const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['cinecircle://'],
  config: {
    screens: {
      Auth: {
        screens: {
          ResetPassword: {
            path: 'reset-password',
            parse: { token: (token: string) => token },
          },
        },
      } as any,
    },
  },
};

export default function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={<SplashScreen />} persistor={persistor}>
        <SafeAreaProvider>
          <StatusBar
            barStyle="light-content"
            backgroundColor={COLOR.bg}
            translucent={false}
          />
          <NavigationContainer
            linking={linking}
            theme={{
              dark: true,
              colors: {
                primary: COLOR.primary1,
                background: COLOR.bg,
                card: COLOR.surface,
                text: COLOR.text,
                border: COLOR.border,
                notification: COLOR.primary1,
              },
            }}>
            <RootNavigator />
          </NavigationContainer>
          <Toast />
        </SafeAreaProvider>
      </PersistGate>
    </Provider>
  );
}
