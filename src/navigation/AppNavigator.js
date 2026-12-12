// Which screens exist and how you move between them.
//
// There are three groups, chosen by who is signed in:
//   1. Not signed in      -> Welcome, Sign in, Create account, Forgot password
//   2. Signed in, no child -> Setup
//   3. Ready              -> five tabs (Today, Routines, Progress, Learn, Care)
//                            plus the screens those tabs open

import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useApp } from '../context/AppContext';
import { Loading } from '../components/ui';
import { colors } from '../theme';

// Sign in and setup
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import SignInScreen from '../screens/auth/SignInScreen';
import SignUpScreen from '../screens/auth/SignUpScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import SetupScreen from '../screens/setup/SetupScreen';

// Tabs
import TodayScreen from '../screens/today/TodayScreen';
import RoutinesScreen from '../screens/routines/RoutinesScreen';
import ProgressScreen from '../screens/progress/ProgressScreen';
import LearnScreen from '../screens/learn/LearnScreen';
import SpecialistsScreen from '../screens/care/SpecialistsScreen';

// Routines
import RoutineDetailScreen from '../screens/routines/RoutineDetailScreen';
import RoutineEditorScreen from '../screens/routines/RoutineEditorScreen';
import NowAndNextScreen from '../screens/routines/NowAndNextScreen';
import RoutineDoneScreen from '../screens/routines/RoutineDoneScreen';
import WeekPlanScreen from '../screens/routines/WeekPlanScreen';

// Progress
import CheckinScreen from '../screens/progress/CheckinScreen';
import ObservationsScreen from '../screens/progress/ObservationsScreen';
import ObservationEditorScreen from '../screens/progress/ObservationEditorScreen';
import GoalsScreen from '../screens/progress/GoalsScreen';
import GoalDetailScreen from '../screens/progress/GoalDetailScreen';
import GoalEditorScreen from '../screens/progress/GoalEditorScreen';

// Learn
import ArticleScreen from '../screens/learn/ArticleScreen';
import SavedArticlesScreen from '../screens/learn/SavedArticlesScreen';
import CalmPlanScreen from '../screens/learn/CalmPlanScreen';
import CalmPlanEditorScreen from '../screens/learn/CalmPlanEditorScreen';

// Care
import SpecialistScreen from '../screens/care/SpecialistScreen';
import BookingScreen from '../screens/care/BookingScreen';
import BookingDoneScreen from '../screens/care/BookingDoneScreen';
import AppointmentsScreen from '../screens/care/AppointmentsScreen';

// Settings
import SettingsScreen from '../screens/settings/SettingsScreen';
import ChildrenScreen from '../screens/settings/ChildrenScreen';
import ChildEditorScreen from '../screens/settings/ChildEditorScreen';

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
      <Tab.Screen name="Today" component={TodayScreen} options={{ headerShown: false }} />
      <Tab.Screen name="Routines" component={RoutinesScreen} />
      <Tab.Screen name="Progress" component={ProgressScreen} />
      <Tab.Screen name="Learn" component={LearnScreen} />
      <Tab.Screen name="Care" component={SpecialistsScreen} options={{ title: 'Find a specialist', tabBarLabel: 'Care' }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { session, profile, children, loading } = useApp();

  if (loading) return <Loading />;

  const isSetUp = profile !== null && children.length > 0;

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
        ) : !isSetUp ? (
          // 2. Signed in, but the family is not set up yet
          <Stack.Screen name="Setup" component={SetupScreen} options={{ title: 'Set up your family' }} />
        ) : (
          // 3. Ready
          <>
            <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />

            <Stack.Screen name="RoutineDetail" component={RoutineDetailScreen} options={{ title: 'Routine' }} />
            <Stack.Screen name="RoutineEditor" component={RoutineEditorScreen} options={{ title: 'Edit routine' }} />
            <Stack.Screen name="NowAndNext" component={NowAndNextScreen} options={{ title: 'Now & next' }} />
            <Stack.Screen name="RoutineDone" component={RoutineDoneScreen} options={{ title: 'All done', headerBackVisible: false }} />
            <Stack.Screen name="WeekPlan" component={WeekPlanScreen} options={{ title: 'This week' }} />

            <Stack.Screen name="Checkin" component={CheckinScreen} options={{ title: 'Daily check-in' }} />
            <Stack.Screen name="Observations" component={ObservationsScreen} options={{ title: 'Observation journal' }} />
            <Stack.Screen name="ObservationEditor" component={ObservationEditorScreen} options={{ title: 'Observation' }} />
            <Stack.Screen name="Goals" component={GoalsScreen} options={{ title: 'Goals' }} />
            <Stack.Screen name="GoalDetail" component={GoalDetailScreen} options={{ title: 'Goal' }} />
            <Stack.Screen name="GoalEditor" component={GoalEditorScreen} options={{ title: 'Goal' }} />

            <Stack.Screen name="Article" component={ArticleScreen} options={{ title: '' }} />
            <Stack.Screen name="SavedArticles" component={SavedArticlesScreen} options={{ title: 'Saved' }} />
            <Stack.Screen name="CalmPlan" component={CalmPlanScreen} options={{ title: 'Calm plan' }} />
            <Stack.Screen name="CalmPlanEditor" component={CalmPlanEditorScreen} options={{ title: 'Edit calm plan' }} />

            <Stack.Screen name="Specialist" component={SpecialistScreen} options={{ title: 'Specialist' }} />
            <Stack.Screen name="Booking" component={BookingScreen} options={{ title: 'Book appointment' }} />
            <Stack.Screen name="BookingDone" component={BookingDoneScreen} options={{ title: 'Booked', headerBackVisible: false }} />
            <Stack.Screen name="Appointments" component={AppointmentsScreen} options={{ title: 'Appointments' }} />

            <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
            <Stack.Screen name="Children" component={ChildrenScreen} options={{ title: 'Children' }} />
            <Stack.Screen name="ChildEditor" component={ChildEditorScreen} options={{ title: 'Child profile' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
