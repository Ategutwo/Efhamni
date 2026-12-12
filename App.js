// Efhamni - "understand me" in Arabic.
// The app starts here.

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from './src/context/AppContext';
import AppNavigator from './src/navigation/AppNavigator';
import { isConfigured } from './src/lib/supabase';
import { Screen, Title, Body } from './src/components/ui';

export default function App() {
  // Without the .env file the app cannot reach the database, so say so clearly.
  if (!isConfigured) {
    return (
      <SafeAreaProvider>
        <Screen style={{ paddingTop: 80 }}>
          <Title>Almost ready</Title>
          <Body>
            Copy the file .env.example to a new file called .env, then restart with "npx expo start".
          </Body>
        </Screen>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AppProvider>
        <AppNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}
