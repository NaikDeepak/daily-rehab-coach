import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { theme } from '../styles/theme';
import {
  RehabStackParamList,
  FavoritesStackParamList,
  ProgressStackParamList,
  RootTabParamList,
} from './types';

// Import Screens
import HomeScreen from '../screens/HomeScreen';
import CategoryDetailsScreen from '../screens/CategoryDetailsScreen';
import RehabPlanScreen from '../screens/RehabPlanScreen';
import ExerciseDetailScreen from '../screens/ExerciseDetailScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import ProgressScreen from '../screens/ProgressScreen';

const RehabStack = createNativeStackNavigator<RehabStackParamList>();
const FavoritesStack = createNativeStackNavigator<FavoritesStackParamList>();
const ProgressStack = createNativeStackNavigator<ProgressStackParamList>();
const Tab = createBottomTabNavigator<RootTabParamList>();

// Default Navigation Options
const defaultScreenOptions = {
  headerStyle: {
    backgroundColor: theme.colors.background,
  },
  headerShadowVisible: true,
  headerTintColor: theme.colors.primary,
  headerTitleStyle: {
    fontSize: theme.typography.sizes.titleSmall,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textPrimary,
  },
  headerTitleAlign: 'center' as const,
};

// Rehab Stack
function RehabStackNavigator() {
  return (
    <RehabStack.Navigator screenOptions={defaultScreenOptions}>
      <RehabStack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Daily Rehab Coach' }}
      />
      <RehabStack.Screen
        name="CategoryDetails"
        component={CategoryDetailsScreen}
        options={({ route }) => ({ title: route.params.bodyPartName })}
      />
      <RehabStack.Screen
        name="RehabPlan"
        component={RehabPlanScreen}
        options={({ route }) => ({ title: route.params.conditionName })}
      />
      <RehabStack.Screen
        name="ExerciseDetail"
        component={ExerciseDetailScreen}
        options={{ title: 'Exercise Details' }}
      />
    </RehabStack.Navigator>
  );
}

// Favorites Stack
function FavoritesStackNavigator() {
  return (
    <FavoritesStack.Navigator screenOptions={defaultScreenOptions}>
      <FavoritesStack.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{ title: 'Saved Exercises' }}
      />
      <FavoritesStack.Screen
        name="ExerciseDetail"
        component={ExerciseDetailScreen}
        options={{ title: 'Exercise Details' }}
      />
    </FavoritesStack.Navigator>
  );
}

// Progress Stack
function ProgressStackNavigator() {
  return (
    <ProgressStack.Navigator screenOptions={defaultScreenOptions}>
      <ProgressStack.Screen
        name="Progress"
        component={ProgressScreen}
        options={{ title: 'Rehab Progress' }}
      />
    </ProgressStack.Navigator>
  );
}

// Root Bottom Tabs
export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 14,
          fontWeight: theme.typography.weights.medium,
        },
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopWidth: 1,
          borderTopColor: theme.colors.border,
          height: 70,
          paddingBottom: 12,
          paddingTop: 8,
        },
      }}
    >
      <Tab.Screen
        name="RehabTab"
        component={RehabStackNavigator}
        options={{
          tabBarLabel: 'Exercises',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'medkit' : 'medkit-outline'}
              size={size + 2}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="FavoritesTab"
        component={FavoritesStackNavigator}
        options={{
          tabBarLabel: 'Favorites',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'star' : 'star-outline'}
              size={size + 2}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="ProgressTab"
        component={ProgressStackNavigator}
        options={{
          tabBarLabel: 'Progress',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'calendar' : 'calendar-outline'}
              size={size + 2}
              color={color}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
