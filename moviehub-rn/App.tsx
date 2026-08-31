import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider } from './src/context/ThemeContext';
import { AppProvider } from './src/context/AppContext';
import { AppNavigator } from './src/navigation';
import { ToastContainer } from './src/components/common/Toast';

export default function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <StatusBar style="light" />
        <AppNavigator />
        <ToastContainer />
      </AppProvider>
    </ThemeProvider>
  );
}
