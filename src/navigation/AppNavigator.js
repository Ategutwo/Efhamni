// Which screens exist and how you move between them.
//
// There are two groups, chosen by who is signed in:
//   1. Not signed in -> Welcome, Sign in, Create account, Forgot password
//   2. Signed in     -> five tabs (Today, Routines, Progress, Learn, Care)

import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useApp } from '../context/AppContext';
import { Loading } from '../components/ui';
import { colors } from '../theme';

// Sign in
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import SignInScreen from '../screens/auth/SignInScreen';
import SignUpScreen from '../screens/auth/SignUpScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';

// Tabs (a tab that is not built yet shows 'coming soon')
import ComingSoonScreen from '../screens/ComingSoonScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.background, primary: colors.primary },
};

const headerStyle = {
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.primary,
  headerTitleStyle: { color: colors.text, fontWeight: '700' },
  headerShadowVisible: false,
};

const TAB_ICONS = {
  Today: 'home',
  Routines: 'list',
  Progress: 'bar-chart',
  Learn: 'book',
  Care: 'people',
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...headerStyle,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { backgroundColor: colors.surface },
        tabBarIcon: ({ color, size, focused }) => (
          <Ionicons
            name={focused ? TAB_ICONS[route.name] : `${TAB_ICONS[route.name]}-outline`}
            size={size}
            color={color}
          />
        ),
      })}
    >
      <Tab.Screen name="Today" component={ComingSoonScreen} />
      <Tab.Screen name="Routines" component={ComingSoonScreen} />
      <Tab.Screen name="Progress" component={ComingSoonScreen} />
      <Tab.Screen name="Learn" component={ComingSoonScreen} />
      <Tab.Screen name="Care" component={ComingSoonScreen} options={{ title: 'Find a specialist', tabBarLabel: 'Care' }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { session, loading } = useApp();

  if (loading) return <Loading />;

  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator screenOptions={headerStyle}>
        {!session ? (
          // 1. Not signed in
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
            <Stack.Screen name="SignIn" component={SignInScreen} options={{ title: 'Sign in' }} />
            <Stack.Screen name="SignUp" component={SignUpScreen} options={{ title: 'Create account' }} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ title: 'Reset password' }} />
          </>
        ) : (
          // 2. Signed in
          <>
            <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
