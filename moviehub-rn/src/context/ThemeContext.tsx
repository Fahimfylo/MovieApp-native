import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeMode, ThemeTokens } from '../types';

export const DARK_TOKENS: ThemeTokens = {
  background: '#0B0E14',
  surface: '#131722',
  surfaceElevated: '#1B202D',
  textPrimary: '#F5F3EE',
  textSecondary: '#8B92A5',
  border: '#262B3A',
  accent: '#E8B34D',
  danger: '#E8604C',
  success: '#5FBF8A',
  warning: '#E0A63E',
};

export const LIGHT_TOKENS: ThemeTokens = {
  background: '#FAF9F6',
  surface: '#FFFFFF',
  surfaceElevated: '#F3F1EA',
  textPrimary: '#14161C',
  textSecondary: '#5C6272',
  border: '#E5E2D9',
  accent: '#C4872A',
  danger: '#D14A3A',
  success: '#3F9C6B',
  warning: '#B8791F',
};

interface ThemeContextType {
  themeMode: ThemeMode;
  resolvedTheme: 'dark' | 'light';
  tokens: ThemeTokens;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('dark');

  useEffect(() => {
    AsyncStorage.getItem('moviehub_theme_mode').then((saved) => {
      if (saved) setThemeModeState(saved as ThemeMode);
    });
  }, []);

  const resolvedTheme: 'dark' | 'light' =
    themeMode === 'system' ? (systemColorScheme === 'dark' ? 'dark' : 'light') : themeMode;

  const tokens = resolvedTheme === 'dark' ? DARK_TOKENS : LIGHT_TOKENS;

  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
    AsyncStorage.setItem('moviehub_theme_mode', mode);
  };

  const toggleTheme = () => {
    setThemeMode(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <ThemeContext.Provider
      value={{ themeMode, resolvedTheme, tokens, setThemeMode, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};
