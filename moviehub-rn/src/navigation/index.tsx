import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { ActiveTab } from '../types';
import { RootStackParamList, TabParamList } from './types';

import { WelcomeScreen, LoginScreen, RegisterScreen, ForgotPasswordScreen, VerifyEmailScreen } from '../components/screens/auth/AuthScreens';
import { HomeScreen } from '../components/screens/tabs/HomeScreen';
import { DiscoverScreen } from '../components/screens/tabs/DiscoverScreen';
import { SearchScreen } from '../components/screens/tabs/SearchScreen';
import { WatchlistScreen } from '../components/screens/tabs/WatchlistScreen';
import { WatchPartiesScreen } from '../components/screens/tabs/WatchPartiesScreen';
import { ProfileScreen } from '../components/screens/tabs/ProfileScreen';
import { MovieDetailsScreen } from '../components/screens/details/MovieDetailsScreen';
import { PlayerScreen } from '../components/screens/player/PlayerScreen';
import { WatchPartyRoomScreen } from '../components/screens/party/WatchPartyRoomScreen';
import { NotificationsScreen } from '../components/screens/modal/NotificationsScreen';
import { SettingsScreen } from '../components/screens/modal/SettingsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const TAB_ICONS: Record<ActiveTab, keyof typeof Ionicons.glyphMap> = {
  home: 'home',
  discover: 'compass',
  search: 'search',
  watchlist: 'bookmark',
  parties: 'people',
  profile: 'person',
};

function TabNavigator() {
  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          const iconName = TAB_ICONS[route.name as ActiveTab] || 'ellipse';
          return <Ionicons name={focused ? iconName : `${iconName}-outline` as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: tokens.accent,
        tabBarInactiveTintColor: tokens.textSecondary,
        tabBarStyle: {
          backgroundColor: isDark ? 'rgba(19, 23, 34, 0.95)' : 'rgba(255, 255, 255, 0.95)',
          borderTopColor: tokens.border,
          borderTopWidth: 1,
          paddingBottom: Platform.OS === 'ios' ? 20 : 8,
          paddingTop: 6,
          height: Platform.OS === 'ios' ? 85 : 65,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
        },
      })}
    >
      <Tab.Screen name="home" component={HomeScreen} options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="discover" component={DiscoverScreen} options={{ tabBarLabel: 'Discover' }} />
      <Tab.Screen name="search" component={SearchScreen} options={{ tabBarLabel: 'Search' }} />
      <Tab.Screen name="watchlist" component={WatchlistScreen} options={{ tabBarLabel: 'Watchlist' }} />
      <Tab.Screen name="parties" component={WatchPartiesScreen} options={{ tabBarLabel: 'Parties' }} />
      <Tab.Screen name="profile" component={ProfileScreen} options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const { isAuthenticated, isLoading } = useApp();
  const { tokens } = useTheme();

  if (isLoading) {
    return (
      <View style={[styles.loading, { backgroundColor: tokens.background }]}>
        <Ionicons name="film" size={48} color={tokens.accent} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: tokens.background },
        }}
      >
        {!isAuthenticated ? (
          <Stack.Group>
            <Stack.Screen name="welcome" component={WelcomeScreen} />
            <Stack.Screen name="login" component={LoginScreen} />
            <Stack.Screen name="register" component={RegisterScreen} />
            <Stack.Screen name="forgot" component={ForgotPasswordScreen} />
            <Stack.Screen name="verify" component={VerifyEmailScreen} />
          </Stack.Group>
        ) : (
          <Stack.Group>
            <Stack.Screen name="tabs" component={TabNavigator} />
            <Stack.Screen name="movie_details" component={MovieDetailsScreen} />
            <Stack.Screen name="player" component={PlayerScreen} options={{ animation: 'fade' }} />
            <Stack.Screen name="watch_party_room" component={WatchPartyRoomScreen} />
            <Stack.Screen
              name="notifications"
              component={NotificationsScreen}
              options={{
                presentation: 'modal',
                animation: 'slide_from_bottom',
              }}
            />
            <Stack.Screen
              name="settings"
              component={SettingsScreen}
              options={{
                presentation: 'modal',
                animation: 'slide_from_bottom',
              }}
            />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
