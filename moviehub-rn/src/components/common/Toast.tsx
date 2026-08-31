import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';

const { width } = Dimensions.get('window');

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();
  const { tokens } = useTheme();

  if (toasts.length === 0) return null;

  const getIcon = (type?: string) => {
    switch (type) {
      case 'success': return 'checkmark-circle';
      case 'warning': return 'warning';
      case 'danger': return 'close-circle';
      default: return 'information-circle';
    }
  };

  const getColor = (type?: string) => {
    switch (type) {
      case 'success': return tokens.success;
      case 'warning': return tokens.warning;
      case 'danger': return tokens.danger;
      default: return tokens.accent;
    }
  };

  return (
    <View style={styles.container}>
      {toasts.slice(0, 3).map((toast) => (
        <View
          key={toast.id}
          style={[styles.toast, { backgroundColor: tokens.surfaceElevated, borderColor: tokens.border }]}
        >
          <Ionicons name={getIcon(toast.type) as any} size={18} color={getColor(toast.type)} />
          <Text style={[styles.message, { color: tokens.textPrimary }]} numberOfLines={2}>
            {toast.message}
          </Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    zIndex: 9999,
    alignItems: 'center',
    gap: 8,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    width: Math.min(width - 32, 400),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  message: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
});
