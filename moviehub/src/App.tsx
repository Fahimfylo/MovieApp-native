import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { HeaderBar } from './components/navigation/HeaderBar';
import { BottomTabBar } from './components/navigation/BottomTabBar';
import { ToastContainer } from './components/common/ToastContainer';

// Screens
import {
  WelcomeScreen,
  LoginScreen,
  RegisterScreen,
  ForgotPasswordScreen,
  VerifyEmailScreen,
} from './components/screens/auth/AuthScreens';
import { HomeScreen } from './components/screens/tabs/HomeScreen';
import { DiscoverScreen } from './components/screens/tabs/DiscoverScreen';
import { SearchScreen } from './components/screens/tabs/SearchScreen';
import { WatchlistScreen } from './components/screens/tabs/WatchlistScreen';
import { WatchPartiesScreen } from './components/screens/tabs/WatchPartiesScreen';
import { ProfileScreen } from './components/screens/tabs/ProfileScreen';
import { MovieDetailsScreen } from './components/screens/details/MovieDetailsScreen';
import { PlayerScreen } from './components/screens/player/PlayerScreen';
import { WatchPartyRoomScreen } from './components/screens/party/WatchPartyRoomScreen';
import { NotificationsScreen } from './components/screens/modal/NotificationsScreen';
import { SettingsScreen } from './components/screens/modal/SettingsScreen';

const MainContent: React.FC = () => {
  const { currentRoute, isAuthenticated, isLoading } = useApp();
  const { tokens } = useTheme();

  if (isLoading) {
    return (
      <div style={{ backgroundColor: tokens.background, color: tokens.textPrimary }} className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#E8B34D] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-400">Loading MovieHub...</p>
        </div>
      </div>
    );
  }

  // Route Router Logic
  const renderScreen = () => {
    // 1. Auth Flow
    if (!isAuthenticated) {
      switch (currentRoute.name) {
        case 'auth_login':
          return <LoginScreen key="login" />;
        case 'auth_register':
          return <RegisterScreen key="register" />;
        case 'auth_forgot':
          return <ForgotPasswordScreen key="forgot" />;
        case 'auth_verify':
          return <VerifyEmailScreen key="verify" email={currentRoute.email || 'user@example.com'} />;
        case 'auth_welcome':
        default:
          return <WelcomeScreen key="welcome" />;
      }
    }

    // 2. Tab Screens
    if (currentRoute.name === 'tabs') {
      switch (currentRoute.activeTab) {
        case 'discover':
          return <DiscoverScreen key="discover" />;
        case 'search':
          return <SearchScreen key="search" />;
        case 'watchlist':
          return <WatchlistScreen key="watchlist" />;
        case 'parties':
          return <WatchPartiesScreen key="parties" />;
        case 'profile':
          return <ProfileScreen key="profile" />;
        case 'home':
        default:
          return <HomeScreen key="home" />;
      }
    }

    // 3. Stack/Modal Screens
    switch (currentRoute.name) {
      case 'movie_details':
        return <MovieDetailsScreen key={`movie-${currentRoute.movieId}`} movieId={currentRoute.movieId} />;
      case 'player':
        return (
          <PlayerScreen
            key={`player-${currentRoute.movieId}`}
            movieId={currentRoute.movieId}
            fromTimeSeconds={currentRoute.fromTimeSeconds}
            partyId={currentRoute.partyId}
          />
        );
      case 'watch_party_room':
        return <WatchPartyRoomScreen key={`party-${currentRoute.roomId}`} roomId={currentRoute.roomId} />;
      case 'notifications':
        return <NotificationsScreen key="notifications" />;
      case 'settings':
        return <SettingsScreen key="settings" />;
      default:
        return <HomeScreen key="home-default" />;
    }
  };

  const isTabScreen = isAuthenticated && currentRoute.name === 'tabs';
  const showGlobalHeader =
    isAuthenticated &&
    currentRoute.name !== 'player' &&
    currentRoute.name !== 'watch_party_room' &&
    currentRoute.name !== 'movie_details';

  return (
    <div
      style={{
        backgroundColor: tokens.background,
        color: tokens.textPrimary,
      }}
      className="min-h-screen flex flex-col font-sans transition-colors duration-300 relative selection:bg-[#E8B34D] selection:text-[#0B0E14]"
    >
      {/* Top Header Bar on supported screens */}
      {showGlobalHeader && <HeaderBar />}

      {/* Screen Animation Layer */}
      <main className="flex-1 w-full relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentRoute.name + (currentRoute.name === 'tabs' ? currentRoute.activeTab : '')}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="w-full h-full"
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Bottom Tab Bar on Tab Views */}
      {isTabScreen && <BottomTabBar />}

      {/* Global Toast Notification Portal */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <MainContent />
      </AppProvider>
    </ThemeProvider>
  );
}
