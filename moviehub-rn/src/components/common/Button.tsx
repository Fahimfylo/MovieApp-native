import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'destructive' | 'ghost' | 'glass';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  loading = false,
  children,
  onPress,
  style,
}) => {
  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const sizeStyles = {
    sm: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 999 },
    md: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 999 },
    lg: { paddingVertical: 14, paddingHorizontal: 28, borderRadius: 999 },
    icon: { padding: 10, borderRadius: 999, aspectRatio: 1, alignItems: 'center' as const, justifyContent: 'center' as const },
  };

  const fontSize = { sm: 12, md: 14, lg: 16, icon: 14 };

  const getVariantStyles = (): ViewStyle => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: tokens.accent,
          borderWidth: 1,
          borderColor: tokens.accent,
        };
      case 'secondary':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: tokens.border,
        };
      case 'destructive':
        return {
          backgroundColor: tokens.danger,
          borderWidth: 1,
          borderColor: tokens.danger,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: 'transparent',
        };
      case 'glass':
        return {
          backgroundColor: isDark ? 'rgba(19, 23, 34, 0.75)' : 'rgba(255, 255, 255, 0.85)',
          borderWidth: 1,
          borderColor: tokens.border,
        };
    }
  };

  const textColor = variant === 'primary'
    ? (isDark ? '#0B0E14' : '#FFFFFF')
    : variant === 'destructive'
    ? '#FFFFFF'
    : tokens.textPrimary;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[
        getVariantStyles(),
        sizeStyles[size],
        fullWidth && { width: '100%' },
        (disabled || loading) && { opacity: 0.45 },
        { alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <Text style={{ color: textColor, fontSize: fontSize[size], fontWeight: '600' }}>
          {children}
        </Text>
      )}
    </TouchableOpacity>
  );
};
