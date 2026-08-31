import React from 'react';
import { motion, HTMLMotionProps } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: 'primary' | 'secondary' | 'destructive' | 'ghost' | 'glass';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  fullWidth?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  children,
  icon,
  iconPosition = 'left',
  className = '',
  onClick,
  ...props
}) => {
  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  // Base sizing with exact 2x horizontal padding rule
  const sizeStyles = {
    sm: 'text-xs py-1.5 px-3 rounded-full font-medium',
    md: 'text-sm py-2.5 px-5 rounded-full font-semibold',
    lg: 'text-base py-3.5 px-7 rounded-full font-semibold',
    icon: 'p-2.5 rounded-full aspect-square flex items-center justify-center',
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: tokens.accent,
          color: isDark ? '#0B0E14' : '#FFFFFF',
          border: `1px solid ${tokens.accent}`,
        };
      case 'secondary':
        return {
          backgroundColor: 'transparent',
          color: tokens.textPrimary,
          border: `1px solid ${tokens.border}`,
        };
      case 'destructive':
        return {
          backgroundColor: tokens.danger,
          color: '#FFFFFF',
          border: `1px solid ${tokens.danger}`,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          color: tokens.textSecondary,
          border: '1px solid transparent',
        };
      case 'glass':
        return {
          backgroundColor: isDark ? 'rgba(19, 23, 34, 0.75)' : 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(12px)',
          color: tokens.textPrimary,
          border: `1px solid ${tokens.border}`,
        };
    }
  };

  return (
    <motion.button
      whileTap={!disabled ? { scale: 0.97 } : undefined}
      whileHover={!disabled ? { opacity: 0.92 } : undefined}
      disabled={disabled}
      style={getVariantStyles()}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 transition-all select-none ${
        fullWidth ? 'w-full' : ''
      } ${disabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {icon && iconPosition === 'left' && <span className="flex-shrink-0">{icon}</span>}
      {children}
      {icon && iconPosition === 'right' && <span className="flex-shrink-0">{icon}</span>}
    </motion.button>
  );
};
