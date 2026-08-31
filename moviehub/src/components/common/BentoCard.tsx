import React from 'react';
import { motion, HTMLMotionProps } from 'motion/react';
import { BentoCardSize } from '../../types';
import { useTheme } from '../../context/ThemeContext';

interface BentoCardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  size?: BentoCardSize;
  children: React.ReactNode;
  elevated?: boolean;
  className?: string;
  onClick?: () => void;
}

export const BentoCard: React.FC<BentoCardProps> = ({
  size = 'medium',
  children,
  elevated = false,
  className = '',
  onClick,
  ...rest
}) => {
  const { tokens } = useTheme();

  // Size mapping for responsive bento layouts
  const sizeClasses: Record<BentoCardSize, string> = {
    small: 'col-span-1 p-4',
    medium: 'col-span-1 sm:col-span-2 p-5',
    large: 'col-span-1 sm:col-span-2 lg:col-span-3 p-6',
    featured: 'col-span-full p-6 sm:p-8',
    wide: 'col-span-1 sm:col-span-2 lg:col-span-4 p-5',
    tall: 'col-span-1 sm:col-span-1 lg:row-span-2 p-5',
  };

  return (
    <motion.div
      whileTap={onClick ? { scale: 0.975 } : undefined}
      whileHover={onClick ? { y: -2 } : undefined}
      transition={{ duration: 0.2, ease: [0.25, 1, 0.5, 1] }}
      onClick={onClick}
      style={{
        backgroundColor: elevated ? tokens.surfaceElevated : tokens.surface,
        borderColor: tokens.border,
      }}
      className={`rounded-[20px] border relative overflow-hidden transition-colors ${
        onClick ? 'cursor-pointer' : ''
      } ${sizeClasses[size]} ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  );
};
